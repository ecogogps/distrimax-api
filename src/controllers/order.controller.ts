import { Request, Response, NextFunction } from 'express';
import { OrderService } from '../services/order.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class OrderController {
  /**
   * Get all orders with filters and pagination
   */
  static async getAllOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const status_id = req.query.status_id ? parseInt(req.query.status_id as string) : undefined;
      const user_id = req.query.user_id ? parseInt(req.query.user_id as string) : undefined;
      const start_date = req.query.start_date as string;
      const end_date = req.query.end_date as string;

      const result = await OrderService.getAllOrders({
        page,
        limit,
        status_id,
        user_id,
        start_date,
        end_date,
        currentUser: {
          userId: req.user.userId,
          role: req.user.role
        }
      });

      res.status(200).json({
        success: true,
        data: {
          orders: result.orders,
          pagination: {
            total: result.total,
            page,
            limit,
            pages: Math.ceil(result.total / limit)
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get order by ID
   */
  static async getOrderById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const orderId = parseInt(req.params.id);
      
      if (isNaN(orderId)) {
        throw new ApiError(400, 'ID de pedido inválido');
      }

      const order = await OrderService.getOrderById(orderId, {
        userId: req.user.userId,
        role: req.user.role
      });

      res.status(200).json({
        success: true,
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get order details
   */
  static async getOrderDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const orderId = parseInt(req.params.id);
      
      if (isNaN(orderId)) {
        throw new ApiError(400, 'ID de pedido inválido');
      }

      const details = await OrderService.getOrderDetails(orderId, {
        userId: req.user.userId,
        role: req.user.role
      });

      res.status(200).json({
        success: true,
        data: details
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new order
   */
  static async createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const { address_id, payment_method_id, items, notes, delivery_method, shipping_zone_id, store_address } = req.body;

      // Validar dirección solo si es envío a domicilio
      if (delivery_method !== 'pickup_store' && !address_id) {
        throw new ApiError(400, 'La dirección de entrega es requerida para envío a domicilio');
      }

      if (!payment_method_id) {
        throw new ApiError(400, 'El método de pago es requerido');
      }

      if (!items || !Array.isArray(items) || items.length === 0) {
        throw new ApiError(400, 'Debe proporcionar al menos un producto');
      }

      const order = await OrderService.createOrder(req.user.userId, {
        address_id: address_id ? parseInt(address_id) : 0,
        payment_method_id: parseInt(payment_method_id),
        items: items.map((item: any) => ({
          product_id: parseInt(item.product_id),
          quantity: parseInt(item.quantity)
        })),
        notes,
        delivery_method: delivery_method || 'home_delivery',
        shipping_zone_id: shipping_zone_id ? parseInt(shipping_zone_id) : undefined,
        store_address
      });

      res.status(201).json({
        success: true,
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update an order
   */
  static async updateOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const orderId = parseInt(req.params.id);
      
      if (isNaN(orderId)) {
        throw new ApiError(400, 'ID de pedido inválido');
      }

      const { status_id, notes, tracking_number } = req.body;

      const updatedOrder = await OrderService.updateOrder(
        orderId,
        {
          status_id: status_id ? parseInt(status_id) : undefined,
          notes,
          tracking_number
        },
        {
          userId: req.user.userId,
          role: req.user.role
        }
      );

      res.status(200).json({
        success: true,
        data: updatedOrder
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update an order's status
   */
  static async updateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const orderId = parseInt(req.params.id);
      
      if (isNaN(orderId)) {
        throw new ApiError(400, 'ID de pedido inválido');
      }

      const { status_id } = req.body;

      if (!status_id) {
        throw new ApiError(400, 'El estado del pedido es requerido');
      }

      const updatedOrder = await OrderService.updateOrderStatus(
        orderId,
        parseInt(status_id),
        {
          userId: req.user.userId,
          role: req.user.role
        }
      );

      res.status(200).json({
        success: true,
        data: {
          id: updatedOrder.id,
          status: updatedOrder.status,
          updated_at: updatedOrder.updated_at
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all order statuses
   */
  static async getAllOrderStatuses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const statuses = await OrderService.getAllOrderStatuses();

      res.status(200).json({
        success: true,
        data: statuses
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get order statuses by delivery method
   */
  static async getOrderStatusesByDeliveryMethod(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const { delivery_method } = req.query;

      if (!delivery_method || !['pickup_store', 'home_delivery'].includes(delivery_method as string)) {
        throw new ApiError(400, 'Método de entrega válido requerido (pickup_store o home_delivery)');
      }

      const statuses = await OrderService.getOrderStatusesByDeliveryMethod(delivery_method as 'pickup_store' | 'home_delivery');

      res.status(200).json({
        success: true,
        data: statuses,
        message: `Estados para ${delivery_method} obtenidos exitosamente`
      });
    } catch (error) {
      next(error);
    }
  }
}
