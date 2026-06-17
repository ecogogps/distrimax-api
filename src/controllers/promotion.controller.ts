import { Request, Response, NextFunction } from 'express';
import { PromotionService } from '../services/promotion.service';
import { OrderService } from '../services/order.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class PromotionController {
  /**
   * Get all promotions with pagination and filters
   */
  static async getAllPromotions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const activeOnly = req.query.active_only !== 'false';
      const sort = (req.query.sort as string) || 'start_date';
      const order = (req.query.order as string) || 'desc';
      const format = (req.query.format as string) || 'standard';
      
      const result = await PromotionService.getAllPromotions({
        page,
        limit,
        active_only: activeOnly,
        sort,
        order,
        format
      });
      
      // La respuesta depende del formato solicitado
      if ('promotions' in result) {
        res.status(200).json({
          success: true,
          data: {
            promotions: result.promotions,
            pagination: {
              total: result.total,
              page,
              limit,
              pages: Math.ceil(result.total / limit)
            }
          }
        });
      } else {
        res.status(200).json({
          success: true,
          data: {
            combos: result.combos,
            pagination: {
              total: result.total,
              page,
              limit,
              pages: Math.ceil(result.total / limit)
            }
          }
        });
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get promotion by ID
   */
  static async getPromotionById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        throw new ApiError(400, 'ID de promoción inválido');
      }
      
      const promotion = await PromotionService.getPromotionById(id);
      
      res.status(200).json({
        success: true,
        data: promotion
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new promotion
   */
  static async createPromotion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { 
        name, 
        description, 
        discount_percentage, 
        discount_amount,
        start_date,
        end_date,
        is_active,
        banner_image_url
      } = req.body;
      
      if (!name) {
        throw new ApiError(400, 'El nombre de la promoción es requerido');
      }
      
      if (!start_date || !end_date) {
        throw new ApiError(400, 'Las fechas de inicio y fin son requeridas');
      }
      
      const promotion = await PromotionService.createPromotion({
        name,
        description,
        discount_percentage: discount_percentage ? parseFloat(discount_percentage) : undefined,
        discount_amount: discount_amount ? parseFloat(discount_amount) : undefined,
        start_date: new Date(start_date),
        end_date: new Date(end_date),
        is_active,
        banner_image_url
      });
      
      res.status(201).json({
        success: true,
        data: promotion
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a promotion
   */
  static async updatePromotion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        throw new ApiError(400, 'ID de promoción inválido');
      }
      
      const { 
        name, 
        description, 
        discount_percentage, 
        discount_amount,
        start_date,
        end_date,
        is_active,
        banner_image_url 
      } = req.body;
      
      if (!name) {
        throw new ApiError(400, 'El nombre de la promoción es requerido');
      }
      
      if (!start_date || !end_date) {
        throw new ApiError(400, 'Las fechas de inicio y fin son requeridas');
      }
      
      const promotion = await PromotionService.updatePromotion(id, {
        name,
        description,
        discount_percentage: discount_percentage ? parseFloat(discount_percentage) : undefined,
        discount_amount: discount_amount ? parseFloat(discount_amount) : undefined,
        start_date: new Date(start_date),
        end_date: new Date(end_date),
        is_active,
        banner_image_url
      });
      
      res.status(200).json({
        success: true,
        data: promotion
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a promotion
   */
  static async deletePromotion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        throw new ApiError(400, 'ID de promoción inválido');
      }
      
      await PromotionService.deletePromotion(id);
      
      res.status(200).json({
        success: true,
        message: 'Promoción eliminada correctamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Assign a product to a promotion
   */
  static async assignProductToPromotion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const promotionId = parseInt(req.params.id);
      const { product_id, quantity } = req.body;
      
      if (isNaN(promotionId)) {
        throw new ApiError(400, 'ID de promoción inválido');
      }
      
      if (!product_id) {
        throw new ApiError(400, 'El ID del producto es requerido');
      }
      
      const productId = parseInt(product_id);
      if (isNaN(productId)) {
        throw new ApiError(400, 'ID de producto inválido');
      }

      // Validar la cantidad si se proporciona
      let quantityValue = 1;
      if (quantity) {
        quantityValue = parseInt(quantity);
        if (isNaN(quantityValue) || quantityValue < 1) {
          throw new ApiError(400, 'La cantidad debe ser un número positivo');
        }
      }
      
      const result = await PromotionService.assignProductToPromotion(promotionId, productId, quantityValue);
      
      res.status(201).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Remove a product from a promotion
   */
  static async removeProductFromPromotion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const promotionId = parseInt(req.params.id);
      const productId = parseInt(req.params.productId);
      
      if (isNaN(promotionId) || isNaN(productId)) {
        throw new ApiError(400, 'IDs inválidos');
      }
      
      await PromotionService.removeProductFromPromotion(promotionId, productId);
      
      res.status(200).json({
        success: true,
        message: 'Producto removido de la promoción correctamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get promotions for a product
   */
  static async getPromotionsForProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const productId = parseInt(req.params.id);
      
      if (isNaN(productId)) {
        throw new ApiError(400, 'ID de producto inválido');
      }
      
      const result = await PromotionService.getPromotionsForProduct(productId);
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Checkout de promoción (compra directa del combo completo)
   */
  static async checkoutPromotion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const promotionId = parseInt(req.params.id);
      
      if (isNaN(promotionId)) {
        throw new ApiError(400, 'ID de promoción inválido');
      }
      
      const { address_id, payment_method_id, notes, delivery_method, shipping_zone_id, store_address } = req.body;
      
      // Validar dirección solo si es envío a domicilio
      if (delivery_method !== 'pickup_store' && !address_id) {
        throw new ApiError(400, 'La dirección de entrega es requerida para envío a domicilio');
      }
      
      if (!payment_method_id) {
        throw new ApiError(400, 'El método de pago es requerido');
      }
      
      const result = await PromotionService.checkoutPromotion(
        req.user.userId,
        promotionId,
        {
          address_id: address_id ? parseInt(address_id) : 0,
          payment_method_id: parseInt(payment_method_id),
          notes,
          delivery_method: delivery_method || 'home_delivery',
          shipping_zone_id: shipping_zone_id ? parseInt(shipping_zone_id) : undefined,
          store_address
        }
      );
      
      // Obtener información básica sobre el pedido creado
      const order = await OrderService.getOrderById(result.order_id, {
        userId: req.user.userId,
        role: req.user.role
      });
      
      // Obtener información de la promoción
      const promotion = await PromotionService.getPromotionById(promotionId);
      
      res.status(201).json({
        success: true,
        message: 'Checkout de promoción exitoso',
        data: {
          order: {
            id: result.order_id,
            status: order?.status,
            promotion_id: promotionId,
            promotion_name: promotion?.name,
            subtotal: order?.subtotal,
            discount: order?.subtotal - (order?.total || 0) + (order?.tax || 0),
            discounted_subtotal: (order?.total || 0) - (order?.tax || 0),
            tax: order?.tax,
            shipping: order?.shipping,
            total: order?.total,
            created_at: order?.created_at
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }
}
