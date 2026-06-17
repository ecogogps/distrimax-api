import { ProductModel, Product } from '../models/product.model';
import { CategoryModel } from '../models/category.model';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class ProductService {
  /**
   * Get all products with filtering and pagination
   */
  static async getAllProducts(options: {
    page?: number;
    limit?: number;
    category_id?: number;
    search?: string;
    sort?: string;
    order?: string;
  }): Promise<{ products: Product[]; total: number }> {
    try {
      const { page = 1, limit = 20, category_id, search, sort = 'name', order = 'asc' } = options;

      return await ProductModel.getAll(
        page,
        limit,
        category_id,
        search,
        sort,
        order
      );
    } catch (error) {
      logger.error(`Error getting all products: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener productos');
    }
  }

  /**
   * Get products by category
   */
  static async getProductsByCategory(categoryId: number, options: {
    page?: number;
    limit?: number;
    sort?: string;
    order?: string;
  }): Promise<{ products: any[]; category: any; total: number }> {
    try {
      // Check if category exists
      const category = await CategoryModel.getById(categoryId);
      
      if (!category) {
        throw new ApiError(404, 'Categoría no encontrada');
      }
      
      const { page = 1, limit = 20, sort = 'name', order = 'asc' } = options;
      
      const result = await ProductModel.getByCategory(
        categoryId,
        page,
        limit,
        sort,
        order
      );
      
      return {
        products: result.products,
        category: {
          id: category.id,
          name: category.name,
          description: category.description
        },
        total: result.total
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting products by category: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener productos por categoría');
    }
  }

  /**
   * Get product by ID
   */
  static async getProductById(id: number): Promise<Product> {
    try {
      const product = await ProductModel.getById(id);
      
      if (!product) {
        throw new ApiError(404, 'Producto no encontrado');
      }
      
      return product;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting product: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener producto');
    }
  }

  /**
   * Create a new product
   */
  static async createProduct(productData: {
    name: string;
    description?: string;
    price: number;
    stock: number;
    image_url?: string;
    sku: string;
    category_id: number;
    is_active?: boolean;
  }): Promise<Product> {
    try {
      // Check if product with same SKU already exists
      const existingProduct = await ProductModel.getBySku(productData.sku);
      
      if (existingProduct) {
        throw new ApiError(400, 'El SKU ya existe');
      }
      
      // Check if category exists
      const category = await CategoryModel.getById(productData.category_id);
      
      if (!category) {
        throw new ApiError(400, 'La categoría seleccionada no existe');
      }
      
      // Create the product
      const productId = await ProductModel.create(productData);
      
      // Get the created product
      const newProduct = await ProductModel.getById(productId);
      
      if (!newProduct) {
        throw new ApiError(500, 'Error al crear producto');
      }
      
      return newProduct;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error creating product: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al crear producto');
    }
  }

  /**
   * Update a product
   */
  static async updateProduct(id: number, productData: {
    name: string;
    description?: string;
    price: number;
    stock: number;
    image_url?: string;
    category_id: number;
    is_active?: boolean;
  }): Promise<Product> {
    try {
      // Check if product exists
      const product = await ProductModel.getById(id);
      
      if (!product) {
        throw new ApiError(404, 'Producto no encontrado');
      }
      
      // Check if category exists
      const category = await CategoryModel.getById(productData.category_id);
      
      if (!category) {
        throw new ApiError(400, 'La categoría seleccionada no existe');
      }
      
      // Update the product
      const success = await ProductModel.update(id, productData);
      
      if (!success) {
        throw new ApiError(500, 'Error al actualizar producto');
      }
      
      // Get the updated product
      const updatedProduct = await ProductModel.getById(id);
      
      if (!updatedProduct) {
        throw new ApiError(500, 'Error al obtener el producto actualizado');
      }
      
      return updatedProduct;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating product: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar producto');
    }
  }

  /**
   * Deactivate a product
   */
  static async deactivateProduct(id: number): Promise<void> {
    try {
      // Check if product exists
      const product = await ProductModel.getById(id);
      
      if (!product) {
        throw new ApiError(404, 'Producto no encontrado');
      }
      
      // Deactivate the product
      const success = await ProductModel.deactivate(id);
      
      if (!success) {
        throw new ApiError(500, 'Error al desactivar producto');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error deactivating product: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al desactivar producto');
    }
  }

  /**
   * Update product stock
   */
  static async updateProductStock(id: number, quantity: number): Promise<void> {
    try {
      // Check if product exists
      const product = await ProductModel.getById(id);
      
      if (!product) {
        throw new ApiError(404, 'Producto no encontrado');
      }
      
      // Update the stock
      const success = await ProductModel.updateStock(id, quantity);
      
      if (!success) {
        throw new ApiError(500, 'Error al actualizar stock del producto');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating product stock: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar stock del producto');
    }
  }

  /**
   * Get product by external code (for sync app)
   */
  static async getProductByExternalCode(externalCode: string): Promise<Product | null> {
    try {
      const product = await ProductModel.getByExternalCode(externalCode);
      return product;
    } catch (error) {
      logger.error(`Error getting product by external code: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener producto por código externo');
    }
  }

  /**
   * Update product by external code (for sync app)
   */
  static async updateProductByExternalCode(externalCode: string, productData: any): Promise<Product> {
    try {
      // Get existing product
      const existingProduct = await ProductModel.getByExternalCode(externalCode);
      
      if (!existingProduct) {
        throw new ApiError(404, 'Producto no encontrado');
      }

      // Prepare update data
      const updateData = {
        name: productData.name || existingProduct.name,
        description: productData.description || existingProduct.description,
        price: productData.price !== undefined ? parseFloat(productData.price) : existingProduct.price,
        stock: productData.stock !== undefined ? parseInt(productData.stock) : existingProduct.stock,
        category_id: productData.category_id || existingProduct.category_id,
        is_active: productData.is_active !== undefined ? productData.is_active : existingProduct.is_active,
        external_code: externalCode,
        barcode: productData.barcode || existingProduct.barcode,
        cost: productData.cost !== undefined ? parseFloat(productData.cost) : existingProduct.cost,
        tax_rate: productData.tax_rate !== undefined ? parseFloat(productData.tax_rate) : existingProduct.tax_rate,
        unit: productData.unit || existingProduct.unit,
        notes: productData.notes || existingProduct.notes
      };

      // Update the product
      const success = await ProductModel.updateByExternalCode(externalCode, updateData);
      
      if (!success) {
        throw new ApiError(500, 'Error al actualizar producto');
      }

      // Get updated product
      const updatedProduct = await ProductModel.getByExternalCode(externalCode);
      
      if (!updatedProduct) {
        throw new ApiError(500, 'Error al obtener producto actualizado');
      }

      return updatedProduct;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating product by external code: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar producto por código externo');
    }
  }

  /**
   * Create product from sync app
   */
  static async createProductFromSync(productData: any): Promise<Product> {
    try {
      // Validate required fields
      if (!productData.name) {
        throw new ApiError(400, 'Nombre del producto es requerido');
      }

      if (!productData.external_code) {
        throw new ApiError(400, 'Código externo es requerido');
      }

      // Check if product already exists
      const existingProduct = await ProductModel.getByExternalCode(productData.external_code);
      if (existingProduct) {
        throw new ApiError(400, 'Producto con ese código externo ya existe');
      }

      // Prepare creation data
      const createData = {
        name: productData.name,
        description: productData.description || '',
        price: productData.price ? parseFloat(productData.price) : 0,
        stock: productData.stock ? parseInt(productData.stock) : 0,
        category_id: productData.category_id || 1, // Default category
        is_active: productData.is_active !== false,
        external_code: productData.external_code,
        barcode: productData.barcode || null,
        cost: productData.cost ? parseFloat(productData.cost) : null,
        tax_rate: productData.tax_rate ? parseFloat(productData.tax_rate) : 12.0,
        unit: productData.unit || 'UNIDAD',
        notes: productData.notes || null,
        sync_source: 'accounting'
      };

      // Create the product
      const productId = await ProductModel.createFromSync(createData);
      
      // Get the created product
      const newProduct = await ProductModel.getById(productId);
      
      if (!newProduct) {
        throw new ApiError(500, 'Error al crear producto desde sincronización');
      }

      return newProduct;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error creating product from sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al crear producto desde sincronización');
    }
  }

  /**
   * Bulk sync products (for sync app)
   */
  static async bulkSyncProducts(products: any[]): Promise<{
    total: number;
    created: number;
    updated: number;
    errors: number;
    details: Array<{
      external_code: string;
      action: string;
      success: boolean;
      error?: string;
    }>;
  }> {
    try {
      const results = {
        total: products.length,
        created: 0,
        updated: 0,
        errors: 0,
        details: [] as Array<{
          external_code: string;
          action: string;
          success: boolean;
          error?: string;
        }>
      };

      for (const productData of products) {
        try {
          if (!productData.external_code) {
            results.errors++;
            results.details.push({
              external_code: 'N/A',
              action: 'error',
              success: false,
              error: 'Código externo faltante'
            });
            continue;
          }

          // Check if product exists
          const existingProduct = await ProductModel.getByExternalCode(productData.external_code);

          if (existingProduct) {
            // Update existing product
            await this.updateProductByExternalCode(productData.external_code, productData);
            results.updated++;
            results.details.push({
              external_code: productData.external_code,
              action: 'updated',
              success: true
            });
          } else {
            // Create new product
            await this.createProductFromSync(productData);
            results.created++;
            results.details.push({
              external_code: productData.external_code,
              action: 'created',
              success: true
            });
          }
        } catch (error) {
          results.errors++;
          results.details.push({
            external_code: productData.external_code || 'N/A',
            action: 'error',
            success: false,
            error: error instanceof Error ? error.message : 'Error desconocido'
          });
          logger.warning(`Error syncing product ${productData.external_code}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      logger.info(`Bulk sync completed: ${results.created} created, ${results.updated} updated, ${results.errors} errors`);
      return results;
    } catch (error) {
      logger.error(`Error in bulk sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error en sincronización masiva');
    }
  }
}
