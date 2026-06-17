import { UserModel, UserRegistration, User } from '../models/user.model';
import { hashPassword, comparePassword, generateRecoveryToken } from '../utils/password';
import { generateToken, createUserAuthResponse } from '../utils/token';
import logger from '../utils/logger';
import { ApiError } from '../middlewares/error.middleware';

export class AuthService {
  /**
   * Register a new user
   */
  static async register(userData: UserRegistration): Promise<{ token: string; user: any }> {
    try {
      // Check if user already exists
      const existingUser = await UserModel.getByEmail(userData.email);

      if (existingUser) {
        throw new ApiError(400, 'El email ya está registrado');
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
        throw new ApiError(500, 'Error creating user');
      }

      // Get complete user with role for token generation
      const completeUser = await UserModel.getByEmail(userData.email);

      if (!completeUser) {
        throw new ApiError(500, 'Error retrieving user information');
      }

      // Generate token
      const token = generateToken(completeUser);

      // Return user and token
      return createUserAuthResponse(completeUser, token);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      // Log the full error details to help with debugging
      logger.error(`Registration error details: ${JSON.stringify(error)}`);
      logger.error(`Registration error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      logger.error(`Registration error stack: ${error instanceof Error ? error.stack : 'No stack trace'}`);
      
      // Check if it's a database-related error (commonly caused by missing tables or fields)
      if (error instanceof Error && error.message.includes('table') || 
          error.message.includes('column') || 
          error.message.includes('SQL')) {
        throw new ApiError(500, `Database error during registration: ${error.message}`);
      }
      
      throw new ApiError(500, `Error registering user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Login a user
   */
  static async login(email: string, password: string): Promise<{ token: string; user: any }> {
    try {
      // Get user by email
      const user = await UserModel.getByEmail(email);

      // If user not found or inactive
      if (!user) {
        throw new ApiError(401, 'Credenciales inválidas');
      }

      if (!user.is_active) {
        throw new ApiError(401, 'Esta cuenta ha sido desactivada');
      }

      // Check password
      const isPasswordValid = await comparePassword(password, user.password);

      if (!isPasswordValid) {
        throw new ApiError(401, 'Credenciales inválidas');
      }

      // Update last login timestamp
      await UserModel.updateLastLogin(user.id);

      // Generate token
      const token = generateToken(user);

      // Return user and token
      return createUserAuthResponse(user, token);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      // More detailed error logging
      logger.error(`Login error details: ${JSON.stringify(error)}`);
      logger.error(`Login error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      logger.error(`Login error stack: ${error instanceof Error ? error.stack : 'No stack trace'}`);
      
      throw new ApiError(500, `Error during login: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Request password recovery
   */
  static async forgotPassword(email: string): Promise<void> {
    try {
      // Find user by email
      const user = await UserModel.getByEmail(email);

      // If user not found, we still return success for security reasons
      // but we log the attempt
      if (!user) {
        logger.info(`Password recovery requested for non-existent email: ${email}`);
        return;
      }

      // Generate a recovery token
      const recoveryToken = generateRecoveryToken();

      // Store the token in the database
      await UserModel.storeRecoveryToken(email, recoveryToken);

      // In a real application, you would send an email with the recovery link
      // For now, we just log it
      logger.info(`Recovery token for ${email}: ${recoveryToken}`);

      // Here we would typically call an email service to send the recovery link
      // emailService.sendRecoveryEmail(email, recoveryToken);
    } catch (error) {
      logger.error(`Forgot password error details: ${JSON.stringify(error)}`);
      logger.error(`Forgot password error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      logger.error(`Forgot password error stack: ${error instanceof Error ? error.stack : 'No stack trace'}`);
      
      throw new ApiError(500, `Error processing password recovery: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Reset password using recovery token
   */
  static async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      // Find user by recovery token
      const user = await UserModel.getByRecoveryToken(token);

      if (!user) {
        throw new ApiError(400, 'Token inválido o expirado');
      }

      // Hash the new password
      const hashedPassword = await hashPassword(newPassword);

      // Update the password and clear the recovery token
      await UserModel.updatePassword(user.id, hashedPassword);

      logger.info(`Password reset successful for user ID: ${user.id}`);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Reset password error details: ${JSON.stringify(error)}`);
      logger.error(`Reset password error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      logger.error(`Reset password error stack: ${error instanceof Error ? error.stack : 'No stack trace'}`);
      
      throw new ApiError(500, `Error resetting password: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
