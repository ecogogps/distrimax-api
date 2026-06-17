import express, { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';

const router: Router = express.Router();

// Protect all notification routes
router.use(authenticate);

// Get all notifications for the authenticated user
router.get('/', NotificationController.getAllNotifications);

// Mark notification as read
router.put('/:id/read', NotificationController.markAsRead);

// Mark all notifications as read
router.put('/read-all', NotificationController.markAllAsRead);

// Delete notification
router.delete('/:id', NotificationController.deleteNotification);

// Create a new notification (admin/assistant only)
router.post('/', isAdminOrAssistant, NotificationController.createNotification);

export default router;
