import { StoreConfig, StoreConfigModel } from '../models/store-config.model';
import logger from '../utils/logger';

export class StoreConfigService {
  /**
   * Get all store configurations
   */
  static async getAllConfigs(): Promise<StoreConfig[]> {
    try {
      return await StoreConfigModel.findAll();
    } catch (error) {
      logger.error(`Error in StoreConfigService.getAllConfigs: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new Error('Failed to retrieve store configurations');
    }
  }

  /**
   * Get store configuration by key
   */
  static async getConfigByKey(configKey: string): Promise<StoreConfig | null> {
    try {
      if (!configKey || configKey.trim().length === 0) {
        throw new Error('Config key is required');
      }

      return await StoreConfigModel.findByKey(configKey.trim());
    } catch (error) {
      logger.error(`Error in StoreConfigService.getConfigByKey: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new Error('Failed to retrieve store configuration');
    }
  }

  /**
   * Create or update a store configuration
   */
  static async createOrUpdateConfig(configData: Omit<StoreConfig, 'id' | 'created_at' | 'updated_at'>): Promise<StoreConfig> {
    try {
      // Validation
      if (!configData.config_key || configData.config_key.trim().length === 0) {
        throw new Error('Config key is required');
      }

      if (configData.config_value === undefined || configData.config_value === null) {
        throw new Error('Config value is required');
      }

      return await StoreConfigModel.createOrUpdate({
        config_key: configData.config_key.trim(),
        config_value: configData.config_value.toString(),
        description: configData.description?.trim()
      });
    } catch (error) {
      logger.error(`Error in StoreConfigService.createOrUpdateConfig: ${error instanceof Error ? error.message : 'Unknown error'}`);
      if (error instanceof Error && error.message.includes('required')) {
        throw error;
      }
      throw new Error('Failed to create or update store configuration');
    }
  }

  /**
   * Update configuration value by key
   */
  static async updateConfigValue(configKey: string, configValue: string): Promise<StoreConfig | null> {
    try {
      if (!configKey || configKey.trim().length === 0) {
        throw new Error('Config key is required');
      }

      if (configValue === undefined || configValue === null) {
        throw new Error('Config value is required');
      }

      // Check if config exists
      const existingConfig = await StoreConfigModel.findByKey(configKey.trim());
      if (!existingConfig) {
        throw new Error('Configuration not found');
      }

      return await StoreConfigModel.updateByKey(configKey.trim(), configValue.toString());
    } catch (error) {
      logger.error(`Error in StoreConfigService.updateConfigValue: ${error instanceof Error ? error.message : 'Unknown error'}`);
      if (error instanceof Error && (error.message.includes('required') || error.message.includes('not found'))) {
        throw error;
      }
      throw new Error('Failed to update store configuration');
    }
  }

  /**
   * Delete configuration by key
   */
  static async deleteConfig(configKey: string): Promise<boolean> {
    try {
      if (!configKey || configKey.trim().length === 0) {
        throw new Error('Config key is required');
      }

      // Check if config exists
      const existingConfig = await StoreConfigModel.findByKey(configKey.trim());
      if (!existingConfig) {
        throw new Error('Configuration not found');
      }

      return await StoreConfigModel.delete(configKey.trim());
    } catch (error) {
      logger.error(`Error in StoreConfigService.deleteConfig: ${error instanceof Error ? error.message : 'Unknown error'}`);
      if (error instanceof Error && (error.message.includes('required') || error.message.includes('not found'))) {
        throw error;
      }
      throw new Error('Failed to delete store configuration');
    }
  }

  /**
   * Get store physical address (convenience method)
   */
  static async getStoreAddress(): Promise<string | null> {
    try {
      const config = await this.getConfigByKey('store_physical_address');
      return config ? config.config_value : null;
    } catch (error) {
      logger.error(`Error in StoreConfigService.getStoreAddress: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return null;
    }
  }

  /**
   * Update store physical address (convenience method)
   */
  static async updateStoreAddress(address: string): Promise<StoreConfig | null> {
    try {
      return await this.updateConfigValue('store_physical_address', address);
    } catch (error) {
      logger.error(`Error in StoreConfigService.updateStoreAddress: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get tax configuration for orders
   */
  static async getTaxConfig(): Promise<{
    enabled: boolean;
    rate: number;
    name: string;
  }> {
    try {
      const [taxEnabled, taxRate, taxName] = await Promise.all([
        StoreConfigModel.findByKey('tax_enabled'),
        StoreConfigModel.findByKey('tax_rate'),
        StoreConfigModel.findByKey('tax_name')
      ]);

      return {
        enabled: taxEnabled?.config_value === '1',
        rate: parseFloat(taxRate?.config_value || '0'),
        name: taxName?.config_value || 'Impuesto'
      };
    } catch (error) {
      logger.error(`Error in StoreConfigService.getTaxConfig: ${error instanceof Error ? error.message : 'Unknown error'}`);
      // Return default values in case of error
      return {
        enabled: false,
        rate: 0,
        name: 'Impuesto'
      };
    }
  }
}