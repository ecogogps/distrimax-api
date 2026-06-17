import { Request, Response, NextFunction } from 'express';
import { SyncTokenService } from '../services/sync-token.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class SyncTokenController {
  /**
   * Get all sync tokens
   */
  static async getAllTokens(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const tokens = await SyncTokenService.getAllTokens();

      res.status(200).json({
        success: true,
        data: tokens
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new sync token
   */
  static async createToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const { name, expires_in_days } = req.body;

      if (!name || typeof name !== 'string' || name.trim().length === 0) {
        throw new ApiError(400, 'El nombre del token es requerido');
      }

      if (name.trim().length > 100) {
        throw new ApiError(400, 'El nombre del token no puede exceder 100 caracteres');
      }

      let expiresInDays: number | undefined;
      if (expires_in_days !== undefined) {
        expiresInDays = parseInt(expires_in_days);
        if (isNaN(expiresInDays) || expiresInDays < 1 || expiresInDays > 365) {
          throw new ApiError(400, 'Los días de expiración deben estar entre 1 y 365');
        }
      }

      logger.debug(`User info in token creation: ${JSON.stringify(req.user)}`);
      
      const token = await SyncTokenService.createToken({
        name: name.trim(),
        createdBy: req.user.userId,
        expiresInDays
      });

      res.status(201).json({
        success: true,
        message: 'Token de sincronización creado correctamente',
        data: token
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get token by ID
   */
  static async getTokenById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const tokenId = parseInt(req.params.id);

      if (isNaN(tokenId)) {
        throw new ApiError(400, 'ID de token inválido');
      }

      const token = await SyncTokenService.getTokenById(tokenId);

      if (!token) {
        throw new ApiError(404, 'Token no encontrado');
      }

      res.status(200).json({
        success: true,
        data: token
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update token status (activate/deactivate)
   */
  static async updateTokenStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const tokenId = parseInt(req.params.id);
      const { is_active } = req.body;

      if (isNaN(tokenId)) {
        throw new ApiError(400, 'ID de token inválido');
      }

      if (typeof is_active !== 'boolean') {
        throw new ApiError(400, 'El estado del token debe ser verdadero o falso');
      }

      const success = await SyncTokenService.updateTokenStatus(tokenId, is_active);

      if (!success) {
        throw new ApiError(404, 'Token no encontrado');
      }

      res.status(200).json({
        success: true,
        message: `Token ${is_active ? 'activado' : 'desactivado'} correctamente`
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete sync token
   */
  static async deleteToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const tokenId = parseInt(req.params.id);

      if (isNaN(tokenId)) {
        throw new ApiError(400, 'ID de token inválido');
      }

      const success = await SyncTokenService.deleteToken(tokenId);

      if (!success) {
        throw new ApiError(404, 'Token no encontrado');
      }

      res.status(200).json({
        success: true,
        message: 'Token eliminado correctamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get token statistics
   */
  static async getTokenStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const tokenId = parseInt(req.params.id);

      if (isNaN(tokenId)) {
        throw new ApiError(400, 'ID de token inválido');
      }

      const stats = await SyncTokenService.getTokenStats(tokenId);

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Validate token (for sync app authentication)
   */
  static async validateToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = req.body;

      if (!token || typeof token !== 'string') {
        throw new ApiError(400, 'Token es requerido');
      }

      const isValid = await SyncTokenService.validateToken(token);

      if (!isValid) {
        throw new ApiError(401, 'Token inválido o expirado');
      }

      res.status(200).json({
        success: true,
        message: 'Token válido',
        data: { valid: true }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get sync statistics overview
   */
  static async getSyncOverview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }

      const overview = await SyncTokenService.getSyncOverview();

      res.status(200).json({
        success: true,
        data: overview
      });
    } catch (error) {
      next(error);
    }
  }
}