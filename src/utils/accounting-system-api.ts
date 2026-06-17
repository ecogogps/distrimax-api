import axios, { AxiosInstance } from 'axios';
import dotenv from 'dotenv';
import logger from './logger';

// Load environment variables
dotenv.config();

/**
 * Client for interacting with the accounting system API
 */
class AccountingSystemAPI {
  private client: AxiosInstance;
  private baseURL: string;
  private apiKey: string;
  private maxRetries: number;

  constructor() {
    this.baseURL = process.env.ACCOUNTING_API_URL || 'https://accounting-api.example.com/api';
    this.apiKey = process.env.ACCOUNTING_API_KEY || 'default-api-key';
    this.maxRetries = parseInt(process.env.ACCOUNTING_API_MAX_RETRIES || '3');

    // Initialize axios client with default config
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000, // 10 seconds
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `ApiKey ${this.apiKey}`
      }
    });

    // Add response interceptor for logging
    this.client.interceptors.response.use(
      response => response,
      error => {
        if (error.response) {
          logger.error(`Accounting API error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
        } else if (error.request) {
          logger.error(`Accounting API error: No response received - ${error.message}`);
        } else {
          logger.error(`Accounting API error: ${error.message}`);
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Check connection status with accounting system
   */
  async checkConnection(): Promise<{ status: string; version: string; timestamp: Date }> {
    try {
      const response = await this.client.get('/status');
      return {
        status: response.data.status,
        version: response.data.version,
        timestamp: new Date(response.data.timestamp)
      };
    } catch (error) {
      logger.error(`Error checking accounting system connection: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return {
        status: 'offline',
        version: 'unknown',
        timestamp: new Date()
      };
    }
  }

  /**
   * Sync products with the accounting system
   */
  async syncProducts(options: { force?: boolean; limit?: number; lastId?: number } = {}): Promise<{
    total_synced: number;
    updated: number;
    created: number;
    errors: number;
    sync_time: Date;
    last_product_id?: number;
  }> {
    try {
      const response = await this.client.get('/products/sync', {
        params: {
          force: options.force ? 'true' : 'false',
          limit: options.limit || 100,
          last_id: options.lastId || undefined
        }
      });

      return {
        total_synced: response.data.total_synced,
        updated: response.data.updated,
        created: response.data.created,
        errors: response.data.errors,
        sync_time: new Date(response.data.sync_time),
        last_product_id: response.data.last_product_id
      };
    } catch (error) {
      logger.error(`Error syncing products: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Send orders to the accounting system
   */
  async sendOrders(orderIds: number[]): Promise<{
    total_sent: number;
    successful: number;
    failed: number;
    details: Array<{
      order_id: number;
      external_id?: string;
      status: string;
      error_message?: string;
    }>;
  }> {
    try {
      const response = await this.client.post('/orders/sync', {
        order_ids: orderIds,
        include_details: true
      });

      return {
        total_sent: response.data.total_sent,
        successful: response.data.successful,
        failed: response.data.failed,
        details: response.data.details
      };
    } catch (error) {
      logger.error(`Error sending orders to accounting system: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Execute API request with retry logic
   */
  async executeWithRetry<T>(operation: () => Promise<T>): Promise<T> {
    let retries = 0;
    let lastError: any;

    while (retries < this.maxRetries) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        retries++;
        
        // Wait longer between each retry (exponential backoff)
        const delay = Math.pow(2, retries) * 1000;
        logger.warn(`Retry ${retries}/${this.maxRetries} after ${delay}ms`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    logger.error(`Operation failed after ${this.maxRetries} retries`);
    throw lastError;
  }
}

// Export singleton instance
export default new AccountingSystemAPI();
