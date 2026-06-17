import db from '../config/database';
import logger from '../utils/logger';

export interface SyncToken {
  id: number;
  name: string;
  token: string;
  is_active: boolean;
  created_by: number;
  last_used_at: Date | null;
  expires_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export class SyncTokenModel {
  /**
   * Create a new sync token
   */
  static async create(data: {
    name: string;
    token: string;
    created_by: number;
    expires_at?: Date;
  }): Promise<number> {
    try {
      const query = `
        INSERT INTO sync_tokens (name, token, created_by, expires_at, is_active, created_at, updated_at)
        VALUES (?, ?, ?, ?, true, NOW(), NOW())
      `;

      const params = [
        data.name,
        data.token,
        data.created_by,
        data.expires_at ?? null
      ];
      
      logger.debug(`SyncTokenModel.create params: ${JSON.stringify(params.map((p, i) => 
        i === 1 ? p.substring(0, 10) + '...' : p
      ))}`);
      
      const result = await db.execute(query, params);
      
      logger.debug(`MySQL result structure: ${JSON.stringify(Object.keys(result))}`);
      logger.debug(`Result[0] structure: ${JSON.stringify(result[0])}`);
      
      // MySQL2 returns [rows, fields] for execute
      const [queryResult] = result as any;
      const insertId = queryResult?.insertId;
      
      logger.debug(`Token created with ID: ${insertId}`);
      
      return insertId;
    } catch (error) {
      logger.error(`Error creating sync token: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get all sync tokens
   */
  static async getAll(): Promise<SyncToken[]> {
    try {
      const query = `
        SELECT st.*, CONCAT(u.first_name, ' ', u.last_name) as created_by_name
        FROM sync_tokens st
        LEFT JOIN users u ON st.created_by = u.id
        ORDER BY st.created_at DESC
      `;

      const [rows] = await db.execute(query);
      return rows as SyncToken[];
    } catch (error) {
      logger.error(`Error getting sync tokens: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get sync token by ID
   */
  static async getById(id: number): Promise<SyncToken | null> {
    try {
      const query = `
        SELECT st.*, CONCAT(u.first_name, ' ', u.last_name) as created_by_name
        FROM sync_tokens st
        LEFT JOIN users u ON st.created_by = u.id
        WHERE st.id = ?
      `;

      const [rows] = await db.execute(query, [id]);
      const result = rows as SyncToken[];

      return result.length > 0 ? result[0] : null;
    } catch (error) {
      logger.error(`Error getting sync token by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get sync token by token string
   */
  static async getByToken(token: string): Promise<SyncToken | null> {
    try {
      const query = `
        SELECT st.*, CONCAT(u.first_name, ' ', u.last_name) as created_by_name
        FROM sync_tokens st
        LEFT JOIN users u ON st.created_by = u.id
        WHERE st.token = ? AND st.is_active = true
      `;

      const [rows] = await db.execute(query, [token]);
      const result = rows as SyncToken[];

      return result.length > 0 ? result[0] : null;
    } catch (error) {
      logger.error(`Error getting sync token by token: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Update token status
   */
  static async updateStatus(id: number, isActive: boolean): Promise<boolean> {
    try {
      const query = `
        UPDATE sync_tokens 
        SET is_active = ?, updated_at = NOW()
        WHERE id = ?
      `;

      const result = await db.execute(query, [isActive, id]);
      return (result as any).affectedRows > 0;
    } catch (error) {
      logger.error(`Error updating sync token status: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Update last used timestamp
   */
  static async updateLastUsed(id: number): Promise<boolean> {
    try {
      const query = `
        UPDATE sync_tokens 
        SET last_used_at = NOW(), updated_at = NOW()
        WHERE id = ?
      `;

      const result = await db.execute(query, [id]);
      return (result as any).affectedRows > 0;
    } catch (error) {
      logger.error(`Error updating sync token last used: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Delete sync token
   */
  static async delete(id: number): Promise<boolean> {
    try {
      const query = 'DELETE FROM sync_tokens WHERE id = ?';
      const result = await db.execute(query, [id]);
      return (result as any).affectedRows > 0;
    } catch (error) {
      logger.error(`Error deleting sync token: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Check if token is valid and not expired
   */
  static async isValidToken(token: string): Promise<boolean> {
    try {
      const syncToken = await this.getByToken(token);
      
      if (!syncToken || !syncToken.is_active) {
        return false;
      }

      // Check if token is expired
      if (syncToken.expires_at && new Date(syncToken.expires_at) < new Date()) {
        return false;
      }

      // Update last used timestamp
      await this.updateLastUsed(syncToken.id);

      return true;
    } catch (error) {
      logger.error(`Error validating sync token: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }

  /**
   * Get sync statistics for a token
   */
  static async getTokenStats(tokenId: number): Promise<{
    total_syncs: number;
    last_sync: Date | null;
    products_synced: number;
  }> {
    try {
      // This would require a sync_logs table to track usage
      // For now, return basic stats
      const token = await this.getById(tokenId);
      
      return {
        total_syncs: 0, // Would come from sync_logs table
        last_sync: token?.last_used_at || null,
        products_synced: 0 // Would come from sync_logs table
      };
    } catch (error) {
      logger.error(`Error getting token stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}