import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notification.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class NotificationController {
  /**
   * Get all notifications for authenticated user
   */
  static async getAllNotifications(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      
      let read: boolean | undefined = undefined;
      if (req.query.read === 'true') {
        read = true;
      } else if (req.query.read === 'false') {
        read = false;
      }
      
      const result = await NotificationService.getUserNotifications(req.user.userId, {
        page,
        limit,
        read
      });
      
      res.status(200).json({
        success: true,
        data: {
          notifications: result.notifications,
          pagination: {
            total: result.total,
            page,
            limit,
            pages: Math.ceil(result.total / limit)
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const notificationId = parseInt(req.params.id);
      
      if (isNaN(notificationId)) {
        throw new ApiError(400, 'ID de notificación inválido');
      }
      
      const result = await NotificationService.markAsRead(notificationId, req.user.userId);
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const result = await NotificationService.markAllAsRead(req.user.userId);
      
      res.status(200).json({
        success: true,
        message: 'Todas las notificaciones marcadas como leídas',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a notification
   */
  static async deleteNotification(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const notificationId = parseInt(req.params.id);
      
      if (isNaN(notificationId)) {
        throw new ApiError(400, 'ID de notificación inválido');
      }
      
      await NotificationService.deleteNotification(notificationId, req.user.userId);
      
      res.status(200).json({
        success: true,
        message: 'Notificación eliminada correctamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a notification (admin/assistant only)
   */
  static async createNotification(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const { user_id, title, message, type, reference_id } = req.body;
      
      if (!user_id) {
        throw new ApiError(400, 'El ID del usuario es requerido');
      }
      
      const notification = await NotificationService.createNotification(
        {
          user_id: parseInt(user_id),
          title,
          message,
          type,
          reference_id: reference_id ? parseInt(reference_id) : undefined
        },
        {
          userId: req.user.userId,
          role: req.user.role
        }
      );
      
      res.status(201).json({
        success: true,
        data: notification
      });
    } catch (error) {
      next(error);
    }
  }
}
