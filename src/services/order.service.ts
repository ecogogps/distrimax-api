import pool from '../config/database';
import { OrderModel, Order, OrderDetail } from '../models/order.model';
import { OrderDetailModel } from '../models/order-detail.model';
import { OrderStatusModel, OrderStatus } from '../models/order-status.model';
import { ProductModel } from '../models/product.model';
import { AddressModel } from '../models/address.model';
import { PaymentMethodModel } from '../models/payment-method.model';
import { UserModel } from '../models/user.model';
import { ShippingZoneService } from './shipping-zone.service';
import { StoreConfigService } from './store-config.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';
import { NotificationService } from './notification.service';

interface OrderCreateData {
  address_id: number;
  payment_method_id: number;
  items: {
    product_id: number;
    quantity: number;
  }[];
  notes?: string;
  delivery_method?: 'pickup_store' | 'home_delivery';
  shipping_zone_id?: number;
  store_address?: string;
}

interface OrderUpdateData {
  status_id?: number;
  notes?: string;
  tracking_number?: string;
}

export class OrderService {
  /**
   * Get all orders with filters and pagination
   * For customer users, only their own orders are returned
   */
  static async getAllOrders(options: {
    page?: number;
    limit?: number;
    status_id?: number;
    user_id?: number;
    start_date?: string;
    end_date?: string;
    currentUser: { userId: number; role: string };
  }): Promise<{ orders: Order[]; total: number }> {
    try {
      const {
        page = 1,
        limit = 20,
        status_id,
        start_date,
        end_date,
        currentUser
      } = options;
      
      // If user is not admin or assistant, they can only see their own orders
      let userId = options.user_id;
      
      if (currentUser.role !== 'admin' && currentUser.role !== 'assistant') {
        userId = currentUser.userId;
      }
      
      return await OrderModel.getAll(
        page,
        limit,
        status_id ? parseInt(status_id.toString()) : undefined,
        userId,
        start_date ? new Date(start_date) : undefined,
        end_date ? new Date(end_date) : undefined
      );
    } catch (error) {
      logger.error(`Error getting all orders: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener pedidos');
    }
  }

  /**
   * Get order by ID
   */
  static async getOrderById(id: number, currentUser: { userId: number; role: string }): Promise<Order> {
    try {
      const order = await OrderModel.getById(id);
      
      if (!order) {
        throw new ApiError(404, 'Pedido no encontrado');
      }
      
      // Check if user has permission to view this order
      if (currentUser.role !== 'admin' && currentUser.role !== 'assistant' && order.user_id !== currentUser.userId) {
        throw new ApiError(403, 'No tiene permisos para acceder a este pedido');
      }
      
      return order;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting order: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener pedido');
    }
  }

  /**
   * Get order details
   */
  static async getOrderDetails(orderId: number, currentUser: { userId: number; role: string }): Promise<{ order_id: number; items: OrderDetail[] }> {
    try {
      // Check if order exists and user has permission to view it
      const order = await OrderModel.getById(orderId);
      
      if (!order) {
        throw new ApiError(404, 'Pedido no encontrado');
      }
      
      // Check if user has permission to view this order
      if (currentUser.role !== 'admin' && currentUser.role !== 'assistant' && order.user_id !== currentUser.userId) {
        throw new ApiError(403, 'No tiene permisos para acceder a este pedido');
      }
      
      // Get order details
      const items = await OrderDetailModel.getAllByOrderId(orderId);
      
      return {
        order_id: orderId,
        items
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting order details: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener detalles del pedido');
    }
  }

  /**
   * Create a new order
   */
  static async createOrder(userId: number, orderData: OrderCreateData): Promise<Order> {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // Validate address only if it's home delivery
      let address = null;
      if (orderData.delivery_method !== 'pickup_store') {
        if (!orderData.address_id || orderData.address_id === 0) {
          throw new ApiError(400, 'La dirección es requerida para envío a domicilio');
        }
        
        address = await AddressModel.getById(orderData.address_id);
        if (!address) {
          throw new ApiError(404, 'Dirección no encontrada');
        }
        
        // Check if address belongs to user
        if (address.user_id !== userId) {
          throw new ApiError(403, 'La dirección no pertenece al usuario');
        }
      }
      
      // Validate payment method
      const paymentMethod = await PaymentMethodModel.getById(orderData.payment_method_id);
      if (!paymentMethod || !paymentMethod.is_active) {
        throw new ApiError(404, 'Método de pago no válido');
      }
      
      // Validate items and calculate totals
      if (!orderData.items || orderData.items.length === 0) {
        throw new ApiError(400, 'Debe proporcionar al menos un producto');
      }
      
      let subtotal = 0;
      const orderItems: {
        product_id: number;
        quantity: number;
        unit_price: number;
        subtotal: number;
        discount: number;
      }[] = [];
      
      // Get pending status (default for new orders)
      let orderStatus;
      try {
        orderStatus = await OrderStatusModel.getByName('pending');
        if (!orderStatus) {
          // Si no hay estado 'pending', intentamos obtener todos los estados y usar el primero
          const allStatuses = await OrderStatusModel.getAll();
          if (allStatuses && allStatuses.length > 0) {
            orderStatus = allStatuses[0];
            logger.warn(`Estado 'pending' no encontrado, usando el estado ${orderStatus.name} como alternativa`);
          } else {
            throw new ApiError(500, 'No se encontraron estados de pedido en el sistema');
          }
        }
      } catch (error) {
        logger.error(`Error al obtener estado de pedido: ${error instanceof Error ? error.message : 'Unknown error'}`);
        throw new ApiError(500, 'Error al obtener estado de pedido. Verifique la configuración del sistema.');
      }
      
      // Process each item
      for (const item of orderData.items) {
        const product = await ProductModel.getById(item.product_id);
        
        if (!product) {
          throw new ApiError(404, `Producto con ID ${item.product_id} no encontrado`);
        }
        
        if (!product.is_active) {
          throw new ApiError(400, `Producto ${product.name} no está disponible`);
        }
        
        if (product.stock < item.quantity) {
          throw new ApiError(400, `Stock insuficiente para el producto ${product.name}`);
        }
        
        const itemSubtotal = Number(product.price) * item.quantity;
        subtotal += itemSubtotal;
        
        orderItems.push({
          product_id: product.id,
          quantity: item.quantity,
          unit_price: Number(product.price),
          subtotal: itemSubtotal,
          discount: 0 // No discount by default
        });
        
        // Update product stock (decrease)
        await ProductModel.updateStock(product.id, -item.quantity);
      }
      
      // Get tax configuration from store settings
      const taxConfig = await StoreConfigService.getTaxConfig();
      const tax = taxConfig.enabled ? subtotal * taxConfig.rate : 0;
      
      // Calculate shipping based on delivery method and zone
      const deliveryMethod = orderData.delivery_method || 'home_delivery';
      let shipping = 0;
      
      if (deliveryMethod === 'home_delivery' && orderData.shipping_zone_id) {
        shipping = await ShippingZoneService.calculateShippingCost(deliveryMethod, orderData.shipping_zone_id);
      }
      
      // Calculate total
      const total = subtotal + tax + shipping;
      
      // Create order
      const orderId = await OrderModel.create({
        user_id: userId,
        address_id: orderData.delivery_method === 'pickup_store' ? null : orderData.address_id,
        payment_method_id: orderData.payment_method_id,
        status_id: orderStatus.id,
        subtotal,
        tax,
        shipping,
        total,
        notes: orderData.notes,
        delivery_method: deliveryMethod,
        shipping_zone_id: orderData.shipping_zone_id,
        store_address: orderData.delivery_method === 'pickup_store' ? 'Recoger en tienda' : orderData.store_address
      });
      
      // Create order details
      await OrderDetailModel.addItems(orderId, orderItems);
      
      // Commit transaction
      await connection.commit();
      
      // Get the created order with all details
      const order = await OrderModel.getById(orderId);
      if (!order) {
        throw new ApiError(500, 'Error al obtener el pedido creado');
      }
      
      return order;
    } catch (error) {
      // Rollback transaction on error
      await connection.rollback();
      
      if (error instanceof ApiError) {
        throw error;
      }
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error creating order: ${errorMessage}`);
      
      // Proporcionar un mensaje más específico según el tipo de error
      if (error instanceof ApiError) {
        throw error; // Rethrow ApiError as is
      } else if (errorMessage.includes('foreign key constraint')) {
        throw new ApiError(500, 'Error de integridad referencial al crear el pedido. Posible referencia a entidad inexistente.');
      } else if (errorMessage.includes('connection')) {
        throw new ApiError(500, 'Error de conexión a la base de datos al crear el pedido.');
      } else {
        throw new ApiError(500, 'Error al crear pedido. Por favor, inténtelo de nuevo más tarde.');
      }
    } finally {
      connection.release();
    }
  }

