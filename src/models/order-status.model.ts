import pool from '../config/database';
import logger from '../utils/logger';

export interface OrderStatus {
  id: number;
  name: string;
  description?: string;
  applies_to_pickup: boolean;
  applies_to_delivery: boolean;
  created_at: Date;
  updated_at: Date;
}

export class OrderStatusModel {
  /**
   * Get all order statuses
   */
  static async getAll(): Promise<OrderStatus[]> {
    try {
      const [rows] = await pool.query('SELECT * FROM order_statuses ORDER BY id');
      
      return rows as OrderStatus[];
    } catch (error) {
      logger.error(`Error getting all order statuses: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get order statuses by delivery method
   */
  static async getByDeliveryMethod(deliveryMethod: 'pickup_store' | 'home_delivery'): Promise<OrderStatus[]> {
    try {
      const field = deliveryMethod === 'pickup_store' ? 'applies_to_pickup' : 'applies_to_delivery';
      const [rows] = await pool.query(
        `SELECT * FROM order_statuses WHERE ${field} = TRUE ORDER BY id`,
        []
      );
      
      return rows as OrderStatus[];
    } catch (error) {
      logger.error(`Error getting order statuses by delivery method: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Check if a status transition is valid for a delivery method
   */
  static async isValidTransition(
    currentStatusId: number, 
    newStatusId: number, 
    deliveryMethod: 'pickup_store' | 'home_delivery'
  ): Promise<boolean> {
    try {
      // Get the new status
      const newStatus = await this.getById(newStatusId);
      if (!newStatus) {
        return false;
      }

      // Check if the new status applies to this delivery method
      const appliesToMethod = deliveryMethod === 'pickup_store' 
        ? newStatus.applies_to_pickup 
        : newStatus.applies_to_delivery;

      if (!appliesToMethod) {
        return false;
      }

      // Additional business logic for valid transitions can be added here
      // For now, we allow any transition as long as the status applies to the delivery method
      return true;
    } catch (error) {
      logger.error(`Error checking status transition validity: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }

  /**
   * Get an order status by ID
   */
  static async getById(id: number): Promise<OrderStatus | null> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM order_statuses WHERE id = ?',
        [id]
      );
      
      const statuses = rows as OrderStatus[];
      return statuses.length ? statuses[0] : null;
    } catch (error) {
      logger.error(`Error getting order status by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get an order status by name
   */
  static async getByName(name: string): Promise<OrderStatus | null> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM order_statuses WHERE name = ?',
        [name]
      );
      
      const statuses = rows as OrderStatus[];
      return statuses.length ? statuses[0] : null;
    } catch (error) {
      logger.error(`Error getting order status by name: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
