import pool from '../config/database';
import logger from '../utils/logger';
import { Role, RoleModel } from './role.model';

export interface User {
  id: number;
  role_id: number;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  last_login?: Date;
  recovery_token?: string;
  role?: Role; // Optional role object for join operations
}

export interface UserRegistration {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role_id?: number;
}

export interface UserWithoutPassword {
  id: number;
  role_id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  last_login?: Date;
  role?: Role;
}

export class UserModel {
  /**
   * Creates a new user in the database
   */
  static async create(userData: UserRegistration): Promise<number> {
    try {
      // If role_id is not provided, default to customer role (3)
      const roleId = userData.role_id || 3;
      
      const [result]: any = await pool.query(
        `INSERT INTO users 
        (role_id, email, password, first_name, last_name, phone) 
        VALUES (?, ?, ?, ?, ?, ?)`,
        [roleId, userData.email, userData.password, userData.first_name, userData.last_name, userData.phone || null]
      );
      
      return result.insertId;
    } catch (error) {
      logger.error(`Error creating user: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Gets a user by their ID, optionally including their role
   */
  static async getById(id: number, includeRole = false): Promise<UserWithoutPassword | null> {
    try {
      let query = `
        SELECT id, role_id, email, first_name, last_name, phone, is_active, created_at, updated_at, last_login
        FROM users WHERE id = ?
      `;
      
      const [rows] = await pool.query(query, [id]);
      const users = rows as User[];
      
      if (!users.length) return null;
      
      const user = this.excludePassword(users[0]);
      
      // Include role information if requested
      if (includeRole) {
        user.role = await RoleModel.getById(user.role_id);
      }
      
      return user;
    } catch (error) {
      logger.error(`Error getting user by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Gets a user by their email, includes password for authentication
   */
  static async getByEmail(email: string): Promise<User | null> {
    try {
      const [rows] = await pool.query(
        `SELECT id, role_id, email, password, first_name, last_name, phone, is_active, created_at, updated_at, last_login 
        FROM users WHERE email = ?`,
        [email]
      );
      
      const users = rows as User[];
      if (!users.length) return null;
      
      // Get the role for this user
      const role = await RoleModel.getById(users[0].role_id);
      return { ...users[0], role };
    } catch (error) {
      logger.error(`Error getting user by email: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Updates the last login timestamp for a user
   */
  static async updateLastLogin(id: number): Promise<void> {
    try {
      await pool.query(
        'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
        [id]
      );
    } catch (error) {
      logger.error(`Error updating last login: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Stores a recovery token for password reset
   */
  static async storeRecoveryToken(email: string, token: string): Promise<void> {
    try {
      await pool.query(
        'UPDATE users SET recovery_token = ? WHERE email = ?',
        [token, email]
      );
    } catch (error) {
      logger.error(`Error storing recovery token: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Gets a user by recovery token
   */
  static async getByRecoveryToken(token: string): Promise<UserWithoutPassword | null> {
    try {
      const [rows] = await pool.query(
        `SELECT id, role_id, email, first_name, last_name, phone, is_active, created_at, updated_at, last_login 
        FROM users WHERE recovery_token = ?`,
        [token]
      );
      
      const users = rows as User[];
      return users.length ? this.excludePassword(users[0]) : null;
    } catch (error) {
      logger.error(`Error getting user by recovery token: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Updates a user's password and clears recovery token
   */
  static async updatePassword(id: number, password: string): Promise<void> {
    try {
      await pool.query(
        'UPDATE users SET password = ?, recovery_token = NULL WHERE id = ?',
        [password, id]
      );
    } catch (error) {
      logger.error(`Error updating password: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Excludes password from user object for security
   */
  static excludePassword(user: User): UserWithoutPassword {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
