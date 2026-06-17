import { NotificationModel, Notification } from '../models/notification.model';
import { UserModel } from '../models/user.model';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';
import { sendPushNotification } from '../utils/push-notification';

export class NotificationService {
  /**
   * Get notifications for a user with pagination and filters
   */
  static async getUserNotifications(
    userId: number,
    options: {
      page?: number;
      limit?: number;
      read?: boolean;
    }
  ): Promise<{ notifications: Notification[]; total: number }> {
    try {
      logger.debug(`[PUSH NOTIFICATION] Getting notifications for user ${userId}`);
      const { page = 1, limit = 20, read } = options;
      
      return await NotificationModel.getAllByUserId(
        userId,
        page,
        limit,
        read
      );
    } catch (error) {
      logger.error(`[PUSH NOTIFICATION] Error getting notifications: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener notificaciones');
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: number, userId: number): Promise<{ id: number; is_read: boolean; updated_at: Date }> {
    try {
      logger.debug(`[PUSH NOTIFICATION] Marking notification ${notificationId} as read for user ${userId}`);
      // Check if notification exists and belongs to user
      const notification = await NotificationModel.getById(notificationId);
      
      if (!notification) {
        throw new ApiError(404, 'Notificación no encontrada');
      }
      
      if (notification.user_id !== userId) {
        throw new ApiError(403, 'No tiene permisos para acceder a esta notificación');
      }
      
      // Mark as read
      await NotificationModel.markAsRead(notificationId);
      
      return {
        id: notificationId,
        is_read: true,
        updated_at: new Date()
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`[PUSH NOTIFICATION] Error marking notification as read: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al marcar notificación como leída');
    }
  }

  /**
   * Mark all notifications as read for a user
   */
  static async markAllAsRead(userId: number): Promise<{ count: number; updated_at: Date }> {
    try {
      logger.debug(`[PUSH NOTIFICATION] Marking all notifications as read for user ${userId}`);
      const count = await NotificationModel.markAllAsRead(userId);
      
      return {
        count,
        updated_at: new Date()
      };
    } catch (error) {
      logger.error(`[PUSH NOTIFICATION] Error marking all notifications as read: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al marcar notificaciones como leídas');
    }
  }

  /**
   * Delete a notification
   */
  static async deleteNotification(notificationId: number, userId: number): Promise<void> {
    try {
      logger.debug(`[PUSH NOTIFICATION] Deleting notification ${notificationId} for user ${userId}`);
      // Check if notification exists and belongs to user
      const notification = await NotificationModel.getById(notificationId);
      
      if (!notification) {
        throw new ApiError(404, 'Notificación no encontrada');
      }
      
      if (notification.user_id !== userId) {
        throw new ApiError(403, 'No tiene permisos para eliminar esta notificación');
      }
      
      // Delete notification
      const success = await NotificationModel.delete(notificationId);
      
      if (!success) {
        throw new ApiError(500, 'Error al eliminar notificación');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`[PUSH NOTIFICATION] Error deleting notification: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al eliminar notificación');
    }
  }

  /**
   * Create a notification for a user
   * Only admins and assistants can create notifications for other users
   */
  static async createNotification(
    data: {
      user_id: number;
      title: string;
      message: string;
      type?: string;
      reference_id?: number;
    },
    currentUser: { userId: number; role: string }
  ): Promise<Notification> {
    try {
      logger.info(`[PUSH NOTIFICATION] Creating notification for user ${data.user_id} by user ${currentUser.userId} (${currentUser.role})`);
      // Validate user
      const user = await UserModel.getById(data.user_id);
      
      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }
      
      // Only admins/assistants can create notifications for other users
      if (data.user_id !== currentUser.userId && currentUser.role !== 'admin' && currentUser.role !== 'assistant') {
        throw new ApiError(403, 'No tiene permisos para crear notificaciones para otros usuarios');
      }
      
      // Validate required fields
      if (!data.title) {
        throw new ApiError(400, 'El título es requerido');
      }
      
      if (!data.message) {
        throw new ApiError(400, 'El mensaje es requerido');
      }
      
      // Create notification
      const notificationId = await NotificationModel.create({
        user_id: data.user_id,
        title: data.title,
        message: data.message,
        type: data.type,
        reference_id: data.reference_id
      });
      
      // Get the created notification
      const notification = await NotificationModel.getById(notificationId);
      
      if (!notification) {
        throw new ApiError(500, 'Error al crear notificación');
      }
      
      // Send push notification if available
      try {
        logger.info(`[PUSH NOTIFICATION] Sending push notification for new notification to user ${data.user_id}`);
        await sendPushNotification(data.user_id, {
          title: data.title,
          body: data.message,
          data: {
            type: data.type || 'general',
            reference_id: data.reference_id?.toString() || ''
          }
        });
        logger.info(`[PUSH NOTIFICATION] Push notification sent successfully`);
      } catch (pushError) {
        // Log push notification error but don't fail the notification creation
        logger.warn(`[PUSH NOTIFICATION] Failed to send push notification: ${pushError instanceof Error ? pushError.message : 'Unknown error'}`);
      }
      
      return notification;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`[PUSH NOTIFICATION] Error creating notification: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al crear notificación');
    }
  }

  /**
   * Create order status change notification
   */
  static async createOrderStatusNotification(
    userId: number,
    orderId: number,
    statusName: string
  ): Promise<void> {
    try {
      logger.info(`[PUSH NOTIFICATION] Creating order status notification for user ${userId}, order ${orderId}, status: ${statusName}`);
      // Different messages based on status
      let title = 'Actualización de Pedido';
      let message = `Su pedido #${orderId} ha sido actualizado a: ${statusName}`;
      
      if (statusName.toLowerCase() === 'confirmed' || statusName.toLowerCase() === 'confirmado') {
        title = 'Pedido Confirmado';
        message = `¡Excelente! Su pedido #${orderId} ha sido confirmado y está siendo procesado.`;
      } else if (statusName.toLowerCase() === 'shipped' || statusName.toLowerCase() === 'enviado') {
        title = 'Pedido Enviado';
        message = `¡Buenas noticias! Su pedido #${orderId} ha sido enviado y está en camino.`;
      } else if (statusName.toLowerCase() === 'delivered' || statusName.toLowerCase() === 'entregado') {
        title = 'Pedido Entregado';
        message = `Su pedido #${orderId} ha sido entregado. ¡Gracias por su compra!`;
      } else if (statusName.toLowerCase() === 'cancelled' || statusName.toLowerCase() === 'cancelado') {
        title = 'Pedido Cancelado';
        message = `Su pedido #${orderId} ha sido cancelado. Contáctenos si necesita ayuda.`;
      }
      
      // Create notification
      await NotificationModel.create({
        user_id: userId,
        title,
        message,
        type: 'order_status',
        reference_id: orderId
      });
      
      // Send push notification
      try {
        logger.info(`[PUSH NOTIFICATION] Sending order status push notification to user ${userId}`);
        await sendPushNotification(userId, {
          title,
          body: message,
          data: {
            type: 'order_status',
            reference_id: orderId.toString()
          }
        });
        logger.info(`[PUSH NOTIFICATION] Order status push notification sent successfully`);
      } catch (pushError) {
        // Log push notification error but don't fail the notification creation
        logger.warn(`[PUSH NOTIFICATION] Failed to send order status push notification: ${pushError instanceof Error ? pushError.message : 'Unknown error'}`);
      }
    } catch (error) {
      logger.error(`[PUSH NOTIFICATION] Error creating order status notification: ${error instanceof Error ? error.message : 'Unknown error'}`);
      // Don't throw to prevent order status update from failing
    }
  }
}
