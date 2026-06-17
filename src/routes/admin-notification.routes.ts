import { Router } from 'express';
import { 
  sendNotificationToUser, 
  sendNotificationToAllUsers, 
  sendNotificationByRole,
  getNotificationStats,
  testFirebase
} from '../controllers/admin-notification.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// All admin notification routes require authentication
router.use(authenticate);

// POST /api/admin/notifications/send-to-user - Send notification to specific user
router.post('/send-to-user', sendNotificationToUser);

// POST /api/admin/notifications/send-to-all - Send notification to all users
router.post('/send-to-all', sendNotificationToAllUsers);

// POST /api/admin/notifications/send-by-role - Send notification to users by role
router.post('/send-by-role', sendNotificationByRole);

// GET /api/admin/notifications/stats - Get notification statistics
router.get('/stats', getNotificationStats);

// GET /api/admin/notifications/test-firebase - Test Firebase connection
router.get('/test-firebase', testFirebase);

export default router;