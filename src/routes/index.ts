import express, { Router } from 'express';
import authRoutes from './auth.routes';
import profileRoutes from './profile.routes';
import userRoutes from './user.routes';
import categoryRoutes from './category.routes';
import productRoutes from './product.routes';
import promotionRoutes from './promotion.routes';
import addressRoutes from './address.routes';
import paymentMethodRoutes from './payment-method.routes';
import orderRoutes from './order.routes';
import cartRoutes from './cart.routes';
import notificationRoutes from './notification.routes';
import syncRoutes from './sync.routes';
import statsRoutes from './stats.routes';
import uploadRoutes from './upload.routes';
import shippingZoneRoutes from './shipping-zone.routes';
import storeConfigRoutes from './store-config.routes';
import fcmTokenRoutes from './fcm-token.routes';
import adminNotificationRoutes from './admin-notification.routes';
import firebaseNotificationRoutes from './firebase-notification.routes';
import syncTokenRoutes from './sync-token.routes';
import syncMysqlRoutes from './sync-mysql.routes';
import syncTaskRoutes from './sync-task.routes';
import syncTokenSimpleRoutes from './sync-token-simple.routes';

// Create router
const router: Router = express.Router();

// Root route
router.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Distrimax API',
    version: '1.0.0'
  });
});

// Health check route
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date()
  });
});

// Register auth routes
router.use('/auth', authRoutes);

// Register profile routes
router.use('/profile', profileRoutes);

// Register user management routes
router.use('/users', userRoutes);

// Register category routes
router.use('/categories', categoryRoutes);

// Register product routes
router.use('/products', productRoutes);

// Register promotion routes
router.use('/promotions', promotionRoutes);

// Register address routes
router.use('/addresses', addressRoutes);

// Register payment method routes
router.use('/payment-methods', paymentMethodRoutes);

// Register order routes
router.use('/orders', orderRoutes);

// Register cart routes
router.use('/cart', cartRoutes);

// Register notification routes
router.use('/notifications', notificationRoutes);

// Register sync routes
router.use('/sync', syncRoutes);

// Register statistics routes
router.use('/stats', statsRoutes);

// Register upload routes
router.use('/uploads', uploadRoutes);

// Register shipping zone routes
router.use('/shipping-zones', shippingZoneRoutes);

// Register store configuration routes
router.use('/store-config', storeConfigRoutes);

// Register FCM token routes
router.use('/fcm-tokens', fcmTokenRoutes);

// Register admin notification routes
router.use('/admin/notifications', adminNotificationRoutes);

// Register Firebase notification routes
router.use('/firebase-notifications', firebaseNotificationRoutes);

// Register sync token routes
router.use('/sync-tokens', syncTokenRoutes);

// Register sync MySQL routes (HTTP proxy for MySQL queries)
router.use('/mysql-proxy', syncMysqlRoutes);

// Register sync task routes (for Go program and admin panel)
router.use('/sync-tasks', syncTaskRoutes);

// Register simplified sync token routes (for admin panel)
router.use('/sync/token', syncTokenSimpleRoutes);

// Export router to be used in server.ts
export default router;
