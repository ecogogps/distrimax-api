import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class UserController {
  /**
   * Get all users with pagination and filtering
   */
  static async getAllUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string || '';
      const role_id = req.query.role_id ? parseInt(req.query.role_id as string) : undefined;
      const is_active = req.query.is_active === 'true' ? true : 
                       (req.query.is_active === 'false' ? false : undefined);

      const result = await UserService.getAllUsers({
        page,
        limit,
        search,
        role_id,
        is_active
      });

      res.status(200).json({
        success: true,
        data: result.users,
        pagination: {
          total: result.total,
          page,
          limit,
          pages: Math.ceil(result.total / limit)
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = parseInt(req.params.id);

      if (isNaN(userId)) {
        throw new ApiError(400, 'ID de usuario inválido');
      }

      const user = await UserService.getUserById(userId);
      
      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new user (admin function)
   */
  static async createUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password, first_name, last_name, phone, role_id } = req.body;

      if (!email || !password || !first_name || !last_name || !role_id) {
        throw new ApiError(400, 'Todos los campos son obligatorios');
      }

      const result = await UserService.createUser({
        email,
        password,
        first_name,
        last_name,
        phone,
        role_id
      });

      res.status(201).json({
        success: true,
        message: 'Usuario creado correctamente',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user
   */
  static async updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = parseInt(req.params.id);
      const { first_name, last_name, phone, role_id } = req.body;

      if (isNaN(userId)) {
        throw new ApiError(400, 'ID de usuario inválido');
      }

      if (!first_name || !last_name) {
        throw new ApiError(400, 'Nombre y apellido son requeridos');
      }

      const updatedUser = await UserService.updateUser(userId, {
        first_name,
        last_name,
        phone,
        role_id
      });

      res.status(200).json({
        success: true,
        message: 'Usuario actualizado correctamente',
        data: updatedUser
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Change user password (admin function)
   */
  static async changeUserPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = parseInt(req.params.id);
      const { new_password } = req.body;

      if (isNaN(userId)) {
        throw new ApiError(400, 'ID de usuario inválido');
      }

      if (!new_password || new_password.length < 6) {
        throw new ApiError(400, 'La contraseña debe tener al menos 6 caracteres');
      }

      await UserService.changeUserPassword(userId, new_password);

      res.status(200).json({
        success: true,
        message: 'Contraseña actualizada correctamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Toggle user active status
   */
  static async toggleUserStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = parseInt(req.params.id);

      if (isNaN(userId)) {
        throw new ApiError(400, 'ID de usuario inválido');
      }

      const status = await UserService.toggleUserStatus(userId);

      res.status(200).json({
        success: true,
        message: status ? 'Usuario activado correctamente' : 'Usuario desactivado correctamente',
        data: { is_active: status }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all user roles
   */
  static async getAllRoles(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const roles = await UserService.getAllRoles();
      
      res.status(200).json({
        success: true,
        data: roles
      });
    } catch (error) {
      next(error);
    }
  }
}
