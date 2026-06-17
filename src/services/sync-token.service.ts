import { SyncTokenModel, SyncToken } from '../models/sync-token.model';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';
import crypto from 'crypto';

export class SyncTokenService {
  /**
   * Generate a secure random token
   */
  private static generateToken(): string {
    // Generate a random token with prefix for identification
    const randomBytes = crypto.randomBytes(32);
    const token = `stk_${randomBytes.toString('hex')}`;
    return token;
  }

  /**
   * Create a new sync token
   */
  static async createToken(data: {
    name: string;
    createdBy: number;
    expiresInDays?: number;
  }): Promise<{
    id: number;
    name: string;
    token: string;
    expires_at: Date | null;
    created_at: Date;
  }> {
    try {
      const token = this.generateToken();
      
      let expiresAt: Date | null = null;
      if (data.expiresInDays && data.expiresInDays > 0) {
        expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + data.expiresInDays);
      }

      logger.debug(`Creating token with data: ${JSON.stringify({ 
        name: data.name, 
        token: token.substring(0, 10) + '...', 
        created_by: data.createdBy, 
        expires_at: expiresAt 
      })}`);
      
      const tokenId = await SyncTokenModel.create({
        name: data.name,
        token,
        created_by: data.createdBy,
        expires_at: expiresAt
      });
      
      logger.debug(`Token ID received: ${tokenId}, type: ${typeof tokenId}`);

      const createdToken = await SyncTokenModel.getById(tokenId);

      if (!createdToken) {
        throw new ApiError(500, 'Error al crear token de sincronización');
      }

      return {
        id: createdToken.id,
        name: createdToken.name,
        token: createdToken.token,
        expires_at: createdToken.expires_at,
        created_at: createdToken.created_at
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error creating sync token: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al crear token de sincronización');
    }
  }

  /**
   * Get all sync tokens (without exposing the actual token)
   */
  static async getAllTokens(): Promise<Array<{
    id: number;
    name: string;
    is_active: boolean;
    created_by: number;
    created_by_name?: string;
    last_used_at: Date | null;
    expires_at: Date | null;
    created_at: Date;
    updated_at: Date;
    is_expired: boolean;
  }>> {
    try {
      const tokens = await SyncTokenModel.getAll();

      return tokens.map(token => ({
        id: token.id,
        name: token.name,
        is_active: token.is_active,
        created_by: token.created_by,
        created_by_name: (token as any).created_by_name,
        last_used_at: token.last_used_at,
        expires_at: token.expires_at,
        created_at: token.created_at,
        updated_at: token.updated_at,
        is_expired: token.expires_at ? new Date(token.expires_at) < new Date() : false
      }));
    } catch (error) {
      logger.error(`Error getting sync tokens: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener tokens de sincronización');
    }
  }

  /**
   * Get sync token by ID (without exposing the actual token)
   */
  static async getTokenById(id: number): Promise<{
    id: number;
    name: string;
    is_active: boolean;
    created_by: number;
    created_by_name?: string;
    last_used_at: Date | null;
    expires_at: Date | null;
    created_at: Date;
    updated_at: Date;
    is_expired: boolean;
  } | null> {
    try {
      const token = await SyncTokenModel.getById(id);

      if (!token) {
        return null;
      }

      return {
        id: token.id,
        name: token.name,
        is_active: token.is_active,
        created_by: token.created_by,
        created_by_name: (token as any).created_by_name,
        last_used_at: token.last_used_at,
        expires_at: token.expires_at,
        created_at: token.created_at,
        updated_at: token.updated_at,
        is_expired: token.expires_at ? new Date(token.expires_at) < new Date() : false
      };
    } catch (error) {
      logger.error(`Error getting sync token by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener token de sincronización');
    }
  }

  /**
   * Update token status
   */
  static async updateTokenStatus(id: number, isActive: boolean): Promise<boolean> {
    try {
      const token = await SyncTokenModel.getById(id);
      
      if (!token) {
        return false;
      }

      return await SyncTokenModel.updateStatus(id, isActive);
    } catch (error) {
      logger.error(`Error updating token status: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar estado del token');
    }
  }

  /**
   * Delete sync token
   */
  static async deleteToken(id: number): Promise<boolean> {
    try {
      const token = await SyncTokenModel.getById(id);
      
      if (!token) {
        return false;
      }

      return await SyncTokenModel.delete(id);
    } catch (error) {
      logger.error(`Error deleting sync token: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al eliminar token de sincronización');
    }
  }

  /**
   * Validate sync token
   */
  static async validateToken(tokenString: string): Promise<boolean> {
    try {
      return await SyncTokenModel.isValidToken(tokenString);
    } catch (error) {
      logger.error(`Error validating sync token: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }

  /**
   * Get token statistics
   */
  static async getTokenStats(tokenId: number): Promise<{
    total_syncs: number;
    last_sync: Date | null;
    products_synced: number;
  }> {
    try {
      const token = await SyncTokenModel.getById(tokenId);
      
      if (!token) {
        throw new ApiError(404, 'Token no encontrado');
      }

      return await SyncTokenModel.getTokenStats(tokenId);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting token stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener estadísticas del token');
    }
  }

  /**
   * Get sync overview statistics
   */
  static async getSyncOverview(): Promise<{
    total_tokens: number;
    active_tokens: number;
    expired_tokens: number;
    total_syncs_today: number;
    total_syncs_this_month: number;
    last_sync: Date | null;
  }> {
    try {
      const tokens = await SyncTokenModel.getAll();
      const now = new Date();
      
      const totalTokens = tokens.length;
      const activeTokens = tokens.filter(t => 
        t.is_active && (!t.expires_at || new Date(t.expires_at) > now)
      ).length;
      const expiredTokens = tokens.filter(t => 
        t.expires_at && new Date(t.expires_at) <= now
      ).length;

      // Get last sync time from tokens
      const lastUsedDates = tokens
        .map(t => t.last_used_at)
        .filter(date => date !== null)
        .map(date => new Date(date!));
      
      const lastSync = lastUsedDates.length > 0 
        ? new Date(Math.max(...lastUsedDates.map(d => d.getTime())))
        : null;

      return {
        total_tokens: totalTokens,
        active_tokens: activeTokens,
        expired_tokens: expiredTokens,
        total_syncs_today: 0, // Would come from sync_logs table
        total_syncs_this_month: 0, // Would come from sync_logs table
        last_sync: lastSync
      };
    } catch (error) {
      logger.error(`Error getting sync overview: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener resumen de sincronización');
    }
  }

  /**
   * Get sync token by token string (for authentication)
   */
  static async getTokenByString(tokenString: string): Promise<SyncToken | null> {
    try {
      return await SyncTokenModel.getByToken(tokenString);
    } catch (error) {
      logger.error(`Error getting token by string: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return null;
    }
  }

  /**
   * Update last used timestamp for a token
   */
  static async updateLastUsed(tokenString: string): Promise<void> {
    try {
      await SyncTokenModel.updateLastUsed(tokenString);
    } catch (error) {
      logger.error(`Error updating last used for token: ${error instanceof Error ? error.message : 'Unknown error'}`);
      // No lanzar error, solo registrar
    }
  }
}