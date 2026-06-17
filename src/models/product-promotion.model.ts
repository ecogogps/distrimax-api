import pool from '../config/database';
import logger from '../utils/logger';
import { PromotionModel } from './promotion.model';

export interface ProductPromotion {
  id: number;
  product_id: number;
  promotion_id: number;
  created_at: Date;
}

export class ProductPromotionModel {
  /**
   * Assign a product to a promotion
   */
  static async assignProductToPromotion(
    productId: number, 
    promotionId: number, 
    quantity: number = 1
  ): Promise<number> {
    try {
      // Verificar si la tabla tiene la columna quantity
      let hasQuantityColumn = false;
      try {
        const [columns] = await pool.query(
          "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'product_promotions' AND COLUMN_NAME = 'quantity'"
        );
        hasQuantityColumn = (columns as any[]).length > 0;
      } catch (error) {
        logger.warn(`No se pudo verificar la existencia de la columna quantity: ${error instanceof Error ? error.message : 'Error desconocido'}`);
        hasQuantityColumn = false;
      }
      
      // Insertar con o sin la columna quantity
      let result: any;
      if (hasQuantityColumn) {
        [result] = await pool.query(
          'INSERT INTO product_promotions (product_id, promotion_id, quantity) VALUES (?, ?, ?)',
          [productId, promotionId, quantity]
        );
      } else {
        [result] = await pool.query(
          'INSERT INTO product_promotions (product_id, promotion_id) VALUES (?, ?)',
          [productId, promotionId]
        );
      }
      
      return result.insertId;
    } catch (error) {
      logger.error(`Error assigning product to promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Remove a product from a promotion
   */
  static async removeProductFromPromotion(productId: number, promotionId: number): Promise<boolean> {
    try {
      const [result]: any = await pool.query(
        'DELETE FROM product_promotions WHERE product_id = ? AND promotion_id = ?',
        [productId, promotionId]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error(`Error removing product from promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Check if a product is already assigned to a promotion
   */
  static async isProductInPromotion(productId: number, promotionId: number): Promise<boolean> {
    try {
      const [rows]: any = await pool.query(
        'SELECT * FROM product_promotions WHERE product_id = ? AND promotion_id = ?',
        [productId, promotionId]
      );
      
      return (rows as any[]).length > 0;
    } catch (error) {
      logger.error(`Error checking if product is in promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
  
  /**
   * Get all products in a promotion
   */
  static async getProductsByPromotion(promotionId: number): Promise<{
    id: number;
    name: string;
    price: number;
    discounted_price: number;
    image_url?: string;
  }[]> {
    try {
      const [rows] = await pool.query(`
        SELECT p.id, p.name, p.price, p.image_url, 
               pr.discount_percentage, pr.discount_amount
        FROM products p
        JOIN product_promotions pp ON p.id = pp.product_id
        JOIN promotions pr ON pp.promotion_id = pr.id
        WHERE pp.promotion_id = ? AND p.is_active = TRUE AND pr.is_active = TRUE
        AND pr.start_date <= NOW() AND pr.end_date >= NOW()
      `, [promotionId]);
      
      // Calculate discounted price for each product
      return (rows as any[]).map(row => {
        let discountedPrice = row.price;
        
        if (row.discount_percentage) {
          discountedPrice = row.price - (row.price * (row.discount_percentage / 100));
        } else if (row.discount_amount) {
          discountedPrice = row.price - row.discount_amount;
          if (discountedPrice < 0) discountedPrice = 0;
        }
        
        return {
          id: row.id,
          name: row.name,
          price: row.price,
          discounted_price: parseFloat(discountedPrice.toFixed(2)),
          image_url: row.image_url
        };
      });
    } catch (error) {
      logger.error(`Error getting products by promotion: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
  
  /**
   * Get all promotions for a product
   */
  static async getPromotionsByProduct(productId: number): Promise<{
    id: number;
    name: string;
    description?: string;
    discount_percentage?: number;
    discount_amount?: number;
    start_date: Date;
    end_date: Date;
    is_active: boolean;
    is_combo: boolean;
    discounted_price: number;
    total_combo_price?: number;
    original_combo_price?: number;
  }[]> {
    try {
      const [product] = await pool.query('SELECT price FROM products WHERE id = ?', [productId]);
      
      if ((product as any[]).length === 0) {
        return [];
      }
      
      const productPrice = (product as any[])[0].price;
      
      // Consultar si la tabla tiene las columnas necesarias
      let hasComboColumns = false;
      try {
        const [columns] = await pool.query(
          "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'promotions' AND COLUMN_NAME = 'is_combo'"
        );
        hasComboColumns = (columns as any[]).length > 0;
      } catch (error) {
        logger.warn(`No se pudo verificar las columnas de combo: ${error instanceof Error ? error.message : 'Error desconocido'}`);
        hasComboColumns = false;
      }
      
      // Obtener promociones básicas
      const [rows] = await pool.query(`
        SELECT p.id, p.name, p.description, p.discount_percentage, p.discount_amount, 
               p.start_date, p.end_date, p.is_active${hasComboColumns ? ', p.is_combo' : ''}
        FROM promotions p
        JOIN product_promotions pp ON p.id = pp.promotion_id
        WHERE pp.product_id = ? AND p.is_active = TRUE
        AND p.start_date <= NOW() AND p.end_date >= NOW()
      `, [productId]);
      
      // Procesar cada promoción
      const promotions = [];
      
      for (const row of rows as any[]) {
        // Calcular el precio con descuento para este producto
        let discountedPrice = productPrice;
        
        if (row.discount_percentage) {
          discountedPrice = productPrice - (productPrice * (row.discount_percentage / 100));
        } else if (row.discount_amount) {
          discountedPrice = productPrice - row.discount_amount;
          if (discountedPrice < 0) discountedPrice = 0;
        }
        
        // Para cada promoción, obtener todos sus productos para calcular precio total
        const promotion = {
          id: row.id,
          name: row.name,
          description: row.description,
          discount_percentage: row.discount_percentage,
          discount_amount: row.discount_amount,
          start_date: row.start_date,
          end_date: row.end_date,
          is_active: row.is_active,
          is_combo: hasComboColumns ? row.is_combo : true,
          discounted_price: parseFloat(discountedPrice.toFixed(2))
        };
        
        // Si tenemos información de combo, calcular precios totales
        if (hasComboColumns && row.is_combo) {
          // Obtener todos los productos de esta promoción
          const promoWithProducts = await PromotionModel.getByIdWithProducts(row.id);
          
          if (promoWithProducts && promoWithProducts.products && promoWithProducts.products.length > 0) {
            promotion.total_combo_price = promoWithProducts.total_combo_price;
            promotion.original_combo_price = promoWithProducts.original_combo_price;
          }
        }
        
        promotions.push(promotion);
      }
      
      return promotions;
    } catch (error) {
      logger.error(`Error getting promotions by product: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
