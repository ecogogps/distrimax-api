import pool from '../config/database';
import logger from '../utils/logger';

export interface Category {
  id: number;
  name: string;
  description?: string;
  image_url?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export class CategoryModel {
  /**
   * Create a new category
   */
  static async create(categoryData: Partial<Category>): Promise<number> {
    try {
      const [result]: any = await pool.query(
        `INSERT INTO categories 
        (name, description, image_url) 
        VALUES (?, ?, ?)`,
        [
          categoryData.name,
          categoryData.description || null,
          categoryData.image_url || null
        ]
      );
      
      return result.insertId;
    } catch (error) {
      logger.error(`Error creating category: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get all categories with pagination
   */
  static async getAll(page = 1, limit = 20, includeInactive = false): Promise<{ categories: Category[], total: number }> {
    try {
      let query = 'SELECT * FROM categories';
      
      // Add active filter if needed
      if (!includeInactive) {
        query += ' WHERE is_active = TRUE';
      }
      
      // Get total count for pagination
      const [countResult]: any = await pool.query(
        `SELECT COUNT(*) as total FROM (${query}) as filtered_categories`
      );
      const total = countResult[0].total;
      
      // Add sorting and pagination
      query += ' ORDER BY name ASC LIMIT ? OFFSET ?';
      
      const [rows] = await pool.query(
        query,
        [limit, (page - 1) * limit]
      );
      
      return {
        categories: rows as Category[],
        total
      };
    } catch (error) {
      logger.error(`Error getting all categories: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get a category by ID
   */
  static async getById(id: number): Promise<Category | null> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM categories WHERE id = ?',
        [id]
      );
      
      const categories = rows as Category[];
      return categories.length ? categories[0] : null;
    } catch (error) {
      logger.error(`Error getting category by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get a category by name
   */
  static async getByName(name: string): Promise<Category | null> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM categories WHERE name = ?',
        [name]
      );
      
      const categories = rows as Category[];
      return categories.length ? categories[0] : null;
    } catch (error) {
      logger.error(`Error getting category by name: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Update a category
   */
  static async update(id: number, categoryData: Partial<Category>): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        `UPDATE categories 
        SET name = ?, description = ?, image_url = ? 
        WHERE id = ?`,
        [
          categoryData.name,
          categoryData.description || null,
          categoryData.image_url || null,
          id
        ]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error updating category: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Deactivate a category
   */
  static async deactivate(id: number): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        'UPDATE categories SET is_active = FALSE WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error deactivating category: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Check if a category has products
   */
  static async hasProducts(id: number): Promise<boolean> {
    try {
      const [rows]: any = await pool.query(
        'SELECT COUNT(*) as count FROM products WHERE category_id = ?',
        [id]
      );
      
      return rows[0].count > 0;
    } catch (error) {
      logger.error(`Error checking if category has products: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
