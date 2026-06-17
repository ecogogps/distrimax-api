import pool from '../config/database';
import logger from '../utils/logger';

export interface Address {
  id: number;
  user_id: number;
  address: string;
  location: string;
  reference?: string;
  is_default: boolean;
  created_at: Date;
  updated_at: Date;
}

export class AddressModel {
  /**
   * Create a new address for a user
   */
  static async create(addressData: Omit<Address, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    try {
      // If a new address is set as default, unset any existing default for this user
      if (addressData.is_default) {
        await pool.query(
          'UPDATE addresses SET is_default = FALSE WHERE user_id = ?',
          [addressData.user_id]
        );
      }
      
      const [result]: any = await pool.query(
        `INSERT INTO addresses 
        (user_id, address, location, reference, is_default) 
        VALUES (?, ?, ?, ?, ?)`,
        [
          addressData.user_id,
          addressData.address,
          addressData.location,
          addressData.reference || null,
          addressData.is_default
        ]
      );
      
      return result.insertId;
    } catch (error) {
      logger.error(`Error creating address: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get all addresses for a user
   */
  static async getAllByUserId(userId: number): Promise<Address[]> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
        [userId]
      );
      
      return rows as Address[];
    } catch (error) {
      logger.error(`Error getting addresses: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get an address by ID
   */
  static async getById(id: number): Promise<Address | null> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM addresses WHERE id = ?',
        [id]
      );
      
      const addresses = rows as Address[];
      return addresses.length ? addresses[0] : null;
    } catch (error) {
      logger.error(`Error getting address by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Update an address
   */
  static async update(id: number, addressData: Partial<Address>): Promise<boolean> {
    try {
      // If updating to be default, first unset any existing default address for this user
      if (addressData.is_default) {
        const address = await this.getById(id);
        if (address) {
          await pool.query(
            'UPDATE addresses SET is_default = FALSE WHERE user_id = ?',
            [address.user_id]
          );
        }
      }
      
      // Prepare dynamic fields for update
      const fields: string[] = [];
      const values: any[] = [];
      
      if (addressData.address !== undefined) {
        fields.push('address = ?');
        values.push(addressData.address);
      }
      
      if (addressData.location !== undefined) {
        fields.push('location = ?');
        values.push(addressData.location);
      }
      
      if (addressData.reference !== undefined) {
        fields.push('reference = ?');
        values.push(addressData.reference || null);
      }
      
      if (addressData.is_default !== undefined) {
        fields.push('is_default = ?');
        values.push(addressData.is_default);
      }
      
      // Add ID to values array
      values.push(id);
      
      // Execute update if there are fields to update
      if (fields.length === 0) {
        return false;
      }
      
      const [result]: any = await pool.query(
        `UPDATE addresses SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error updating address: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Delete an address
   */
  static async delete(id: number): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        'DELETE FROM addresses WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error deleting address: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Set an address as the default for a user
   */
  static async setDefault(id: number): Promise<boolean> {
    try {
      // Get the address to know the user_id
      const address = await this.getById(id);
      
      if (!address) {
        return false;
      }
      
      // Remove default flag from all user addresses
      await pool.query(
        'UPDATE addresses SET is_default = FALSE WHERE user_id = ?',
        [address.user_id]
      );
      
      // Set the specified address as default
      const [result]: any = await pool.query(
        'UPDATE addresses SET is_default = TRUE WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error setting default address: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Check if address belongs to user
   */
  static async belongsToUser(addressId: number, userId: number): Promise<boolean> {
    try {
      const [rows] = await pool.query(
        'SELECT 1 FROM addresses WHERE id = ? AND user_id = ?',
        [addressId, userId]
      );
      
      return (rows as any[]).length > 0;
    } catch (error) {
      logger.error(`Error checking address ownership: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
