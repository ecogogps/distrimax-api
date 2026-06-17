import { Router } from 'express';
import { ShippingZoneController } from '../controllers/shipping-zone.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// Public routes (for mobile app checkout)
router.get('/', ShippingZoneController.getAllShippingZones);
router.get('/filter', ShippingZoneController.getShippingZonesByCantonalHead);
router.post('/calculate-cost', ShippingZoneController.calculateShippingCost);

// Protected routes (admin only)
router.use(authenticate);

router.get('/:id', ShippingZoneController.getShippingZoneById);
router.post('/', ShippingZoneController.createShippingZone);
router.put('/:id', ShippingZoneController.updateShippingZone);
router.delete('/:id', ShippingZoneController.deleteShippingZone);

export default router;