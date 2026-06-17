import { Request, Response } from 'express';
import SyncTokenSimpleService, { CreateSyncTokenDto } from '../services/sync-token-simple.service';
import logger from '../utils/logger';

interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
}

export const getActiveToken = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const token = await SyncTokenSimpleService.getActiveToken(userId);
    
    if (!token) {
      return res.json({ 
        hasToken: false, 
        token: null 
      });
    }
    
    // No devolver el token real por seguridad, solo confirmar que existe
    res.json({ 
      hasToken: true, 
      token: {
        id: token.id,
        name: token.name,
        last_used_at: token.last_used_at,
        created_at: token.created_at
      }
    });
  } catch (error) {
    logger.error('Error in getActiveToken:', error);
    res.status(500).json({ error: 'Failed to get active token' });
  }
};

export const regenerateToken = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { name } = req.body;
    
    logger.info(`Regenerating token for user ${userId} with name: ${name}`);
    
    if (!name) {
      return res.status(400).json({ error: 'Token name is required' });
    }
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    const tokenData: CreateSyncTokenDto = {
      name,
      created_by: userId
    };
    
    const result = await SyncTokenSimpleService.regenerateToken(tokenData);
    
    res.json({ 
      message: 'Token regenerated successfully',
      token: result.token, // Solo devolver el token una vez al generarlo
      id: result.id
    });
  } catch (error) {
    logger.error('Error in regenerateToken:', error);
    res.status(500).json({ error: 'Failed to regenerate token' });
  }
};

export const deactivateToken = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const success = await SyncTokenSimpleService.deactivateToken(userId);
    
    if (!success) {
      return res.status(404).json({ error: 'No active token found' });
    }
    
    res.json({ message: 'Token deactivated successfully' });
  } catch (error) {
    logger.error('Error in deactivateToken:', error);
    res.status(500).json({ error: 'Failed to deactivate token' });
  }
};

export const getTokenStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const stats = await SyncTokenSimpleService.getTokenStats(userId);
    
    res.json(stats);
  } catch (error) {
    logger.error('Error in getTokenStats:', error);
    res.status(500).json({ error: 'Failed to get token stats' });
  }
};

// Middleware para validar tokens de sincronización
export const validateSyncToken = async (req: Request, res: Response, next: Function) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }
    
    const token = authHeader.substring(7);
    const tokenData = await SyncTokenSimpleService.validateToken(token);
    
    if (!tokenData) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    
    // Agregar información del token al request
    (req as any).syncToken = tokenData;
    next();
  } catch (error) {
    logger.error('Error in validateSyncToken:', error);
    res.status(500).json({ error: 'Token validation failed' });
  }
};