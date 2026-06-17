import { RowDataPacket, ResultSetHeader } from 'mysql2';
import db from '../config/database';
import { generateSyncToken } from '../utils/token';
import logger from '../utils/logger';

export interface SyncToken extends RowDataPacket {
  id: number;
  name: string;
  token: string;
  is_active: boolean;
  created_by: number;
  created_by_name?: string;
  last_used_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface CreateSyncTokenDto {
  name: string;
  created_by: number;
}

class SyncTokenSimpleService {
  /**
   * Obtiene el token activo actual
   */
  async getActiveToken(userId: number): Promise<SyncToken | null> {
    const query = `
      SELECT 
        st.*
      FROM sync_tokens st
      WHERE st.is_active = 1 AND st.created_by = ?
      ORDER BY st.created_at DESC
      LIMIT 1
    `;
    
    const [rows] = await db.execute<SyncToken[]>(query, [userId]);
    return rows[0] || null;
  }

  /**
   * Crea un nuevo token y desactiva el anterior
   */
  async regenerateToken(data: CreateSyncTokenDto): Promise<{ token: string; id: number }> {
    logger.info(`Regenerating token with data:`, data);
    
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // 1. Desactivar todos los tokens existentes del usuario
      logger.info(`Deactivating tokens for user ${data.created_by}`);
      await connection.execute(
        'UPDATE sync_tokens SET is_active = 0 WHERE created_by = ?',
        [data.created_by]
      );
      
      // 2. Crear nuevo token
      const newToken = generateSyncToken();
      logger.info(`Creating new token with params: name=${data.name}, token=${newToken.substring(0, 8)}..., created_by=${data.created_by}`);
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO sync_tokens (name, token, is_active, created_by) 
         VALUES (?, ?, 1, ?)`,
        [data.name, newToken, data.created_by]
      );
      
      await connection.commit();
      
      logger.info(`New sync token generated for user ${data.created_by}`);
      
      return { 
        token: newToken, 
        id: result.insertId 
      };
      
    } catch (error) {
      await connection.rollback();
      logger.error('Error regenerating sync token:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Valida un token y actualiza last_used_at
   */
  async validateToken(token: string): Promise<SyncToken | null> {
    const query = `
      SELECT 
        st.*
      FROM sync_tokens st
      WHERE st.token = ? AND st.is_active = 1
    `;
    
    const [rows] = await db.execute<SyncToken[]>(query, [token]);
    
    if (rows.length === 0) {
      return null;
    }
    
    const tokenData = rows[0];
    
    // Actualizar last_used_at
    await db.execute(
      'UPDATE sync_tokens SET last_used_at = NOW() WHERE id = ?',
      [tokenData.id]
    );
    
    return tokenData;
  }

  /**
   * Desactiva el token actual
   */
  async deactivateToken(userId: number): Promise<boolean> {
    const [result] = await db.execute<ResultSetHeader>(
      'UPDATE sync_tokens SET is_active = 0 WHERE created_by = ? AND is_active = 1',
      [userId]
    );
    
    return result.affectedRows > 0;
  }

  /**
   * Obtiene estadísticas del token
   */
  async getTokenStats(userId: number): Promise<{
    hasActiveToken: boolean;
    lastUsed: Date | null;
    tokenName: string | null;
  }> {
    const token = await this.getActiveToken(userId);
    
    return {
      hasActiveToken: token !== null,
      lastUsed: token?.last_used_at || null,
      tokenName: token?.name || null
    };
  }
}

export default new SyncTokenSimpleService();