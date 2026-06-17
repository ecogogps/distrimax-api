import pool from '../config/database';
import logger from '../utils/logger';
import { OrderDetail } from './order.model';

export class OrderDetailModel {
  /**
   * Create a new order detail
   */
  static async create(orderDetailData: {
    order_id: number;
    product_id: number;
    quantity: number;
    unit_price: number;
    subtotal: number;
    discount?: number;
  }): Promise<number> {
    try {
      const [result]: any = await pool.query(
        `INSERT INTO order_details 
        (order_id, product_id, quantity, unit_price, subtotal, discount) 
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          orderDetailData.order_id,
          orderDetailData.product_id,
          orderDetailData.quantity,
          orderDetailData.unit_price,
          orderDetailData.subtotal,
          orderDetailData.discount || 0
        ]
      );
      
      return result.insertId;
    } catch (error) {
      logger.error(`Error creating order detail: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get all details for an order
   */
  static async getAllByOrderId(orderId: number): Promise<OrderDetail[]> {
    try {
      const [rows] = await pool.query(
        `SELECT od.*,
                p.name as product_name, p.image_url as product_image, p.sku as product_sku
         FROM order_details od
         JOIN products p ON od.product_id = p.id
         WHERE od.order_id = ?
         ORDER BY od.id`,
        [orderId]
      );
      
      // Format the results to include product details
      return (rows as any[]).map(row => {
        const {
          product_name, product_image, product_sku,
          ...detailData
        } = row;
        
        return {
          ...detailData,
          product: {
            id: row.product_id,
            name: product_name,
            image_url: product_image,
            sku: product_sku
          }
        };
      });
    } catch (error) {
      logger.error(`Error getting order details: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Add multiple items to an order
   */
  static async addItems(orderId: number, items: {
    product_id: number;
    quantity: number;
    unit_price: number;
    subtotal: number;
    discount?: number;
  }[]): Promise<boolean> {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();
      
      for (const item of items) {
        await connection.query(
          `INSERT INTO order_details 
          (order_id, product_id, quantity, unit_price, subtotal, discount) 
          VALUES (?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            item.product_id,
            item.quantity,
            item.unit_price,
            item.subtotal,
            item.discount || 0
          ]
        );
      }
      
      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      logger.error(`Error adding items to order: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    } finally {
      connection.release();
    }
  }
}
