import { Request, Response, NextFunction } from 'express';
import { ProfileService } from '../services/profile.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class ProfileController {
  /**
   * Get the user profile
   */
  static async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Authentication required');
      }

      const profile = await ProfileService.getProfile(req.user.userId);
      
      res.status(200).json({
        success: true,
        data: profile
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update the user profile
   */
  static async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Authentication required');
      }

      const { first_name, last_name, phone } = req.body;

      if (!first_name || !last_name) {
        throw new ApiError(400, 'Nombre y apellido son requeridos');
      }

      const updatedProfile = await ProfileService.updateProfile(req.user.userId, {
        first_name,
        last_name,
        phone
      });

      res.status(200).json({
        success: true,
        message: 'Perfil actualizado correctamente',
        data: updatedProfile
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Change user password
   */
  static async changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Authentication required');
      }

      const { current_password, new_password } = req.body;

      if (!current_password || !new_password) {
        throw new ApiError(400, 'La contraseña actual y la nueva son requeridas');
      }

      if (new_password.length < 6) {
        throw new ApiError(400, 'La nueva contraseña debe tener al menos 6 caracteres');
      }

      await ProfileService.changePassword(
        req.user.userId,
        current_password,
        new_password
      );

      res.status(200).json({
        success: true,
        message: 'Contraseña actualizada correctamente'
      });
    } catch (error) {
      next(error);
    }
  }
}
