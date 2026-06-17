import { Request, Response, NextFunction } from 'express';
import { AddressService } from '../services/address.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class AddressController {
  /**
   * Get all addresses for the authenticated user
   */
  static async getAllAddresses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const addresses = await AddressService.getAllAddresses(req.user.userId);

      res.status(200).json({
        success: true,
        data: addresses
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get address by ID
   */
  static async getAddressById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const addressId = parseInt(req.params.id);
      if (isNaN(addressId)) {
        throw new ApiError(400, 'ID de dirección inválido');
      }

      const address = await AddressService.getAddressById(addressId, req.user.userId);

      res.status(200).json({
        success: true,
        data: address
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new address
   */
  static async createAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const {
        address,
        location,
        reference,
        is_default
      } = req.body;

      const newAddress = await AddressService.createAddress(req.user.userId, {
        address,
        location,
        reference,
        is_default: is_default === true
      });

      res.status(201).json({
        success: true,
        data: newAddress
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update an address
   */
  static async updateAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const addressId = parseInt(req.params.id);
      if (isNaN(addressId)) {
        throw new ApiError(400, 'ID de dirección inválido');
      }

      const {
        address,
        location,
        reference,
        is_default
      } = req.body;

      const updatedAddress = await AddressService.updateAddress(addressId, req.user.userId, {
        address,
        location,
        reference,
        is_default
      });

      res.status(200).json({
        success: true,
        data: updatedAddress
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete an address
   */
  static async deleteAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const addressId = parseInt(req.params.id);
      if (isNaN(addressId)) {
        throw new ApiError(400, 'ID de dirección inválido');
      }

      await AddressService.deleteAddress(addressId, req.user.userId);

      res.status(200).json({
        success: true,
        message: 'Dirección eliminada correctamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Set an address as default
   */
  static async setDefaultAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const addressId = parseInt(req.params.id);
      if (isNaN(addressId)) {
        throw new ApiError(400, 'ID de dirección inválido');
      }

      const address = await AddressService.setDefaultAddress(addressId, req.user.userId);

      res.status(200).json({
        success: true,
        message: 'Dirección establecida como predeterminada',
        data: {
          id: address.id,
          is_default: address.is_default,
          updated_at: address.updated_at
        }
      });
    } catch (error) {
      next(error);
    }
  }
}
