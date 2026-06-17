import express, { Router } from 'express';
import { PromotionController } from '../controllers/promotion.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';
import { uploadImageMiddleware } from '../middlewares/upload.middleware';

const router: Router = express.Router();

// Public routes
router.get('/', PromotionController.getAllPromotions);
router.get('/:id', PromotionController.getPromotionById);

// Protected routes (only admin and assistant)
router.post('/', authenticate, isAdminOrAssistant, uploadImageMiddleware('banner_image'), PromotionController.createPromotion);
router.put('/:id', authenticate, isAdminOrAssistant, uploadImageMiddleware('banner_image'), PromotionController.updatePromotion);
router.delete('/:id', authenticate, isAdminOrAssistant, PromotionController.deletePromotion);

// Product-promotion routes
router.post('/:id/products', authenticate, isAdminOrAssistant, PromotionController.assignProductToPromotion);
router.delete('/:id/products/:productId', authenticate, isAdminOrAssistant, PromotionController.removeProductFromPromotion);

// Checkout de promoción (compo completo)
router.post('/:id/checkout', authenticate, PromotionController.checkoutPromotion);

export default router;
