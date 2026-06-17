import express, { Router } from 'express';
import { SyncController } from '../controllers/sync.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';

const router: Router = express.Router();

// Protect all sync routes with authentication and admin/assistant role
router.use(authenticate);
router.use(isAdminOrAssistant);

// Get sync status
router.get('/status', SyncController.getSyncStatus);

// Sync products
router.get('/products', SyncController.syncProducts);

// Sync orders
router.post('/orders', SyncController.syncOrders);

// Get sync history
router.get('/history', SyncController.getSyncHistory);

// Get sync errors
router.get('/errors', SyncController.getSyncErrors);

// Execute sync (called by Go program)
router.post('/execute', SyncController.executeSync);

export default router;
