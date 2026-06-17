import pool from '../config/database';
import logger from '../utils/logger';
import { OrderStatus } from './order-status.model';
import { Address } from './address.model';
import { PaymentMethod } from './payment-method.model';
import { User, UserWithoutPassword } from './user.model';

export interface Order {
  id: number;
  user_id: number;
  address_id: number | null;
  payment_method_id: number;
  status_id: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  notes?: string;
  tracking_number?: string;
  delivery_method: 'pickup_store' | 'home_delivery';
  shipping_zone_id?: number;
  store_address?: string;
  created_at: Date;
  updated_at: Date;
  
  // Optional joined data
  status?: OrderStatus;
  address?: Address | null;
  payment_method?: PaymentMethod;
  user?: UserWithoutPassword;
  shipping_zone?: {
    id: number;
    name: string;
    price: number;
    delivery_time: string;
    is_cantonal_head: boolean;
  };
}

export interface OrderWithDetails extends Order {
  items: OrderDetail[];
}

export interface OrderDetail {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  discount: number;
  product?: {
    id: number;
    name: string;
    image_url?: string;
    sku: string;
  };
}

export class OrderModel {
  /**
   * Create a new order
   */
  static async create(orderData: {
    user_id: number;
    address_id: number | null;
    payment_method_id: number;
    status_id: number;
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
    notes?: string;
    delivery_method?: 'pickup_store' | 'home_delivery';
    shipping_zone_id?: number;
    store_address?: string;
  }): Promise<number> {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();
      
      const [result]: any = await connection.query(
        `INSERT INTO orders 
        (user_id, address_id, payment_method_id, status_id, subtotal, tax, shipping, total, notes, delivery_method, shipping_zone_id, store_address) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderData.user_id,
          orderData.address_id,
          orderData.payment_method_id,
          orderData.status_id,
          orderData.subtotal,
          orderData.tax,
          orderData.shipping,
          orderData.total,
          orderData.notes || null,
          orderData.delivery_method || 'home_delivery',
          orderData.shipping_zone_id || null,
          orderData.store_address || null
        ]
      );
      
      const orderId = result.insertId;
      await connection.commit();
      
      return orderId;
    } catch (error) {
      await connection.rollback();
      logger.error(`Error creating order: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Get all orders with pagination and filters
   */
  static async getAll(
    page = 1,
    limit = 20,
    statusId?: number,
    userId?: number,
    startDate?: Date,
    endDate?: Date
  ): Promise<{ orders: Order[], total: number }> {
    try {
      let query = `
        SELECT o.*,
               s.name as status_name, s.description as status_description,
               u.first_name, u.last_name, u.email, u.phone,
               sz.name as shipping_zone_name, sz.price as shipping_zone_price, sz.delivery_time as shipping_zone_delivery_time
        FROM orders o
        JOIN order_statuses s ON o.status_id = s.id
        JOIN users u ON o.user_id = u.id
        LEFT JOIN shipping_zones sz ON o.shipping_zone_id = sz.id
        WHERE 1=1
      `;
      
      const params: any[] = [];
      
      // Add filters
      if (statusId) {
        query += ' AND o.status_id = ?';
        params.push(statusId);
      }
      
      if (userId) {
        query += ' AND o.user_id = ?';
        params.push(userId);
      }
      
      if (startDate) {
        query += ' AND o.created_at >= ?';
        params.push(startDate);
      }
      
      if (endDate) {
        query += ' AND o.created_at <= ?';
        params.push(endDate);
      }
      
      // Get total count for pagination
      const [countResult]: any = await pool.query(
        `SELECT COUNT(*) as total FROM (${query}) as filtered_orders`,
        params
      );
      const total = countResult[0].total;
      
      // Add sorting and pagination
      query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
      params.push(limit, (page - 1) * limit);
      
      const [rows] = await pool.query(query, params);
      
      // Format the results to include the status as a nested object
      const orders = (rows as any[]).map(row => {
        const { 
          status_name, status_description, 
          first_name, last_name, email, phone,
          shipping_zone_name, shipping_zone_price, shipping_zone_delivery_time,
          ...orderData
        } = row;
        
        return {
          ...orderData,
          status: {
            id: row.status_id,
            name: status_name,
            description: status_description
          },
          user: {
            id: row.user_id,
            first_name,
            last_name,
            email,
            phone
          },
          shipping_zone: row.shipping_zone_id ? {
            id: row.shipping_zone_id,
            name: shipping_zone_name,
            price: shipping_zone_price,
            delivery_time: shipping_zone_delivery_time,
            is_cantonal_head: false // Will be updated if needed
          } : null
        };
      });
      
      return {
        orders,
        total
      };
    } catch (error) {
      logger.error(`Error getting all orders: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get an order by ID
   */
  static async getById(id: number): Promise<Order | null> {
    try {
      const [rows] = await pool.query(
        `SELECT o.*,
                s.name as status_name, s.description as status_description,
                u.first_name, u.last_name, u.email, u.phone,
                a.address, a.location, a.reference,
                pm.name as payment_method_name, pm.description as payment_method_description,
                sz.name as shipping_zone_name, sz.price as shipping_zone_price, 
                sz.delivery_time as shipping_zone_delivery_time, sz.is_cantonal_head as shipping_zone_is_cantonal_head
         FROM orders o
         JOIN order_statuses s ON o.status_id = s.id
         JOIN users u ON o.user_id = u.id
         LEFT JOIN addresses a ON o.address_id = a.id
         JOIN payment_methods pm ON o.payment_method_id = pm.id
         LEFT JOIN shipping_zones sz ON o.shipping_zone_id = sz.id
         WHERE o.id = ?`,
        [id]
      );
      
      if ((rows as any[]).length === 0) {
        return null;
      }
      
      // Format the result to include nested objects
      const row = (rows as any[])[0];
      const { 
        status_name, status_description, 
        first_name, last_name, email, phone,
        address, location, reference,
        payment_method_name, payment_method_description,
        shipping_zone_name, shipping_zone_price, shipping_zone_delivery_time, shipping_zone_is_cantonal_head,
        ...orderData
      } = row;
      
      return {
        ...orderData,
        status: {
          id: row.status_id,
          name: status_name,
          description: status_description
        },
        user: {
          id: row.user_id,
          first_name,
          last_name,
          email,
          phone
        },
        address: row.address_id ? {
          id: row.address_id,
          address: row.address,
          location: row.location,
          reference: row.reference
        } : null,
        payment_method: {
          id: row.payment_method_id,
          name: payment_method_name,
          description: payment_method_description
        },
        shipping_zone: row.shipping_zone_id ? {
          id: row.shipping_zone_id,
          name: shipping_zone_name,
          price: shipping_zone_price,
          delivery_time: shipping_zone_delivery_time,
          is_cantonal_head: shipping_zone_is_cantonal_head
        } : null
      };
    } catch (error) {
      logger.error(`Error getting order by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Update an order
   */
  static async update(id: number, orderData: Partial<Order>): Promise<boolean> {
    try {
      const fields: string[] = [];
      const values: any[] = [];
      
      if (orderData.status_id !== undefined) {
        fields.push('status_id = ?');
        values.push(orderData.status_id);
      }
      
      if (orderData.notes !== undefined) {
        fields.push('notes = ?');
        values.push(orderData.notes);
      }
      
      if (orderData.tracking_number !== undefined) {
        fields.push('tracking_number = ?');
        values.push(orderData.tracking_number);
      }
      
      // Add ID to values array
      values.push(id);
      
      // If no fields to update, return true
      if (fields.length === 0) {
        return true;
      }
      
      const [result]: any = await pool.query(
        `UPDATE orders SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error updating order: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Update an order's status
   */
  static async updateStatus(id: number, statusId: number): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        'UPDATE orders SET status_id = ? WHERE id = ?',
        [statusId, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error updating order status: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Check if an order belongs to a user
   */
  static async belongsToUser(orderId: number, userId: number): Promise<boolean> {
    try {
      const [rows] = await pool.query(
        'SELECT 1 FROM orders WHERE id = ? AND user_id = ?',
        [orderId, userId]
      );
      
      return (rows as any[]).length > 0;
    } catch (error) {
      logger.error(`Error checking if order belongs to user: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
