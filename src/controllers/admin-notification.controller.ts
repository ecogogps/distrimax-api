import { Request, Response } from 'express';
import { sendPushNotification, sendPushNotificationToMultipleUsers, testFirebaseConnection } from '../utils/push-notification';
import { NotificationService } from '../services/notification.service';
import pool from '../config/database';
import logger from '../utils/logger';

// Interface for authenticated request
interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    username: string;
    role: string;
  };
}

/**
 * Send custom notification to specific user
 */
export const sendNotificationToUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { user_id, title, message, data } = req.body;

    // Check if user is admin or assistant
    if (req.user?.role !== 'admin' && req.user?.role !== 'assistant') {
      res.status(403).json({
        success: false,
        message: 'No tienes permisos para enviar notificaciones'
      });
      return;
    }

    // Validation
    if (!user_id || !title || !message) {
      res.status(400).json({
        success: false,
        message: 'user_id, title y message son requeridos'
      });
      return;
    }

    // Verify user exists
    const [userResult] = await pool.query(
      'SELECT id FROM users WHERE id = ?',
      [user_id]
    );

    if ((userResult as any[]).length === 0) {
      res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
      return;
    }

    // Create internal notification (this will also send the push notification automatically)
    await NotificationService.createNotification({
      user_id,
      title,
      message,
      type: 'admin_message',
      reference_id: undefined
    }, {
      userId: req.user!.id,
      role: req.user!.role
    });

    res.status(200).json({
      success: true,
      message: 'Notificación enviada exitosamente'
    });

  } catch (error) {
    logger.error('Error sending notification to user:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

/**
 * Send notification to all users
 */
export const sendNotificationToAllUsers = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { title, message, data, user_role } = req.body;

    // Check if user is admin
    if (req.user?.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Solo los administradores pueden enviar notificaciones masivas'
      });
      return;
    }

    // Validation
    if (!title || !message) {
      res.status(400).json({
        success: false,
        message: 'title y message son requeridos'
      });
      return;
    }

    // Get users based on role filter
    let whereClause = '1=1';
    const queryParams: any[] = [];

    if (user_role && user_role !== 'all') {
      whereClause = 'r.code = ?';
      queryParams.push(user_role);
    }

    const [usersResult] = await pool.query(
      `SELECT DISTINCT u.id 
       FROM users u 
       JOIN roles r ON u.role_id = r.id 
       WHERE ${whereClause} AND u.id IS NOT NULL`,
      queryParams
    );

    const userIds = (usersResult as any[]).map(row => row.id);

    if (userIds.length === 0) {
      res.status(404).json({
        success: false,
        message: 'No se encontraron usuarios para enviar notificaciones'
      });
      return;
    }

    // Create internal notifications for all users (this will also send push notifications automatically)
    const notificationPromises = userIds.map(userId =>
      NotificationService.createNotification({
        user_id: userId,
        title,
        message,
        type: 'admin_broadcast',
        reference_id: undefined
      }, {
        userId: req.user!.id,
        role: req.user!.role
      })
    );

    await Promise.allSettled(notificationPromises);

    res.status(200).json({
      success: true,
      message: `Notificación enviada a ${userIds.length} usuarios`,
      data: {
        users_count: userIds.length
      }
    });

  } catch (error) {
    logger.error('Error sending notification to all users:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

/**
 * Send notification to users by role
 */
export const sendNotificationByRole = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { role_code, title, message, data } = req.body;

    // Check if user is admin or assistant
    if (req.user?.role !== 'admin' && req.user?.role !== 'assistant') {
      res.status(403).json({
        success: false,
        message: 'No tienes permisos para enviar notificaciones'
      });
      return;
    }

    // Validation
    if (!role_code || !title || !message) {
      res.status(400).json({
        success: false,
        message: 'role_code, title y message son requeridos'
      });
      return;
    }

    // Get users with specific role
    const [usersResult] = await pool.query(
      `SELECT DISTINCT u.id 
       FROM users u 
       JOIN roles r ON u.role_id = r.id 
       WHERE r.code = ?`,
      [role_code]
    );

    const userIds = (usersResult as any[]).map(row => row.id);

    if (userIds.length === 0) {
      res.status(404).json({
        success: false,
        message: `No se encontraron usuarios con el rol: ${role_code}`
      });
      return;
    }

    // Create internal notifications (this will also send push notifications automatically)
    const notificationPromises = userIds.map(userId =>
      NotificationService.createNotification({
        user_id: userId,
        title,
        message,
        type: 'admin_role_message',
        reference_id: undefined
      }, {
        userId: req.user!.id,
        role: req.user!.role
      })
    );

    await Promise.allSettled(notificationPromises);

    res.status(200).json({
      success: true,
      message: `Notificación enviada a ${userIds.length} usuarios con rol ${role_code}`,
      data: {
        users_count: userIds.length,
        role_code
      }
    });

  } catch (error) {
    logger.error('Error sending notification by role:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

/**
 * Get notification statistics
 */
export const getNotificationStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    // Check if user is admin or assistant
    if (req.user?.role !== 'admin' && req.user?.role !== 'assistant') {
      res.status(403).json({
        success: false,
        message: 'No tienes permisos para ver estadísticas'
      });
      return;
    }

    // Get total notifications sent in last 30 days
    const [totalNotificationsResult] = await pool.query(
      `SELECT COUNT(*) as total 
       FROM notifications 
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)`,
      []
    );

    // Get notifications by type in last 30 days
    const [notificationsByTypeResult] = await pool.query(
      `SELECT type, COUNT(*) as count 
       FROM notifications 
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) 
       GROUP BY type`,
      []
    );

    // Get active FCM tokens count
    const [activeFCMTokensResult] = await pool.query(
      'SELECT COUNT(*) as total FROM fcm_tokens WHERE is_active = 1',
      []
    );

    // Get users with FCM tokens
    const [usersWithTokensResult] = await pool.query(
      'SELECT COUNT(DISTINCT user_id) as total FROM fcm_tokens WHERE is_active = 1',
      []
    );

    res.status(200).json({
      success: true,
      data: {
        total_notifications_30_days: (totalNotificationsResult as any[])[0]?.total || 0,
        notifications_by_type: notificationsByTypeResult,
        active_fcm_tokens: (activeFCMTokensResult as any[])[0]?.total || 0,
        users_with_tokens: (usersWithTokensResult as any[])[0]?.total || 0
      }
    });

  } catch (error) {
    logger.error('Error getting notification stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

/**
 * Test Firebase connection
 */
export const testFirebase = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    // Check if user is admin
    if (req.user?.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Solo los administradores pueden probar la conexión Firebase'
      });
      return;
    }

    const isConnected = await testFirebaseConnection();

    res.status(200).json({
      success: true,
      data: {
        firebase_connected: isConnected,
        message: isConnected ? 'Firebase conectado correctamente' : 'Firebase no está conectado o está en modo de prueba'
      }
    });

  } catch (error) {
    logger.error('Error testing Firebase connection:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};