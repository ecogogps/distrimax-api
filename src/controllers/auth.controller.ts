import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { UserModel } from '../models/user.model';
import logger from '../utils/logger';
import { ApiError } from '../middlewares/error.middleware';

export class AuthController {
  /**
   * Register a new user
   */
  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password, first_name, last_name, phone } = req.body;

      // Validate required fields
      if (!email || !password || !first_name || !last_name) {
        throw new ApiError(400, 'Todos los campos son obligatorios');
      }

      // Register the user
      const result = await AuthService.register({
        email,
        password,
        first_name,
        last_name,
        phone
      });

      // Send successful response
      res.status(201).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Login user
   */
  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      // Validate required fields
      if (!email || !password) {
        throw new ApiError(400, 'Email y contraseña son requeridos');
      }

      // Login the user
      const result = await AuthService.login(email, password);

      // Send successful response
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Logout user
   */
  static async logout(_req: Request, res: Response): Promise<void> {
    // Since we're using JWT, the actual logout happens on the client side
    // by removing the token. Here we just send a success response.
    
    res.status(200).json({
      success: true,
      message: 'Sesión cerrada correctamente'
    });
  }

  /**
   * Request password recovery
   */
  static async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;

      if (!email) {
        throw new ApiError(400, 'El email es requerido');
      }

      // Process the password recovery request
      await AuthService.forgotPassword(email);

      // Always return success for security (even if email doesn't exist)
      res.status(200).json({
        success: true,
        message: 'Se ha enviado un correo con instrucciones para restablecer la contraseña'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reset password with token
   */
  static async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, password } = req.body;

      if (!token || !password) {
        throw new ApiError(400, 'Token y contraseña son requeridos');
      }

      if (password.length < 6) {
        throw new ApiError(400, 'La contraseña debe tener al menos 6 caracteres');
      }

      // Reset the password
      await AuthService.resetPassword(token, password);

      res.status(200).json({
        success: true,
        message: 'Contraseña actualizada correctamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user profile
   */
  static async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Authentication required');
      }

      const user = await UserModel.getById(req.user.userId, true);

      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }

      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }
}
