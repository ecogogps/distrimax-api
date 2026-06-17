import pool from '../config/database';
import logger from '../utils/logger';

export interface Role {
  id: number;
  name: string;
  description: string;
}

export class RoleModel {
  /**
   * Get a role by its ID
   */
  static async getById(id: number): Promise<Role | null> {
    try {
      const [rows] = await pool.query(
        'SELECT id, name, description FROM roles WHERE id = ?',
        [id]
      );
      
      const roles = rows as Role[];
      return roles.length ? roles[0] : null;
    } catch (error) {
      logger.error(`Error getting role by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get a role by its name
   */
  static async getByName(name: string): Promise<Role | null> {
    try {
      const [rows] = await pool.query(
        'SELECT id, name, description FROM roles WHERE name = ?',
        [name]
      );
      
      const roles = rows as Role[];
      return roles.length ? roles[0] : null;
    } catch (error) {
      logger.error(`Error getting role by name: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get all roles
   */
  static async getAll(): Promise<Role[]> {
    try {
      const [rows] = await pool.query('SELECT id, name, description FROM roles');
      return rows as Role[];
    } catch (error) {
      logger.error(`Error getting all roles: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
