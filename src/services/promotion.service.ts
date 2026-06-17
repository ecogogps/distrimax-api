import { PromotionModel, Promotion, PromotionWithProducts } from '../models/promotion.model';
import { ProductPromotionModel } from '../models/product-promotion.model';
import { ProductModel } from '../models/product.model';
import { OrderModel } from '../models/order.model';
import { OrderStatusModel } from '../models/order-status.model';
import { NotificationModel } from '../models/notification.model';
import pool from '../config/database';
import { AddressService } from './address.service';
import { PaymentMethodService } from './payment-method.service';
import { NotificationService } from './notification.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class PromotionService {
  /**
   * Get all promotions with filtering and pagination
   */
  static async getAllPromotions(options: {
    page?: number;
    limit?: number;
    active_only?: boolean;
    sort?: string;
    order?: string;
    format?: string;
  }): Promise<{ promotions: Promotion[]; total: number } | { combos: any[]; total: number }> {
    try {
      const { 
        page = 1, 
        limit = 20, 
        active_only = true, 
        sort = 'start_date', 
        order = 'desc',
        format = 'standard'
      } = options;

      return await PromotionModel.getAll(
        page,
        limit,
        active_only,
        sort,
        order,
        format
      );
    } catch (error) {
      logger.error(`Error getting all promotions: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener promociones');
    }
  }

  /**
   * Get promotion by ID
   */
  static async getPromotionById(id: number): Promise<PromotionWithProducts> {
    try {
      const promotion = await PromotionModel.getByIdWithProducts(id);
      
      if (!promotion) {
        throw new ApiError(404, 'Promoción no encontrada');
      }
      
      return promotion;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener promoción');
    }
  }

  /**
   * Create a new promotion
   */
  static async createPromotion(promotionData: {
    name: string;
    description?: string;
    discount_percentage?: number;
    discount_amount?: number;
    start_date: Date;
    end_date: Date;
    is_active?: boolean;
    banner_image_url?: string;
  }): Promise<Promotion> {
    try {
      // Validate dates
      if (new Date(promotionData.start_date) >= new Date(promotionData.end_date)) {
        throw new ApiError(400, 'La fecha de inicio debe ser anterior a la fecha de fin');
      }

      // Make sure we have either percentage or amount discount, not both
      if (promotionData.discount_percentage && promotionData.discount_amount) {
        throw new ApiError(400, 'Debe proporcionar un descuento porcentual o un monto fijo, no ambos');
      }

      if (!promotionData.discount_percentage && !promotionData.discount_amount) {
        throw new ApiError(400, 'Debe proporcionar un descuento porcentual o un monto fijo');
      }

      // Validate discount percentage is between 0-100
      if (promotionData.discount_percentage !== undefined && 
          (promotionData.discount_percentage <= 0 || promotionData.discount_percentage > 100)) {
        throw new ApiError(400, 'El porcentaje de descuento debe estar entre 0 y 100');
      }

      // Validate discount amount is positive
      if (promotionData.discount_amount !== undefined && promotionData.discount_amount <= 0) {
        throw new ApiError(400, 'El monto de descuento debe ser positivo');
      }
      
      // Create the promotion
      const promotionId = await PromotionModel.create(promotionData);
      
      // Get the created promotion
      const newPromotion = await PromotionModel.getById(promotionId);
      
      if (!newPromotion) {
        throw new ApiError(500, 'Error al crear promoción');
      }
      
      return newPromotion;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error creating promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al crear promoción');
    }
  }

  /**
   * Update a promotion
   */
  static async updatePromotion(id: number, promotionData: {
    name: string;
    description?: string;
    discount_percentage?: number;
    discount_amount?: number;
    start_date: Date;
    end_date: Date;
    is_active?: boolean;
    banner_image_url?: string;
  }): Promise<Promotion> {
    try {
      // Check if promotion exists
      const promotion = await PromotionModel.getById(id);
      
      if (!promotion) {
        throw new ApiError(404, 'Promoción no encontrada');
      }
      
      // Validate dates
      if (new Date(promotionData.start_date) >= new Date(promotionData.end_date)) {
        throw new ApiError(400, 'La fecha de inicio debe ser anterior a la fecha de fin');
      }

      // Make sure we have either percentage or amount discount, not both
      if (promotionData.discount_percentage && promotionData.discount_amount) {
        throw new ApiError(400, 'Debe proporcionar un descuento porcentual o un monto fijo, no ambos');
      }

      if (!promotionData.discount_percentage && !promotionData.discount_amount) {
        throw new ApiError(400, 'Debe proporcionar un descuento porcentual o un monto fijo');
      }

      // Validate discount percentage is between 0-100
      if (promotionData.discount_percentage !== undefined && 
          (promotionData.discount_percentage <= 0 || promotionData.discount_percentage > 100)) {
        throw new ApiError(400, 'El porcentaje de descuento debe estar entre 0 y 100');
      }

      // Validate discount amount is positive
      if (promotionData.discount_amount !== undefined && promotionData.discount_amount <= 0) {
        throw new ApiError(400, 'El monto de descuento debe ser positivo');
      }
      
      // Update the promotion
      const success = await PromotionModel.update(id, promotionData);
      
      if (!success) {
        throw new ApiError(500, 'Error al actualizar promoción');
      }
      
      // Get the updated promotion
      const updatedPromotion = await PromotionModel.getById(id);
      
      if (!updatedPromotion) {
        throw new ApiError(500, 'Error al obtener la promoción actualizada');
      }
      
      return updatedPromotion;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar promoción');
    }
  }

  /**
   * Delete a promotion
   */
  static async deletePromotion(id: number): Promise<void> {
    try {
      // Check if promotion exists
      const promotion = await PromotionModel.getById(id);
      
      if (!promotion) {
        throw new ApiError(404, 'Promoción no encontrada');
      }
      
      // Delete the promotion (deactivate)
      const success = await PromotionModel.delete(id);
      
      if (!success) {
        throw new ApiError(500, 'Error al eliminar promoción');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error deleting promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al eliminar promoción');
    }
  }

  /**
   * Assign a product to a promotion
   */
  static async assignProductToPromotion(
    promotionId: number, 
    productId: number, 
    quantity: number = 1
  ): Promise<{
    promotion_id: number;
    product_id: number;
    quantity: number;
    product: {
      name: string;
      price: number;
      discounted_price: number;
    };
  }> {
    try {
      // Check if promotion exists
      const promotion = await PromotionModel.getById(promotionId);
      
      if (!promotion) {
        throw new ApiError(404, 'Promoción no encontrada');
      }
      
      // Check if product exists
      const product = await ProductModel.getById(productId);
      
      if (!product) {
        throw new ApiError(404, 'Producto no encontrado');
      }
      
      // Check if product is already in this promotion
      const isAlreadyAssigned = await ProductPromotionModel.isProductInPromotion(productId, promotionId);
      
      if (isAlreadyAssigned) {
        throw new ApiError(400, 'El producto ya está asignado a esta promoción');
      }
      
      // Calculate discounted price
      let discountedPrice = product.price;
      if (promotion.discount_percentage) {
        discountedPrice = product.price - (product.price * (promotion.discount_percentage / 100));
      } else if (promotion.discount_amount) {
        discountedPrice = product.price - promotion.discount_amount;
        if (discountedPrice < 0) discountedPrice = 0;
      }
      
      // Assign product to promotion
      await ProductPromotionModel.assignProductToPromotion(productId, promotionId, quantity);
      
      return {
        promotion_id: promotionId,
        product_id: productId,
        quantity: quantity,
        product: {
          name: product.name,
          price: product.price,
          discounted_price: parseFloat(discountedPrice.toFixed(2))
        }
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error assigning product to promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al asignar producto a promoción');
    }
  }

  /**
   * Remove a product from a promotion
   */
  static async removeProductFromPromotion(promotionId: number, productId: number): Promise<void> {
    try {
      // Check if promotion exists
      const promotion = await PromotionModel.getById(promotionId);
      
      if (!promotion) {
        throw new ApiError(404, 'Promoción no encontrada');
      }
      
      // Check if product exists
      const product = await ProductModel.getById(productId);
      
      if (!product) {
        throw new ApiError(404, 'Producto no encontrado');
      }
      
      // Check if product is in this promotion
      const isAssigned = await ProductPromotionModel.isProductInPromotion(productId, promotionId);
      
      if (!isAssigned) {
        throw new ApiError(404, 'El producto no está asignado a esta promoción');
      }
      
      // Remove product from promotion
      const removed = await ProductPromotionModel.removeProductFromPromotion(productId, promotionId);
      
      if (!removed) {
        throw new ApiError(500, 'Error al remover producto de la promoción');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error removing product from promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al remover producto de promoción');
    }
  }
  
  /**
   * Get all promotions associated with a product
   */
  static async getPromotionsForProduct(productId: number): Promise<{
    product: {
      id: number;
      name: string;
      price: number;
    };
    promotions: {
      id: number;
      name: string;
      description?: string;
      discount_percentage?: number;
      discount_amount?: number;
      start_date: Date;
      end_date: Date;
      is_active: boolean;
      discounted_price: number;
    }[];
  }> {
    try {
      // Check if product exists
      const product = await ProductModel.getById(productId);
      
      if (!product) {
        throw new ApiError(404, 'Producto no encontrado');
      }
      
      // Get all promotions for this product
      const promotions = await ProductPromotionModel.getPromotionsByProduct(productId);
      
      return {
        product: {
          id: product.id,
          name: product.name,
          price: product.price
        },
        promotions
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting promotions for product: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener promociones para el producto');
    }
  }
  /**
   * Checkout a promotion (compra directa del combo completo)
   */
  static async checkoutPromotion(
    userId: number, 
    promotionId: number, 
    checkoutData: {
      address_id: number;
      payment_method_id: number;
      notes?: string;
      delivery_method?: 'pickup_store' | 'home_delivery';
      shipping_zone_id?: number;
      store_address?: string;
    }
  ): Promise<{ order_id: number }> {
    try {
      // Verificar que la promoción existe y está activa
      const promotion = await PromotionModel.getByIdWithProducts(promotionId);
      
      if (!promotion) {
        throw new ApiError(404, 'Promoción no encontrada');
      }
      
      if (!promotion.is_active) {
        throw new ApiError(400, 'Esta promoción no está activa');
      }
      
      if (!promotion.products || promotion.products.length === 0) {
        throw new ApiError(400, 'Esta promoción no tiene productos asignados');
      }
      
      // Verificar dirección solo si es envío a domicilio
      const deliveryMethod = checkoutData.delivery_method || 'home_delivery';
      let address = null;
      
      if (deliveryMethod !== 'pickup_store') {
        if (!checkoutData.address_id || checkoutData.address_id === 0) {
          throw new ApiError(400, 'La dirección es requerida para envío a domicilio');
        }
        
        address = await AddressService.getAddressById(checkoutData.address_id, userId);
        if (!address) {
          throw new ApiError(404, 'Dirección no encontrada');
        }
      }
      
      const paymentMethod = await PaymentMethodService.getPaymentMethodById(checkoutData.payment_method_id);
      if (!paymentMethod) {
        throw new ApiError(404, 'Método de pago no válido');
      }
      
      // Verificar disponibilidad de stock para todos los productos
      for (const product of promotion.products) {
        const productDetail = await ProductModel.getById(product.id);
        if (!productDetail) {
          throw new ApiError(404, `Producto con ID ${product.id} no encontrado`);
        }
        
        if (!productDetail.is_active) {
          throw new ApiError(400, `Producto ${productDetail.name} no está disponible`);
        }
        
        const quantity = product.quantity_in_combo || 1;
        if (productDetail.stock < quantity) {
          throw new ApiError(422, `Stock insuficiente para el producto ${productDetail.name}`);
        }
      }
      
      // Calcular los montos del pedido
      const subtotal = promotion.original_combo_price || 0;
      const discount = (promotion.original_combo_price || 0) - (promotion.total_combo_price || 0);
      const discountedSubtotal = promotion.total_combo_price || 0;
      
      // Calcular impuestos (19%)
      const taxRate = 0.19;
      const tax = parseFloat((discountedSubtotal * taxRate).toFixed(2));
      
      // Calcular costo de envío
      let shipping = 0;
      if (deliveryMethod === 'home_delivery' && checkoutData.shipping_zone_id) {
        const ShippingZoneService = require('./shipping-zone.service').ShippingZoneService;
        shipping = await ShippingZoneService.calculateShippingCost(deliveryMethod, checkoutData.shipping_zone_id);
      }
      
      // Total a pagar
      const total = parseFloat((discountedSubtotal + tax + shipping).toFixed(2));
      
      // Crear el pedido
      let orderId: number;
      
      try {
        // Iniciar transacción directamente con pool
        await pool.query('START TRANSACTION');
        
        // Obtener el estado inicial del pedido (pendiente)
        const orderStatus = await OrderStatusModel.getByName('pending');
        if (!orderStatus) {
          throw new ApiError(500, 'No se encontró el estado inicial para el pedido');
        }
        
        // Crear el pedido
        const [orderResult]: any = await pool.query(
          `INSERT INTO orders 
          (user_id, address_id, payment_method_id, status_id, subtotal, discount, tax, shipping, total, notes, delivery_method, shipping_zone_id, store_address) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            deliveryMethod === 'pickup_store' ? null : checkoutData.address_id,
            checkoutData.payment_method_id,
            orderStatus.id,
            subtotal,
            discount,
            tax,
            shipping,
            total,
            checkoutData.notes || null,
            deliveryMethod,
            checkoutData.shipping_zone_id || null,
            deliveryMethod === 'pickup_store' ? 'Recoger en tienda' : checkoutData.store_address || null
          ]
        );
        
        orderId = orderResult.insertId;
        
        // Agregar referencia a la promoción en la tabla de pedidos (si existe la columna)
        try {
          await pool.query(
            `UPDATE orders SET promotion_id = ? WHERE id = ?`,
            [promotionId, orderId]
          );
        } catch (error) {
          // Si la columna no existe, simplemente continuamos
          logger.warn(`No se pudo añadir la referencia a la promoción: ${error instanceof Error ? error.message : 'Error desconocido'}`);
        }
        
        // Agregar los detalles del pedido y actualizar el stock
        for (const product of promotion.products) {
          const quantity = product.quantity_in_combo || 1;
          
          // Agregar detalle de pedido
          await pool.query(
            `INSERT INTO order_details
            (order_id, product_id, quantity, unit_price, subtotal, discount)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
              orderId,
              product.id,
              quantity,
              product.price,
              product.price * quantity,
              product.price * quantity - product.discounted_price * quantity
            ]
          );
          
          // Actualizar stock del producto
          await pool.query(
            `UPDATE products SET stock = stock - ? WHERE id = ?`,
            [quantity, product.id]
          );
        }
        
        await pool.query('COMMIT');
      } catch (error) {
        await pool.query('ROLLBACK');
        throw error;
      }
      
      // Crear notificación para el usuario
      try {
        await NotificationService.createNotification({
          user_id: userId,
          title: 'Pedido de combo creado',
          message: `Tu pedido de promoción "${promotion.name}" ha sido creado con éxito.`,
          type: 'order_created',
          reference_id: orderId
        }, 
        { userId: 0, role: 'admin' });
      } catch (error) {
        // No interrumpimos el flujo principal si hay error en la notificación
        logger.error(`Error creando notificación: ${error instanceof Error ? error.message : 'Error desconocido'}`);
      }
      
      // Devolver el ID del pedido creado
      return { order_id: orderId };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error en checkout de promoción: ${error instanceof Error ? error.message : 'Error desconocido'}`);
      throw new ApiError(500, 'Error procesando la compra del combo');
    }
  }
}
