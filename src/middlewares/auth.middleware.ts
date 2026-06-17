import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/token';
import { UserModel } from '../models/user.model';
import { ApiError } from './error.middleware';
import logger from '../utils/logger';

// Extend the Express Request interface
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        email: string;
        role: string;
      };
      syncToken?: {
        id: number;
        name: string;
      };
    }
  }
}

/**
 * Middleware to authenticate users using JWT or sync tokens
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    logger.debug('[PUSH NOTIFICATION] Authentication middleware triggered');
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.warn('[PUSH NOTIFICATION] Authentication failed - No Bearer token in header');
      throw new ApiError(401, 'Authentication required');
    }

    // Extract token
    const token = authHeader.split(' ')[1];

    if (!token) {
      logger.warn('[PUSH NOTIFICATION] Authentication failed - Token is empty');
      throw new ApiError(401, 'Authentication required');
    }

    // Check if it's a sync token (starts with 'stk_')
    if (token.startsWith('stk_')) {
      // Handle sync token
      const { SyncTokenService } = await import('../services/sync-token.service');
      const isValid = await SyncTokenService.validateToken(token);
      
      if (!isValid) {
        logger.warn('[SYNC] Sync token authentication failed - Invalid token');
        throw new ApiError(401, 'Invalid token');
      }

      // Get token details for logging/tracking
      const tokenDetails = await SyncTokenService.getTokenByString(token);
      if (tokenDetails) {
        req.syncToken = {
          id: tokenDetails.id,
          name: tokenDetails.name
        };
        logger.debug(`[SYNC] Sync token authenticated successfully - Token: ${tokenDetails.name}`);
      }

      // For sync tokens, create a pseudo-user with sync permissions
      req.user = {
        userId: 0,
        email: 'sync@system',
        role: 'sync'
      };

      next();
      return;
    }

    // Handle JWT token (existing logic)
    const decoded = verifyToken(token);
    req.user = decoded;
    
    logger.debug(`[PUSH NOTIFICATION] User authenticated successfully - User ID: ${decoded.userId}, Role: ${decoded.role}`);

    next();
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
    } else {
      logger.error(`[PUSH NOTIFICATION] Authentication error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      next(new ApiError(401, 'Invalid token'));
    }
  }
};

/**
 * Middleware to check if user has admin role
 */
export const isAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  logger.debug(`[PUSH NOTIFICATION] Admin check - User ID: ${req.user?.userId}, Role: ${req.user?.role}`);
  if (!req.user) {
    next(new ApiError(401, 'Authentication required'));
    return;
  }

  if (req.user.role !== 'admin') {
    next(new ApiError(403, 'Admin permission required'));
    return;
  }

  next();
};

/**
 * Middleware to check if user has admin or assistant role
 */
export const isAdminOrAssistant = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  logger.debug(`[PUSH NOTIFICATION] Admin/Assistant check - User ID: ${req.user?.userId}, Role: ${req.user?.role}`);
  if (!req.user) {
    next(new ApiError(401, 'Authentication required'));
    return;
  }

  if (req.user.role !== 'admin' && req.user.role !== 'assistant' && req.user.role !== 'sync') {
    next(new ApiError(403, 'Admin, assistant or sync permission required'));
    return;
  }

  next();
};

/**
 * Middleware to authenticate sync tokens for MySQL endpoints
 */
export const authenticateSyncToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next(new ApiError(401, 'Authorization header required'));
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Import SyncTokenService here to avoid circular dependency
    const { SyncTokenService } = await import('../services/sync-token.service');
    
    // Validate sync token
    const validToken = await SyncTokenService.validateToken(token);
    if (!validToken) {
      next(new ApiError(401, 'Invalid sync token'));
      return;
    }

    // Add token info to request for logging/tracking
    req.syncToken = {
      id: validToken.id,
      name: validToken.name
    };

    next();
  } catch (error) {
    logger.error('Sync token authentication error:', error);
    next(new ApiError(401, 'Authentication failed'));
  }
};
