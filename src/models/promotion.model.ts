import pool from '../config/database';
import logger from '../utils/logger';

export interface Promotion {
  id: number;
  name: string;
  description?: string;
  discount_percentage?: number;
  discount_amount?: number;
  start_date: Date;
  end_date: Date;
  is_active: boolean;
  is_combo: boolean;
  banner_image_url?: string;
  original_combo_price?: number;
  total_combo_price?: number;
  created_at: Date;
  updated_at: Date;
}

export interface PromotionWithProducts extends Promotion {
  products?: {
    id: number;
    name: string;
    price: number;
    discounted_price: number;
    image_url?: string;
    quantity_in_combo?: number;
  }[];
}

export class PromotionModel {
  /**
   * Create a new promotion
   */
  static async create(promotionData: Partial<Promotion>): Promise<number> {
    try {
      // Verificar si existen las columnas necesarias en la tabla
      let hasRequiredColumns = false;
      try {
        // Intentar consultar información sobre las columnas
        const [columns] = await pool.query(
          "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'promotions' AND COLUMN_NAME IN ('banner_image_url', 'is_combo', 'original_combo_price', 'total_combo_price')"
        );
        // Si tenemos al menos alguna de las columnas especiales, asumimos que tenemos todas
        hasRequiredColumns = (columns as any[]).length > 0;
      } catch (error) {
        logger.warn(`No se pudo verificar la existencia de columnas requeridas: ${error instanceof Error ? error.message : 'Error desconocido'}`);
        hasRequiredColumns = false;
      }

      // Construir la consulta según si existen las columnas necesarias
      let query;
      let params;
      
      if (hasRequiredColumns) {
        query = `INSERT INTO promotions 
          (name, description, discount_percentage, discount_amount, start_date, end_date, is_active, is_combo, banner_image_url, original_combo_price, total_combo_price) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        params = [
          promotionData.name,
          promotionData.description || null,
          promotionData.discount_percentage || null,
          promotionData.discount_amount || null,
          promotionData.start_date,
          promotionData.end_date,
          promotionData.is_active !== undefined ? promotionData.is_active : true,
          promotionData.is_combo !== undefined ? promotionData.is_combo : true,
          promotionData.banner_image_url || null,
          promotionData.original_combo_price || null,
          promotionData.total_combo_price || null
        ];
      } else {
        query = `INSERT INTO promotions 
          (name, description, discount_percentage, discount_amount, start_date, end_date, is_active) 
          VALUES (?, ?, ?, ?, ?, ?, ?)`;
        params = [
          promotionData.name,
          promotionData.description || null,
          promotionData.discount_percentage || null,
          promotionData.discount_amount || null,
          promotionData.start_date,
          promotionData.end_date,
          promotionData.is_active !== undefined ? promotionData.is_active : true
        ];
      }
      
      const [result]: any = await pool.query(query, params);
      return result.insertId;
    } catch (error) {
      logger.error(`Error creating promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get all promotions with pagination
   */
  static async getAll(
    page = 1, 
    limit = 20, 
    activeOnly = true, 
    sort = 'start_date',
    order = 'desc',
    format = 'standard'
  ): Promise<{ promotions: Promotion[], total: number } | { combos: any[], total: number }> {
    try {
      let query = 'SELECT * FROM promotions WHERE 1=1';
      
      const params: any[] = [];
      
      // Filter active promotions if requested
      if (activeOnly) {
        query += ' AND is_active = TRUE';
      }
      
      // Get total count for pagination
      const [countResult]: any = await pool.query(
        `SELECT COUNT(*) as total FROM (${query}) as filtered_promotions`,
        params
      );
      const total = countResult[0].total;
      
      // Add sorting and pagination
      const validSortFields = ['name', 'start_date', 'end_date', 'created_at'];
      const validOrders = ['asc', 'desc'];
      
      const sortField = validSortFields.includes(sort) ? sort : 'start_date';
      const sortOrder = validOrders.includes(order.toLowerCase()) ? order : 'desc';
      
      query += ` ORDER BY ${sortField} ${sortOrder} LIMIT ? OFFSET ?`;
      params.push(limit, (page - 1) * limit);
      
      const [rows] = await pool.query(query, params);
      
      // Si el formato es estándar, devolvemos el resultado directamente
      if (format === 'standard') {
        return {
          promotions: rows as Promotion[],
          total
        };
      }
      
      // Si el formato es combo, necesitamos obtener los productos para cada promoción
      if (format === 'combo') {
        const combos = [];
        
        for (const promotion of rows as Promotion[]) {
          const promoWithProducts = await this.getByIdWithProducts(promotion.id);
          
          if (promoWithProducts) {
            const combo = {
              id: promoWithProducts.id,
              name: promoWithProducts.name,
              description: promoWithProducts.description,
              start_date: promoWithProducts.start_date,
              end_date: promoWithProducts.end_date,
              banner_image_url: promoWithProducts.banner_image_url,
              original_combo_price: promoWithProducts.original_combo_price,
              total_combo_price: promoWithProducts.total_combo_price,
              total_saved: parseFloat((
                (promoWithProducts.original_combo_price || 0) - 
                (promoWithProducts.total_combo_price || 0)
              ).toFixed(2)),
              product_count: promoWithProducts.products?.length || 0,
              products: promoWithProducts.products
            };
            
            combos.push(combo);
          }
        }
        
        return {
          combos,
          total
        };
      }
      
      // Por defecto, devolvemos el formato estándar
      return {
        promotions: rows as Promotion[],
        total
      };
    } catch (error) {
      logger.error(`Error getting all promotions: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get a promotion by ID
   */
  static async getById(id: number): Promise<Promotion | null> {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM promotions WHERE id = ?',
        [id]
      );
      
      const promotions = rows as Promotion[];
      if (!promotions.length) return null;
      
      // Si el banner_image_url no está en los resultados, asegurarnos de que sea undefined
      if (promotions[0].banner_image_url === undefined) {
        promotions[0].banner_image_url = undefined;
      }
      
      return promotions[0];
    } catch (error) {
      logger.error(`Error getting promotion by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get a promotion by ID with its associated products
   */
  static async getByIdWithProducts(id: number): Promise<PromotionWithProducts | null> {
    try {
      // First get the promotion
      const promotion = await this.getById(id);
      if (!promotion) {
        return null;
      }
      
      // Get all products associated with this promotion
      const [rows] = await pool.query(`
        SELECT p.id, p.name, p.price, p.image_url, pp.quantity as quantity_in_combo
        FROM products p
        JOIN product_promotions pp ON p.id = pp.product_id
        WHERE pp.promotion_id = ? AND p.is_active = TRUE
      `, [id]);
      
      // Calculate the discounted price for each product
      let originalComboPrice = 0;
      let totalComboPrice = 0;
      
      const products = (rows as any[]).map(row => {
        let discountedPrice = row.price;
        const quantity = row.quantity_in_combo || 1;
        
        if (promotion.discount_percentage) {
          discountedPrice = row.price - (row.price * (promotion.discount_percentage / 100));
        } else if (promotion.discount_amount) {
          // Para descuentos de monto fijo, lo distribuimos proporcionalmente entre los productos
          // según su precio original
          discountedPrice = row.price - promotion.discount_amount;
          if (discountedPrice < 0) discountedPrice = 0;
        }
        
        // Sumar al precio original y con descuento del combo
        originalComboPrice += row.price * quantity;
        totalComboPrice += discountedPrice * quantity;
        
        return {
          id: row.id,
          name: row.name,
          price: row.price,
          discounted_price: parseFloat(discountedPrice.toFixed(2)),
          image_url: row.image_url,
          quantity_in_combo: quantity
        };
      });
      
      // Actualizar el resultado con los precios del combo calculados
      let result: PromotionWithProducts = {
        ...promotion,
        products,
        original_combo_price: parseFloat(originalComboPrice.toFixed(2)),
        total_combo_price: parseFloat(totalComboPrice.toFixed(2))
      };
      
      return result;
    } catch (error) {
      logger.error(`Error getting promotion with products: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Update a promotion
   */
  static async update(id: number, promotionData: Partial<Promotion>): Promise<boolean> {
    try {
      // Verificar si existen las columnas necesarias en la tabla
      let hasRequiredColumns = false;
      try {
        // Intentar consultar información sobre las columnas
        const [columns] = await pool.query(
          "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'promotions' AND COLUMN_NAME IN ('banner_image_url', 'is_combo', 'original_combo_price', 'total_combo_price')"
        );
        // Si tenemos al menos alguna de las columnas especiales, asumimos que tenemos todas
        hasRequiredColumns = (columns as any[]).length > 0;
      } catch (error) {
        logger.warn(`No se pudo verificar la existencia de columnas requeridas: ${error instanceof Error ? error.message : 'Error desconocido'}`);
        hasRequiredColumns = false;
      }

      // Construir la consulta según si existen las columnas necesarias
      let query;
      let params;
      
      if (hasRequiredColumns) {
        query = `UPDATE promotions 
                SET name = ?, description = ?, discount_percentage = ?, discount_amount = ?, 
                    start_date = ?, end_date = ?, is_active = ?, is_combo = ?, 
                    banner_image_url = ?, original_combo_price = ?, total_combo_price = ? 
                WHERE id = ?`;
        params = [
          promotionData.name,
          promotionData.description || null,
          promotionData.discount_percentage || null,
          promotionData.discount_amount || null,
          promotionData.start_date,
          promotionData.end_date,
          promotionData.is_active !== undefined ? promotionData.is_active : true,
          promotionData.is_combo !== undefined ? promotionData.is_combo : true,
          promotionData.banner_image_url || null,
          promotionData.original_combo_price || null,
          promotionData.total_combo_price || null,
          id
        ];
      } else {
        query = `UPDATE promotions 
                SET name = ?, description = ?, discount_percentage = ?, discount_amount = ?, 
                    start_date = ?, end_date = ?, is_active = ? 
                WHERE id = ?`;
        params = [
          promotionData.name,
          promotionData.description || null,
          promotionData.discount_percentage || null,
          promotionData.discount_amount || null,
          promotionData.start_date,
          promotionData.end_date,
          promotionData.is_active !== undefined ? promotionData.is_active : true,
          id
        ];
      }
      
      const [result]: any = await pool.query(query, params);
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error updating promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Delete (deactivate) a promotion
   */
  static async delete(id: number): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        'UPDATE promotions SET is_active = FALSE WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error deleting promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
