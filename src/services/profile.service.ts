import { UserModel } from '../models/user.model';
import { hashPassword, comparePassword } from '../utils/password';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';
import pool from '../config/database';

interface ProfileUpdateData {
  first_name: string;
  last_name: string;
  phone?: string;
}

export class ProfileService {
  /**
   * Get user profile by ID
   */
  static async getProfile(userId: number) {
    try {
      const user = await UserModel.getById(userId, true);

      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }

      return user;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting profile: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener el perfil de usuario');
    }
  }

  /**
   * Update user profile
   */
  static async updateProfile(userId: number, profileData: ProfileUpdateData) {
    try {
      // Check if user exists
      const user = await UserModel.getById(userId);

      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }

      // Update user profile in the database
      await pool.query(
        `UPDATE users 
        SET first_name = ?, last_name = ?, phone = ? 
        WHERE id = ?`,
        [profileData.first_name, profileData.last_name, profileData.phone || null, userId]
      );

      // Get the updated profile
      const updatedUser = await UserModel.getById(userId, true);

      return updatedUser;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating profile: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar el perfil');
    }
  }

  /**
   * Change user password
   */
  static async changePassword(userId: number, currentPassword: string, newPassword: string) {
    try {
      // Get user with password
      const [rows] = await pool.query(
        'SELECT password FROM users WHERE id = ?',
        [userId]
      );

      const users = rows as Array<{password: string}>;
      
      if (!users.length) {
        throw new ApiError(404, 'Usuario no encontrado');
      }

      const user = users[0];

      // Verify current password
      const isPasswordValid = await comparePassword(currentPassword, user.password);

      if (!isPasswordValid) {
        throw new ApiError(400, 'La contraseña actual es incorrecta');
      }

      // Hash the new password
      const hashedPassword = await hashPassword(newPassword);

      // Update the password in the database
      await UserModel.updatePassword(userId, hashedPassword);

      logger.info(`Password changed successfully for user ID: ${userId}`);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error changing password: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al cambiar la contraseña');
    }
  }
}