  /**
   * Update an order
   */
  static async updateOrder(id: number, orderData: OrderUpdateData, currentUser: { userId: number; role: string }): Promise<Order> {
    try {
      // Check if order exists
      const order = await OrderModel.getById(id);
      
      if (!order) {
        throw new ApiError(404, 'Pedido no encontrado');
      }
      
      // Only admin and assistant can update orders
      if (currentUser.role !== 'admin' && currentUser.role !== 'assistant') {
        throw new ApiError(403, 'No tiene permisos para actualizar pedidos');
      }
      
      // Validate status if present
      if (orderData.status_id) {
        const status = await OrderStatusModel.getById(orderData.status_id);
        if (!status) {
          throw new ApiError(400, 'Estado de pedido inválido');
        }
      }
      
      // Check if status is changing to send notification
      const isStatusChanging = orderData.status_id && orderData.status_id !== order.status_id;
      let newStatus = null;
      
      if (isStatusChanging) {
        newStatus = await OrderStatusModel.getById(orderData.status_id);
      }
      
      // Update order
      const success = await OrderModel.update(id, orderData);
      
      if (!success) {
        throw new ApiError(500, 'Error al actualizar pedido');
      }
      
      // Get the updated order
      const updatedOrder = await OrderModel.getById(id);
      
      if (!updatedOrder) {
        throw new ApiError(500, 'Error al obtener el pedido actualizado');
      }
      
      // Send notification if status changed
      if (isStatusChanging && newStatus) {
        try {
          await this.sendOrderStatusNotification(updatedOrder, newStatus);
        } catch (error) {
          // Log error but don't fail the update
          logger.error(`Error sending status change notification: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
      
      return updatedOrder;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating order: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar pedido');
    }
  }

  /**
   * Update an order's status
   */
  static async updateOrderStatus(id: number, statusId: number, currentUser: { userId: number; role: string }): Promise<Order> {
    try {
      // Check if order exists
      const order = await OrderModel.getById(id);
      
      if (!order) {
        throw new ApiError(404, 'Pedido no encontrado');
      }
      
      // Only admin and assistant can update order status
      if (currentUser.role !== 'admin' && currentUser.role !== 'assistant') {
        throw new ApiError(403, 'No tiene permisos para actualizar el estado del pedido');
      }
      
      // Validate status
      const status = await OrderStatusModel.getById(statusId);
      if (!status) {
        throw new ApiError(400, 'Estado de pedido inválido');
      }

      // Validate status transition for delivery method
      const isValidTransition = await OrderStatusModel.isValidTransition(
        order.status_id, 
        statusId, 
        order.delivery_method
      );
      
      if (!isValidTransition) {
        throw new ApiError(400, `El estado "${status.name}" no es válido para pedidos de tipo "${order.delivery_method}"`);
      }
      
      // Update status
      const success = await OrderModel.updateStatus(id, statusId);
      
      if (!success) {
        throw new ApiError(500, 'Error al actualizar estado del pedido');
      }
      
      // Get the updated order
      const updatedOrder = await OrderModel.getById(id);
      
      if (!updatedOrder) {
        throw new ApiError(500, 'Error al obtener el pedido actualizado');
      }
      
      // Send notification to customer about status change
      await this.sendOrderStatusNotification(updatedOrder, status);
      
      return updatedOrder;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating order status: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar estado del pedido');
    }
  }

  /**
   * Get all order statuses
   */
  static async getAllOrderStatuses(): Promise<OrderStatus[]> {
    try {
      return await OrderStatusModel.getAll();
    } catch (error) {
      logger.error(`Error getting all order statuses: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener estados de pedido');
    }
  }

  /**
   * Get order statuses by delivery method
   */
  static async getOrderStatusesByDeliveryMethod(deliveryMethod: 'pickup_store' | 'home_delivery'): Promise<OrderStatus[]> {
    try {
      return await OrderStatusModel.getByDeliveryMethod(deliveryMethod);
    } catch (error) {
      logger.error(`Error getting order statuses by delivery method: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener estados de pedido por método de entrega');
    }
  }

  /**
   * Send push notification and internal notification when order status changes
   */
  private static async sendOrderStatusNotification(order: Order, newStatus: OrderStatus): Promise<void> {
    try {
      const statusMessages = {
        'pending': {
          title: 'Pedido Recibido',
          body: `Tu pedido #${order.id} ha sido recibido y está siendo procesado.`,
          icon: '📦'
        },
        'confirmed': {
          title: 'Pedido Confirmado',
          body: `Tu pedido #${order.id} ha sido confirmado y será procesado pronto.`,
          icon: '✅'
        },
        'processing': {
          title: 'Pedido en Preparación',
          body: `Tu pedido #${order.id} está siendo preparado por nuestro equipo.`,
          icon: '👨‍🍳'
        },
        'in_transit': {
          title: 'Pedido en Tránsito',
          body: `Tu pedido #${order.id} está en camino hacia su destino.`,
          icon: '🚚'
        },
        'ready_pickup': {
          title: 'Pedido Listo para Recoger',
          body: `Tu pedido #${order.id} está listo para ser recogido en la tienda.`,
          icon: '✅'
        },
        'Listo para recoger': {
          title: 'Pedido Listo para Recoger',
          body: `Tu pedido #${order.id} está listo para ser recogido en la tienda.`,
          icon: '🎯'
        },
        'shipped': {
          title: 'Pedido Enviado',
          body: `Tu pedido #${order.id} ha sido enviado y está en camino.`,
          icon: '🚚'
        },
        'delivered': {
          title: 'Pedido Entregado',
          body: `Tu pedido #${order.id} ha sido entregado exitosamente. ¡Gracias por tu compra!`,
          icon: '🎉'
        },
        'cancelled': {
          title: 'Pedido Cancelado',
          body: `Tu pedido #${order.id} ha sido cancelado. Contáctanos si tienes dudas.`,
          icon: '❌'
        }
      };

      const messageInfo = statusMessages[newStatus.name as keyof typeof statusMessages] || {
        title: 'Estado de Pedido Actualizado',
        body: `Tu pedido #${order.id} ha cambiado a: ${newStatus.name}`,
        icon: '📋'
      };

      // Create internal notification (this will also send the push notification automatically)
      await NotificationService.createNotification({
        user_id: order.user_id,
        title: messageInfo.title,
        message: messageInfo.body,
        type: 'order_status_change',
        reference_id: order.id
      }, { userId: 1, role: 'admin' }); // System notification

      logger.info(`Notification sent for order ${order.id} status change to ${newStatus.name}`);
    } catch (error) {
      // Don't throw error here - notification failure shouldn't break order update
      logger.error(`Error sending order status notification: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
