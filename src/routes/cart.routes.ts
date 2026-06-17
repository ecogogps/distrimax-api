import express, { Router } from 'express';
import { CartController } from '../controllers/cart.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router: Router = express.Router();

// Protect all cart routes
router.use(authenticate);

// Get cart contents
router.get('/', CartController.getCart);

// Add product to cart
router.post('/items', CartController.addItem);

// Update product quantity in cart
router.put('/items/:productId', CartController.updateItemQuantity);

// Remove product from cart
router.delete('/items/:productId', CartController.removeItem);

// Clear cart
router.delete('/', CartController.clearCart);

// Checkout cart
router.post('/checkout', CartController.checkoutCart);

export default router;
