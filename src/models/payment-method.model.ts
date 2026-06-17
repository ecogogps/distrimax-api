import pool from '../config/database';
import logger from '../utils/logger';

export interface PaymentMethod {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  is_cash_on_delivery: boolean;
  created_at: Date;
  updated_at: Date;
}

export class PaymentMethodModel {
  /**
   * Get all active payment methods
   */
  static async getAll(): Promise<PaymentMethod[]> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM payment_methods WHERE is_active = TRUE ORDER BY name'
      );
      
      return rows as PaymentMethod[];
    } catch (error) {
      logger.error(`Error getting payment methods: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get cash on delivery payment methods
   */
  static async getCashOnDelivery(): Promise<PaymentMethod[]> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM payment_methods WHERE is_active = TRUE AND is_cash_on_delivery = TRUE ORDER BY name'
      );
      
      return rows as PaymentMethod[];
    } catch (error) {
      logger.error(`Error getting cash on delivery payment methods: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get online payment methods (not cash on delivery)
   */
  static async getOnlinePayments(): Promise<PaymentMethod[]> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM payment_methods WHERE is_active = TRUE AND is_cash_on_delivery = FALSE ORDER BY name'
      );
      
      return rows as PaymentMethod[];
    } catch (error) {
      logger.error(`Error getting online payment methods: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get a payment method by ID
   */
  static async getById(id: number): Promise<PaymentMethod | null> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM payment_methods WHERE id = ?',
        [id]
      );
      
      const methods = rows as PaymentMethod[];
      return methods.length ? methods[0] : null;
    } catch (error) {
      logger.error(`Error getting payment method by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
