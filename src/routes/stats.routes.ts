import express, { Router } from 'express';
import { StatsController } from '../controllers/stats.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';

const router: Router = express.Router();

// Apply authentication middleware to all stats routes
router.use(authenticate);
router.use(isAdminOrAssistant);

// Statistics routes
router.get('/sales', StatsController.getSalesStats);
router.get('/products', StatsController.getProductStats);
router.get('/customers', StatsController.getCustomerStats);
router.get('/overview', StatsController.getOverview);

export default router;
