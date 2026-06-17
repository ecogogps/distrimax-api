import { Request, Response, NextFunction } from 'express';
import { CartService } from '../services/cart.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class CartController {
  /**
   * Get user's cart
   */
  static async getCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const cart = await CartService.getCart(req.user.userId);
      
      res.status(200).json({
        success: true,
        data: {
          items: cart.items,
          summary: cart.summary
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Add item to cart
   */
  static async addItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const { product_id, quantity } = req.body;
      
      if (!product_id) {
        throw new ApiError(400, 'El ID del producto es requerido');
      }
      
      const productId = parseInt(product_id);
      const itemQuantity = parseInt(quantity) || 1;
      
      if (isNaN(productId)) {
        throw new ApiError(400, 'ID de producto inválido');
      }
      
      const result = await CartService.addItem(req.user.userId, productId, itemQuantity);
      
      res.status(200).json({
        success: true,
        message: 'Producto añadido al carrito',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update item quantity in cart
   */
  static async updateItemQuantity(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const productId = parseInt(req.params.productId);
      const { quantity } = req.body;
      
      if (isNaN(productId)) {
        throw new ApiError(400, 'ID de producto inválido');
      }
      
      if (!quantity) {
        throw new ApiError(400, 'La cantidad es requerida');
      }
      
      const itemQuantity = parseInt(quantity);
      
      if (isNaN(itemQuantity)) {
        throw new ApiError(400, 'Cantidad inválida');
      }
      
      const result = await CartService.updateItemQuantity(req.user.userId, productId, itemQuantity);
      
      res.status(200).json({
        success: true,
        message: 'Carrito actualizado',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Remove item from cart
   */
  static async removeItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const productId = parseInt(req.params.productId);
      
      if (isNaN(productId)) {
        throw new ApiError(400, 'ID de producto inválido');
      }
      
      const result = await CartService.removeItem(req.user.userId, productId);
      
      res.status(200).json({
        success: true,
        message: 'Producto eliminado del carrito',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Clear cart
   */
  static async clearCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      await CartService.clearCart(req.user.userId);
      
      res.status(200).json({
        success: true,
        message: 'Carrito vaciado correctamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Checkout cart
   */
  static async checkoutCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const { address_id, payment_method_id, notes } = req.body;
      
      if (!address_id) {
        throw new ApiError(400, 'La dirección de entrega es requerida');
      }
      
      if (!payment_method_id) {
        throw new ApiError(400, 'El método de pago es requerido');
      }
      
      const result = await CartService.checkout(
        req.user.userId, 
        {
          address_id: parseInt(address_id),
          payment_method_id: parseInt(payment_method_id),
          notes
        }
      );
      
      res.status(201).json({
        success: true,
        message: 'Orden creada correctamente',
        data: {
          order: {
            id: result.order_id
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }
}
