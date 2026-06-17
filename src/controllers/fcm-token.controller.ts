import { Request, Response } from 'express';
import { saveFCMToken } from '../utils/push-notification';
import { query } from '../config/database';
import logger from '../utils/logger';

// Interface for authenticated request
interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    username: string;
    role: string;
  };
}

/**
 * Save or update FCM token for the authenticated user
 */
export const registerFCMToken = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { token, device_type, device_id } = req.body;
    const userId = req.user?.userId;

    logger.info('[PUSH NOTIFICATION] FCM token registration request received', {
      userId,
      device_type,
      device_id,
      tokenPreview: token ? `${token.substring(0, 20)}...` : 'null'
    });

    // Validation
    if (!userId) {
      logger.warn('[PUSH NOTIFICATION] FCM token registration failed - User not authenticated');
      res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
      return;
    }

    if (!token || !device_type) {
      logger.warn('[PUSH NOTIFICATION] FCM token registration failed - Missing required fields', {
        hasToken: !!token,
        hasDeviceType: !!device_type
      });
      res.status(400).json({
        success: false,
        message: 'Token y tipo de dispositivo son requeridos'
      });
      return;
    }

    if (!['android', 'ios', 'web'].includes(device_type)) {
      logger.warn('[PUSH NOTIFICATION] FCM token registration failed - Invalid device type', {
        device_type
      });
      res.status(400).json({
        success: false,
        message: 'Tipo de dispositivo debe ser android, ios o web'
      });
      return;
    }

    // Save FCM token
    logger.info('[PUSH NOTIFICATION] Attempting to save FCM token to database', {
      userId,
      device_type,
      device_id
    });
    
    await saveFCMToken(userId, token, device_type, device_id);

    logger.info('[PUSH NOTIFICATION] FCM token registered successfully', {
      userId,
      device_type,
      device_id
    });

    res.status(200).json({
      success: true,
      message: 'Token FCM registrado exitosamente'
    });

  } catch (error) {
    logger.error('[PUSH NOTIFICATION] Error registering FCM token:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

/**
 * Remove FCM token for the authenticated user
 */
export const removeFCMToken = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { token } = req.body;
    const userId = req.user?.userId;

    logger.info('[PUSH NOTIFICATION] FCM token removal request received', {
      userId,
      tokenPreview: token ? `${token.substring(0, 20)}...` : 'null'
    });

    if (!userId) {
      logger.warn('[PUSH NOTIFICATION] FCM token removal failed - User not authenticated');
      res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
      return;
    }

    if (!token) {
      logger.warn('[PUSH NOTIFICATION] FCM token removal failed - Token not provided');
      res.status(400).json({
        success: false,
        message: 'Token es requerido'
      });
      return;
    }

    // Deactivate the token
    logger.info('[PUSH NOTIFICATION] Deactivating FCM token in database', {
      userId
    });
    
    const result = await query(
      'UPDATE fcm_tokens SET is_active = 0 WHERE user_id = ? AND token = ?',
      [userId, token]
    );

    logger.info('[PUSH NOTIFICATION] FCM token deactivated successfully', {
      userId,
      affectedRows: (result as any).affectedRows
    });

    res.status(200).json({
      success: true,
      message: 'Token FCM removido exitosamente'
    });

  } catch (error) {
    logger.error('[PUSH NOTIFICATION] Error removing FCM token:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

/**
 * Get all FCM tokens for the authenticated user
 */
export const getUserFCMTokens = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    logger.info('[PUSH NOTIFICATION] Getting FCM tokens for user', { userId });

    if (!userId) {
      logger.warn('[PUSH NOTIFICATION] Get FCM tokens failed - User not authenticated');
      res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
      return;
    }

    const tokens = await query(
      'SELECT id, device_type, device_id, is_active, created_at FROM fcm_tokens WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    logger.info('[PUSH NOTIFICATION] FCM tokens retrieved successfully', {
      userId,
      tokenCount: (tokens as any[]).length
    });

    res.status(200).json({
      success: true,
      data: tokens,
      message: 'Tokens FCM obtenidos exitosamente'
    });

  } catch (error) {
    logger.error('[PUSH NOTIFICATION] Error getting user FCM tokens:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};