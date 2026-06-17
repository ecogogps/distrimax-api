import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/product.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class ProductController {
  /**
   * Get all products
   */
  static async getAllProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const category_id = req.query.category_id ? parseInt(req.query.category_id as string) : undefined;
      const search = req.query.search as string;
      const sort = req.query.sort as string || 'name';
      const order = req.query.order as string || 'asc';
      
      const result = await ProductService.getAllProducts({
        page,
        limit,
        category_id,
        search,
        sort,
        order
      });
      
      res.status(200).json({
        success: true,
        data: {
          products: result.products,
          pagination: {
            total: result.total,
            page,
            limit,
            pages: Math.ceil(result.total / limit)
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get product by ID
   */
  static async getProductById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const productId = parseInt(req.params.id);
      
      if (isNaN(productId)) {
        throw new ApiError(400, 'ID de producto inválido');
      }
      
      const product = await ProductService.getProductById(productId);
      
      res.status(200).json({
        success: true,
        data: product
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new product
   */
  static async createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { 
        name, 
        description, 
        price, 
        stock, 
        sku, 
        category_id, 
        is_active 
      } = req.body;
      
      // Extract image_url added by the upload middleware
      const image_url = req.body.image_url;
      
      // Validate required fields
      if (!name || !price || !stock || !sku || !category_id) {
        throw new ApiError(400, 'Nombre, precio, stock, SKU y categoría son requeridos');
      }
      
      // Validate numeric fields
      if (isNaN(parseFloat(price)) || isNaN(parseInt(stock)) || isNaN(parseInt(category_id))) {
        throw new ApiError(400, 'Precio, stock y categoría deben ser valores numéricos');
      }
      
      const newProduct = await ProductService.createProduct({
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        image_url,
        sku,
        category_id: parseInt(category_id),
        is_active: is_active === 'false' ? false : true
      });
      
      res.status(201).json({
        success: true,
        data: newProduct
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a product
   */
  static async updateProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const productId = parseInt(req.params.id);
      
      const { 
        name, 
        description, 
        price, 
        stock, 
        category_id, 
        is_active 
      } = req.body;
      
      // Extract image_url added by the upload middleware or keep existing one
      let image_url = req.body.image_url;
      
      if (isNaN(productId)) {
        throw new ApiError(400, 'ID de producto inválido');
      }
      
      // Validate required fields
      if (!name || !price || !stock || !category_id) {
        throw new ApiError(400, 'Nombre, precio, stock y categoría son requeridos');
      }
      
      // Validate numeric fields
      if (isNaN(parseFloat(price)) || isNaN(parseInt(stock)) || isNaN(parseInt(category_id))) {
        throw new ApiError(400, 'Precio, stock y categoría deben ser valores numéricos');
      }
      
      // If no new image was uploaded, get the existing product to keep its image
      if (!image_url) {
        const existingProduct = await ProductService.getProductById(productId);
        image_url = existingProduct.image_url;
      }
      
      const updatedProduct = await ProductService.updateProduct(productId, {
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        image_url,
        category_id: parseInt(category_id),
        is_active: is_active === 'false' ? false : true
      });
      
      res.status(200).json({
        success: true,
        data: updatedProduct
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete (deactivate) a product
   */
  static async deleteProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const productId = parseInt(req.params.id);
      
      if (isNaN(productId)) {
        throw new ApiError(400, 'ID de producto inválido');
      }
      
      await ProductService.deactivateProduct(productId);
      
      res.status(200).json({
        success: true,
        message: 'Producto desactivado correctamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update product stock
   */
  static async updateStock(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const productId = parseInt(req.params.id);
      const { quantity } = req.body;
      
      if (isNaN(productId)) {
        throw new ApiError(400, 'ID de producto inválido');
      }
      
      if (!quantity || isNaN(parseInt(quantity))) {
        throw new ApiError(400, 'Cantidad inválida');
      }
      
      await ProductService.updateProductStock(productId, parseInt(quantity));
      
      const updatedProduct = await ProductService.getProductById(productId);
      
      res.status(200).json({
        success: true,
        message: 'Stock actualizado correctamente',
        data: {
          id: updatedProduct.id,
          stock: updatedProduct.stock
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get product by external code (for sync app)
   */
  static async getProductByExternalCode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const externalCode = req.params.code;
      
      if (!externalCode) {
        throw new ApiError(400, 'Código externo es requerido');
      }
      
      const product = await ProductService.getProductByExternalCode(externalCode);
      
      if (!product) {
        res.status(404).json({
          success: false,
          message: 'Producto no encontrado'
        });
        return;
      }
      
      res.status(200).json({
        success: true,
        data: product
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update product by external code (for sync app)
   */
  static async updateProductByExternalCode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const externalCode = req.params.code;
      const productData = req.body;
      
      if (!externalCode) {
        throw new ApiError(400, 'Código externo es requerido');
      }
      
      // Verify product exists
      const existingProduct = await ProductService.getProductByExternalCode(externalCode);
      if (!existingProduct) {
        throw new ApiError(404, 'Producto no encontrado');
      }
      
      const updatedProduct = await ProductService.updateProductByExternalCode(externalCode, productData);
      
      res.status(200).json({
        success: true,
        message: 'Producto actualizado correctamente',
        data: updatedProduct
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Bulk sync products (for sync app)
   */
  static async bulkSyncProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { products } = req.body;
      
      if (!products || !Array.isArray(products) || products.length === 0) {
        throw new ApiError(400, 'Se requiere un array de productos válido');
      }
      
      if (products.length > 1000) {
        throw new ApiError(400, 'Máximo 1000 productos por lote');
      }
      
      const result = await ProductService.bulkSyncProducts(products);
      
      res.status(200).json({
        success: true,
        message: 'Sincronización masiva completada',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}
