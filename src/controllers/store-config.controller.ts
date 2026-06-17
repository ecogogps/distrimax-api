import { Request, Response } from 'express';
import { StoreConfigService } from '../services/store-config.service';
import logger from '../utils/logger';

export class StoreConfigController {
  /**
   * Get all store configurations
   */
  static async getAllConfigs(req: Request, res: Response): Promise<void> {
    try {
      const configs = await StoreConfigService.getAllConfigs();

      res.json({
        success: true,
        data: configs,
        message: 'Store configurations retrieved successfully'
      });
    } catch (error) {
      logger.error(`Error in StoreConfigController.getAllConfigs: ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Get store configuration by key
   */
  static async getConfigByKey(req: Request, res: Response): Promise<void> {
    try {
      const { key } = req.params;
      
      if (!key) {
        res.status(400).json({
          success: false,
          error: 'Config key is required'
        });
        return;
      }

      const config = await StoreConfigService.getConfigByKey(key);

      if (!config) {
        res.status(404).json({
          success: false,
          error: 'Configuration not found'
        });
        return;
      }

      res.json({
        success: true,
        data: config,
        message: 'Configuration retrieved successfully'
      });
    } catch (error) {
      logger.error(`Error in StoreConfigController.getConfigByKey: ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Create or update a store configuration
   */
  static async createOrUpdateConfig(req: Request, res: Response): Promise<void> {
    try {
      const { config_key, config_value, description } = req.body;

      const config = await StoreConfigService.createOrUpdateConfig({
        config_key,
        config_value,
        description
      });

      res.json({
        success: true,
        data: config,
        message: 'Configuration saved successfully'
      });
    } catch (error) {
      logger.error(`Error in StoreConfigController.createOrUpdateConfig: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      if (error instanceof Error && error.message.includes('required')) {
        res.status(400).json({
          success: false,
          error: error.message
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Update configuration value by key
   */
  static async updateConfigValue(req: Request, res: Response): Promise<void> {
    try {
      const { key } = req.params;
      const { config_value } = req.body;

      if (!key) {
        res.status(400).json({
          success: false,
          error: 'Config key is required'
        });
        return;
      }

      if (config_value === undefined || config_value === null) {
        res.status(400).json({
          success: false,
          error: 'Config value is required'
        });
        return;
      }

      const config = await StoreConfigService.updateConfigValue(key, config_value);

      if (!config) {
        res.status(404).json({
          success: false,
          error: 'Configuration not found'
        });
        return;
      }

      res.json({
        success: true,
        data: config,
        message: 'Configuration updated successfully'
      });
    } catch (error) {
      logger.error(`Error in StoreConfigController.updateConfigValue: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      if (error instanceof Error && (error.message.includes('required') || error.message.includes('not found'))) {
        res.status(400).json({
          success: false,
          error: error.message
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Delete configuration by key
   */
  static async deleteConfig(req: Request, res: Response): Promise<void> {
    try {
      const { key } = req.params;

      if (!key) {
        res.status(400).json({
          success: false,
          error: 'Config key is required'
        });
        return;
      }

      const deleted = await StoreConfigService.deleteConfig(key);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Configuration not found'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Configuration deleted successfully'
      });
    } catch (error) {
      logger.error(`Error in StoreConfigController.deleteConfig: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      if (error instanceof Error && (error.message.includes('required') || error.message.includes('not found'))) {
        res.status(400).json({
          success: false,
          error: error.message
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Get store physical address
   */
  static async getStoreAddress(req: Request, res: Response): Promise<void> {
    try {
      const address = await StoreConfigService.getStoreAddress();

      res.json({
        success: true,
        data: { address },
        message: 'Store address retrieved successfully'
      });
    } catch (error) {
      logger.error(`Error in StoreConfigController.getStoreAddress: ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Update store physical address
   */
  static async updateStoreAddress(req: Request, res: Response): Promise<void> {
    try {
      const { address } = req.body;

      if (!address || address.trim().length === 0) {
        res.status(400).json({
          success: false,
          error: 'Store address is required'
        });
        return;
      }

      const config = await StoreConfigService.updateStoreAddress(address);

      res.json({
        success: true,
        data: config,
        message: 'Store address updated successfully'
      });
    } catch (error) {
      logger.error(`Error in StoreConfigController.updateStoreAddress: ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Get tax configuration
   */
  static async getTaxConfig(req: Request, res: Response): Promise<void> {
    try {
      const taxConfig = await StoreConfigService.getTaxConfig();

      res.json({
        success: true,
        data: taxConfig,
        message: 'Tax configuration retrieved successfully'
      });
    } catch (error) {
      logger.error(`Error in StoreConfigController.getTaxConfig: ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Update tax configuration
   */
  static async updateTaxConfig(req: Request, res: Response): Promise<void> {
    try {
      const { enabled, rate, name } = req.body;

      // Validate input
      if (enabled !== undefined && typeof enabled !== 'boolean') {
        res.status(400).json({
          success: false,
          error: 'Tax enabled must be a boolean value'
        });
        return;
      }

      if (rate !== undefined && (typeof rate !== 'number' || rate < 0 || rate > 1)) {
        res.status(400).json({
          success: false,
          error: 'Tax rate must be a number between 0 and 1'
        });
        return;
      }

      if (name !== undefined && (typeof name !== 'string' || name.trim().length === 0)) {
        res.status(400).json({
          success: false,
          error: 'Tax name must be a non-empty string'
        });
        return;
      }

      // Update configurations
      const updates = [];
      
      if (enabled !== undefined) {
        updates.push(StoreConfigService.updateConfigValue('tax_enabled', enabled ? '1' : '0'));
      }
      
      if (rate !== undefined) {
        updates.push(StoreConfigService.updateConfigValue('tax_rate', rate.toString()));
      }
      
      if (name !== undefined) {
        updates.push(StoreConfigService.updateConfigValue('tax_name', name.trim()));
      }

      await Promise.all(updates);

      // Get updated configuration
      const updatedConfig = await StoreConfigService.getTaxConfig();

      res.json({
        success: true,
        data: updatedConfig,
        message: 'Tax configuration updated successfully'
      });
    } catch (error) {
      logger.error(`Error in StoreConfigController.updateTaxConfig: ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }
}