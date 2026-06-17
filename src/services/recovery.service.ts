import { UserModel } from '../models/user.model';
import { hashPassword, generateRecoveryToken } from '../utils/password';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class RecoveryService {
  /**
   * Request password recovery
   */
  static async requestRecovery(email: string): Promise<string> {
    try {
      // Find user by email
      const user = await UserModel.getByEmail(email);

      // If user not found, we still return a token (for security)
      // but log the attempt
      if (!user) {
        logger.info(`Password recovery requested for non-existent email: ${email}`);
        return generateRecoveryToken(); // Return dummy token
      }

      // Generate a recovery token
      const recoveryToken = generateRecoveryToken();

      // Store the token in the database
      await UserModel.storeRecoveryToken(email, recoveryToken);

      // In a real application, you would send an email with the recovery link
      // For now, we just log it
      logger.info(`Recovery token for ${email}: ${recoveryToken}`);

      // Return the token (in production, this would be sent via email)
      return recoveryToken;
    } catch (error) {
      logger.error(`Recovery request error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error processing recovery request');
    }
  }

  /**
   * Validate recovery token
   */
  static async validateToken(token: string): Promise<boolean> {
    try {
      const user = await UserModel.getByRecoveryToken(token);
      return !!user;
    } catch (error) {
      logger.error(`Token validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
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
      logger.error(`Reset password error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error resetting password');
    }
  }
}
