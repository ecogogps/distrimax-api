import { PaymentMethodModel, PaymentMethod } from '../models/payment-method.model';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class PaymentMethodService {
  /**
   * Get all active payment methods
   */
  static async getAllPaymentMethods(): Promise<PaymentMethod[]> {
    try {
      return await PaymentMethodModel.getAll();
    } catch (error) {
      logger.error(`Error getting payment methods: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener métodos de pago');
    }
  }

  /**
   * Get payment method by ID
   */
  static async getPaymentMethodById(id: number): Promise<PaymentMethod> {
    try {
      const paymentMethod = await PaymentMethodModel.getById(id);
      
      if (!paymentMethod) {
        throw new ApiError(404, 'Método de pago no encontrado');
      }
      
      if (!paymentMethod.is_active) {
        throw new ApiError(404, 'Método de pago no disponible');
      }
      
      return paymentMethod;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting payment method: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener método de pago');
    }
  }
}
