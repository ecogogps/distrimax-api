import pool from '../config/database';
import logger from '../utils/logger';

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  is_read: boolean;
  type?: string;
  reference_id?: number;
  created_at: Date;
}

export class NotificationModel {
  /**
   * Create a new notification
   */
  static async create(notificationData: {
    user_id: number;
    title: string;
    message: string;
    is_read?: boolean;
    type?: string;
    reference_id?: number;
  }): Promise<number> {
    try {
      const [result]: any = await pool.query(
        `INSERT INTO notifications 
        (user_id, title, message, is_read, type, reference_id) 
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          notificationData.user_id,
          notificationData.title,
          notificationData.message,
          notificationData.is_read !== undefined ? notificationData.is_read : false,
          notificationData.type || null,
          notificationData.reference_id || null
        ]
      );
      
      return result.insertId;
    } catch (error) {
      logger.error(`Error creating notification: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get notifications for a user with pagination and filters
   */
  static async getAllByUserId(
    userId: number,
    page = 1,
    limit = 20,
    isRead?: boolean
  ): Promise<{ notifications: Notification[]; total: number }> {
    try {
      let query = `
        SELECT * FROM notifications 
        WHERE user_id = ?
      `;
      
      const params: any[] = [userId];
      
      // Add filter for read status if provided
      if (isRead !== undefined) {
        query += ' AND is_read = ?';
        params.push(isRead);
      }
      
      // Get total count for pagination
      const [countResult]: any = await pool.query(
        `SELECT COUNT(*) as total FROM (${query}) as filtered_notifications`,
        params
      );
      const total = countResult[0].total;
      
      // Add sorting and pagination
      query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
      params.push(limit, (page - 1) * limit);
      
      const [rows] = await pool.query(query, params);
      
      return {
        notifications: rows as Notification[],
        total
      };
    } catch (error) {
      logger.error(`Error getting notifications: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get a notification by ID
   */
  static async getById(id: number): Promise<Notification | null> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM notifications WHERE id = ?',
        [id]
      );
      
      const notifications = rows as Notification[];
      return notifications.length ? notifications[0] : null;
    } catch (error) {
      logger.error(`Error getting notification: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(id: number): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        'UPDATE notifications SET is_read = TRUE WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error marking notification as read: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Mark all notifications as read for a user
   */
  static async markAllAsRead(userId: number): Promise<number> {
    try {
      const [result]: any = await pool.query(
        'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
        [userId]
      );
      
      return result.affectedRows;
    } catch (error) {
      logger.error(`Error marking all notifications as read: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Delete a notification
   */
  static async delete(id: number): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        'DELETE FROM notifications WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error deleting notification: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Check if notification belongs to user
   */
  static async belongsToUser(notificationId: number, userId: number): Promise<boolean> {
    try {
      const [rows] = await pool.query(
        'SELECT 1 FROM notifications WHERE id = ? AND user_id = ?',
        [notificationId, userId]
      );
      
      return (rows as any[]).length > 0;
    } catch (error) {
      logger.error(`Error checking notification ownership: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
