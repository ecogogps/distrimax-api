import pool from '../config/database';
import logger from '../utils/logger';
import { Category } from './category.model';

export interface Product {
  id: number;
  category_id: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
  image_url?: string;
  sku: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  category?: Category; // For joined queries
}

export interface ProductWithoutCategory {
  id: number;
  category_id: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
  image_url?: string;
  sku: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export class ProductModel {
  /**
   * Create a new product
   */
  static async create(productData: Partial<Product>): Promise<number> {
    try {
      const [result]: any = await pool.query(
        `INSERT INTO products 
        (category_id, name, description, price, stock, image_url, sku) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          productData.category_id,
          productData.name,
          productData.description || null,
          productData.price,
          productData.stock,
          productData.image_url || null,
          productData.sku
        ]
      );
      
      return result.insertId;
    } catch (error) {
      logger.error(`Error creating product: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get all products with pagination and filters
   */
  static async getAll(
    page = 1, 
    limit = 20, 
    categoryId?: number, 
    search?: string,
    sort = 'name',
    order = 'asc',
    includeInactive = false
  ): Promise<{ products: Product[], total: number }> {
    try {
      let query = `
        SELECT p.*, c.name as category_name, c.description as category_description
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE 1=1
      `;
      
      const params: any[] = [];
      
      // Add filters
      if (!includeInactive) {
        query += ' AND p.is_active = TRUE';
      }
      
      if (categoryId) {
        query += ' AND p.category_id = ?';
        params.push(categoryId);
      }
      
      if (search) {
        query += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ?)';
        const searchTerm = `%${search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
      }
      
      // Get total count for pagination
      const [countResult]: any = await pool.query(
        `SELECT COUNT(*) as total FROM (${query}) as filtered_products`,
        params
      );
      const total = countResult[0].total;
      
      // Add sorting and pagination
      const validSortFields = ['name', 'price', 'stock', 'created_at'];
      const validOrders = ['asc', 'desc'];
      
      const sortField = validSortFields.includes(sort) ? sort : 'name';
      const sortOrder = validOrders.includes(order.toLowerCase()) ? order : 'asc';
      
      query += ` ORDER BY p.${sortField} ${sortOrder} LIMIT ? OFFSET ?`;
      params.push(limit, (page - 1) * limit);
      
      const [rows] = await pool.query(query, params);
      
      // Format the results to include the category as a nested object
      const products = (rows as any[]).map(row => {
        const { category_name, category_description, ...productData } = row;
        return {
          ...productData,
          category: {
            id: row.category_id,
            name: category_name,
            description: category_description
          }
        };
      });
      
      return {
        products,
        total
      };
    } catch (error) {
      logger.error(`Error getting all products: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get products by category
   */
  static async getByCategory(
    categoryId: number,
    page = 1,
    limit = 20,
    sort = 'name',
    order = 'asc'
  ): Promise<{ products: ProductWithoutCategory[], total: number }> {
    try {
      let query = `
        SELECT * FROM products 
        WHERE category_id = ? AND is_active = TRUE
      `;
      
      // Get total count for pagination
      const [countResult]: any = await pool.query(
        `SELECT COUNT(*) as total FROM (${query}) as filtered_products`,
        [categoryId]
      );
      const total = countResult[0].total;
      
      // Add sorting and pagination
      const validSortFields = ['name', 'price', 'stock', 'created_at'];
      const validOrders = ['asc', 'desc'];
      
      const sortField = validSortFields.includes(sort) ? sort : 'name';
      const sortOrder = validOrders.includes(order.toLowerCase()) ? order : 'asc';
      
      query += ` ORDER BY ${sortField} ${sortOrder} LIMIT ? OFFSET ?`;
      
      const [rows] = await pool.query(
        query,
        [categoryId, limit, (page - 1) * limit]
      );
      
      return {
        products: rows as ProductWithoutCategory[],
        total
      };
    } catch (error) {
      logger.error(`Error getting products by category: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get a product by ID with category information
   */
  static async getById(id: number): Promise<Product | null> {
    try {
      const [rows] = await pool.query(
        `SELECT p.*, c.name as category_name, c.description as category_description
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE p.id = ?`,
        [id]
      );
      
      if ((rows as any[]).length === 0) {
        return null;
      }
      
      // Format the result to include the category as a nested object
      const row = (rows as any[])[0];
      const { category_name, category_description, ...productData } = row;
      
      return {
        ...productData,
        category: {
          id: row.category_id,
          name: category_name,
          description: category_description
        }
      };
    } catch (error) {
      logger.error(`Error getting product by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get a product by SKU
   */
  static async getBySku(sku: string): Promise<Product | null> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM products WHERE sku = ?',
        [sku]
      );
      
      const products = rows as Product[];
      return products.length ? products[0] : null;
    } catch (error) {
      logger.error(`Error getting product by SKU: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Update a product
   */
  static async update(id: number, productData: Partial<Product>): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        `UPDATE products 
        SET name = ?, description = ?, price = ?, stock = ?, 
            image_url = ?, category_id = ?, is_active = ?
        WHERE id = ?`,
        [
          productData.name,
          productData.description || null,
          productData.price,
          productData.stock,
          productData.image_url || null,
          productData.category_id,
          productData.is_active !== undefined ? productData.is_active : true,
          id
        ]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error updating product: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Deactivate a product
   */
  static async deactivate(id: number): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        'UPDATE products SET is_active = FALSE WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error deactivating product: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Update product stock
   */
  static async updateStock(id: number, quantity: number): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        'UPDATE products SET stock = stock + ? WHERE id = ?',
        [quantity, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error updating product stock: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get product by external code (for sync)
   */
  static async getByExternalCode(externalCode: string): Promise<Product | null> {
    try {
      const [rows] = await pool.query(
        `SELECT p.*, c.name as category_name, c.description as category_description 
         FROM products p 
         LEFT JOIN categories c ON p.category_id = c.id 
         WHERE p.external_code = ?`,
        [externalCode]
      );
      
      if ((rows as any[]).length === 0) {
        return null;
      }
      
      // Format the result to include the category as a nested object
      const row = (rows as any[])[0];
      const { category_name, category_description, ...productData } = row;
      
      return {
        ...productData,
        category: {
          id: row.category_id,
          name: category_name,
          description: category_description
        }
      };
    } catch (error) {
      logger.error(`Error getting product by external code: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Update product by external code (for sync)
   */
  static async updateByExternalCode(externalCode: string, productData: any): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        `UPDATE products 
        SET name = ?, description = ?, price = ?, stock = ?, 
            category_id = ?, is_active = ?, barcode = ?, cost = ?, 
            tax_rate = ?, unit = ?, notes = ?, updated_at = NOW()
        WHERE external_code = ?`,
        [
          productData.name,
          productData.description,
          productData.price,
          productData.stock,
          productData.category_id,
          productData.is_active,
          productData.barcode,
          productData.cost,
          productData.tax_rate,
          productData.unit,
          productData.notes,
          externalCode
        ]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error updating product by external code: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Create product from sync
   */
  static async createFromSync(productData: any): Promise<number> {
    try {
      const [result]: any = await pool.query(
        `INSERT INTO products 
        (name, description, price, stock, category_id, is_active, external_code, 
         barcode, cost, tax_rate, unit, notes, sync_source, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          productData.name,
          productData.description,
          productData.price,
          productData.stock,
          productData.category_id,
          productData.is_active,
          productData.external_code,
          productData.barcode,
          productData.cost,
          productData.tax_rate,
          productData.unit,
          productData.notes,
          productData.sync_source
        ]
      );
      
      return result.insertId;
    } catch (error) {
      logger.error(`Error creating product from sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
