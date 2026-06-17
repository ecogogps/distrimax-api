import { Router } from 'express';
import { StoreConfigController } from '../controllers/store-config.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all store configurations (admin only)
router.get('/', isAdminOrAssistant, StoreConfigController.getAllConfigs);

// Get store configuration by key
router.get('/:key', StoreConfigController.getConfigByKey);

// Create or update store configuration (admin only)
router.post('/', isAdminOrAssistant, StoreConfigController.createOrUpdateConfig);

// Update configuration value by key (admin only)
router.put('/:key', isAdminOrAssistant, StoreConfigController.updateConfigValue);

// Delete configuration by key (admin only)
router.delete('/:key', isAdminOrAssistant, StoreConfigController.deleteConfig);

// Convenience endpoints for store address
router.get('/address/physical', StoreConfigController.getStoreAddress);
router.put('/address/physical', isAdminOrAssistant, StoreConfigController.updateStoreAddress);

// Tax configuration endpoints
router.get('/tax/config', StoreConfigController.getTaxConfig);
router.put('/tax/config', isAdminOrAssistant, StoreConfigController.updateTaxConfig);

export default router;