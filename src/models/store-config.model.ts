import { RowDataPacket, ResultSetHeader } from 'mysql2';
import pool from '../config/database';

export interface StoreConfig {
  id?: number;
  config_key: string;
  config_value: string;
  description?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface StoreConfigRow extends RowDataPacket, StoreConfig {}

export class StoreConfigModel {
  static async findAll(): Promise<StoreConfig[]> {
    const [rows] = await pool.execute<StoreConfigRow[]>(
      'SELECT * FROM store_config ORDER BY config_key ASC'
    );
    return rows;
  }

  static async findByKey(configKey: string): Promise<StoreConfig | null> {
    const [rows] = await pool.execute<StoreConfigRow[]>(
      'SELECT * FROM store_config WHERE config_key = ?',
      [configKey]
    );
    return rows[0] || null;
  }

  static async createOrUpdate(storeConfig: Omit<StoreConfig, 'id' | 'created_at' | 'updated_at'>): Promise<StoreConfig> {
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO store_config (config_key, config_value, description) 
       VALUES (?, ?, ?) 
       ON DUPLICATE KEY UPDATE 
       config_value = VALUES(config_value), 
       description = VALUES(description)`,
      [storeConfig.config_key, storeConfig.config_value, storeConfig.description || null]
    );

    const config = await this.findByKey(storeConfig.config_key);
    if (!config) {
      throw new Error('Failed to create or update store config');
    }
    return config;
  }

  static async updateByKey(configKey: string, configValue: string): Promise<StoreConfig | null> {
    await pool.execute(
      'UPDATE store_config SET config_value = ? WHERE config_key = ?',
      [configValue, configKey]
    );

    return this.findByKey(configKey);
  }

  static async delete(configKey: string): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      'DELETE FROM store_config WHERE config_key = ?',
      [configKey]
    );
    return result.affectedRows > 0;
  }
}