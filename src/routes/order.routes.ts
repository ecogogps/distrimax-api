import express, { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';

const router: Router = express.Router();

// Protect all order routes
router.use(authenticate);

// Get all order statuses
router.get('/statuses', OrderController.getAllOrderStatuses);

// Get order statuses by delivery method
router.get('/statuses/by-delivery-method', OrderController.getOrderStatusesByDeliveryMethod);

// Get all orders with pagination and filters
router.get('/', OrderController.getAllOrders);

// Get order by ID
router.get('/:id', OrderController.getOrderById);

// Get order details
router.get('/:id/details', OrderController.getOrderDetails);

// Create a new order
router.post('/', OrderController.createOrder);

// Update an order (admin/assistant only)
router.put('/:id', isAdminOrAssistant, OrderController.updateOrder);

// Update an order's status (admin/assistant only)
router.put('/:id/status', isAdminOrAssistant, OrderController.updateOrderStatus);

export default router;
