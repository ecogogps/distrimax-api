import express, { Router } from 'express';
import { PaymentMethodController } from '../controllers/payment-method.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router: Router = express.Router();

// Protect all payment method routes
router.use(authenticate);

// Get all payment methods
router.get('/', PaymentMethodController.getAllPaymentMethods);

// Get payment method by ID
router.get('/:id', PaymentMethodController.getPaymentMethodById);

export default router;
