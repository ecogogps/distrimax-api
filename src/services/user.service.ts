import { UserModel, UserRegistration, UserWithoutPassword } from '../models/user.model';
import { RoleModel, Role } from '../models/role.model';
import { hashPassword } from '../utils/password';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';
import pool from '../config/database';

interface UserFilter {
  page: number;
  limit: number;
  search?: string;
  role_id?: number;
  is_active?: boolean;
}

interface UserUpdate {
  first_name: string;
  last_name: string;
  phone?: string;
  role_id?: number;
}

export class UserService {
  /**
   * Get all users with filtering and pagination
   */
  static async getAllUsers(filter: UserFilter): Promise<{ users: UserWithoutPassword[]; total: number }> {
    try {
      let query = `
        SELECT u.id, u.role_id, u.email, u.first_name, u.last_name, 
               u.phone, u.is_active, u.created_at, u.updated_at, u.last_login,
               r.name as role_name, r.description as role_description
        FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE 1=1
      `;
      
      const params = [];
      
      // Add search filter
      if (filter.search) {
        query += ` AND (u.email LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ?)`;
        const searchTerm = `%${filter.search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
      }
      
      // Add role filter
      if (filter.role_id) {
        query += ` AND u.role_id = ?`;
        params.push(filter.role_id);
      }
      
      // Add active status filter
      if (filter.is_active !== undefined) {
        query += ` AND u.is_active = ?`;
        params.push(filter.is_active);
      }
      
      // Count total before pagination
      const [countResult] = await pool.query(
        `SELECT COUNT(*) as total FROM (${query}) as filtered_users`,
        params
      );
      const total = (countResult as any)[0].total;
      
      // Add pagination
      query += ` ORDER BY u.created_at DESC LIMIT ? OFFSET ?`;
      params.push(filter.limit, (filter.page - 1) * filter.limit);
      
      // Execute final query
      const [rows] = await pool.query(query, params);
      const users = rows as any[];
      
      // Transform results to include role information
      const usersWithRole = users.map(user => {
        const { role_name, role_description, ...userData } = user;
        return {
          ...userData,
          role: {
            id: user.role_id,
            name: role_name,
            description: role_description
          }
        };
      });
      
      return {
        users: usersWithRole,
        total
      };
    } catch (error) {
      logger.error(`Error getting users: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener usuarios');
    }
  }

  /**
   * Get user by ID with role information
   */
  static async getUserById(id: number): Promise<UserWithoutPassword> {
    try {
      const user = await UserModel.getById(id, true);
      
      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }
      
      return user;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting user: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener usuario');
    }
  }

  /**
   * Create a new user (admin function)
   */
  static async createUser(userData: UserRegistration): Promise<UserWithoutPassword> {
    try {
      // Check if user already exists
      const existingUser = await UserModel.getByEmail(userData.email);
      
      if (existingUser) {
        throw new ApiError(400, 'El email ya está registrado');
      }
      
      // Check if role exists
      const role = await RoleModel.getById(userData.role_id || 3);
      
      if (!role) {
        throw new ApiError(400, 'El rol seleccionado no existe');
      }
      
      // Hash the password
      const hashedPassword = await hashPassword(userData.password);
      
      // Create user with hashed password
      const userId = await UserModel.create({
        ...userData,
        password: hashedPassword
      });
      
      // Get the created user
      const newUser = await UserModel.getById(userId, true);
      
      if (!newUser) {
        throw new ApiError(500, 'Error al crear usuario');
      }
      
      return newUser;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error creating user: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al crear usuario');
    }
  }

  /**
   * Update user information
   */
  static async updateUser(id: number, updateData: UserUpdate): Promise<UserWithoutPassword> {
    try {
      // Check if user exists
      const user = await UserModel.getById(id);
      
      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }
      
      // If role is being updated, check if the role exists
      if (updateData.role_id) {
        const role = await RoleModel.getById(updateData.role_id);
        
        if (!role) {
          throw new ApiError(400, 'El rol seleccionado no existe');
        }
      }
      
      // Update user in database
      await pool.query(
        `UPDATE users 
         SET first_name = ?, last_name = ?, phone = ?${updateData.role_id ? ', role_id = ?' : ''} 
         WHERE id = ?`,
        updateData.role_id
          ? [updateData.first_name, updateData.last_name, updateData.phone || null, updateData.role_id, id]
          : [updateData.first_name, updateData.last_name, updateData.phone || null, id]
      );
      
      // Get updated user
      const updatedUser = await UserModel.getById(id, true);
      
      if (!updatedUser) {
        throw new ApiError(500, 'Error al actualizar usuario');
      }
      
      return updatedUser;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating user: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar usuario');
    }
  }

  /**
   * Change user password (admin function)
   */
  static async changeUserPassword(id: number, newPassword: string): Promise<void> {
    try {
      // Check if user exists
      const user = await UserModel.getById(id);
      
      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }
      
      // Hash the new password
      const hashedPassword = await hashPassword(newPassword);
      
      // Update the password
      await UserModel.updatePassword(id, hashedPassword);
      
      logger.info(`Password changed for user ID ${id} by admin`);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error changing password: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al cambiar contraseña');
    }
  }

  /**
   * Toggle user active status
   */
  static async toggleUserStatus(id: number): Promise<boolean> {
    try {
      // Check if user exists and get current status
      const user = await UserModel.getById(id);
      
      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }
      
      // Toggle status
      const newStatus = !user.is_active;
      
      // Update status in database
      await pool.query(
        'UPDATE users SET is_active = ? WHERE id = ?',
        [newStatus, id]
      );
      
      logger.info(`User ID ${id} status changed to ${newStatus ? 'active' : 'inactive'}`);
      
      return newStatus;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error toggling user status: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al cambiar estado del usuario');
    }
  }

  /**
   * Get all roles for user management
   */
  static async getAllRoles(): Promise<Role[]> {
    try {
      return await RoleModel.getAll();
    } catch (error) {
      logger.error(`Error getting roles: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener roles');
    }
  }
}
