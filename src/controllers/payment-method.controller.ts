import { Request, Response, NextFunction } from 'express';
import { PaymentMethodService } from '../services/payment-method.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class PaymentMethodController {
  /**
   * Get all active payment methods
   */
  static async getAllPaymentMethods(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const paymentMethods = await PaymentMethodService.getAllPaymentMethods();

      res.status(200).json({
        success: true,
        data: paymentMethods
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get payment method by ID
   */
  static async getPaymentMethodById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const paymentMethodId = parseInt(req.params.id);
      if (isNaN(paymentMethodId)) {
        throw new ApiError(400, 'ID de método de pago inválido');
      }

      const paymentMethod = await PaymentMethodService.getPaymentMethodById(paymentMethodId);

      res.status(200).json({
        success: true,
        data: paymentMethod
      });
    } catch (error) {
      next(error);
    }
  }
}
