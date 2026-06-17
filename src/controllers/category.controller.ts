import { Request, Response, NextFunction } from 'express';
import { CategoryService } from '../services/category.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class CategoryController {
  /**
   * Get all categories
   */
  static async getAllCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      
      const result = await CategoryService.getAllCategories(page, limit);
      
      res.status(200).json({
        success: true,
        data: {
          categories: result.categories,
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
   * Get category by ID
   */
  static async getCategoryById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categoryId = parseInt(req.params.id);
      
      if (isNaN(categoryId)) {
        throw new ApiError(400, 'ID de categoría inválido');
      }
      
      const category = await CategoryService.getCategoryById(categoryId);
      
      res.status(200).json({
        success: true,
        data: category
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get products by category
   */
  static async getProductsByCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categoryId = parseInt(req.params.id);
      
      if (isNaN(categoryId)) {
        throw new ApiError(400, 'ID de categoría inválido');
      }
      
      // Note: This method will be fully implemented in the Products session (3B)
      // For now, we'll just validate the category exists
      await CategoryService.getCategoryById(categoryId);
      
      // This will be replaced with actual product service call in 3B
      res.status(200).json({
        success: true,
        data: {
          category: { id: categoryId },
          products: [],
          pagination: {
            total: 0,
            page: 1,
            limit: 20,
            pages: 0
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new category
   */
  static async createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, description, image_url } = req.body;
      
      if (!name) {
        throw new ApiError(400, 'El nombre de la categoría es requerido');
      }
      
      const newCategory = await CategoryService.createCategory({
        name,
        description,
        image_url
      });
      
      res.status(201).json({
        success: true,
        data: newCategory
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a category
   */
  static async updateCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categoryId = parseInt(req.params.id);
      const { name, description, image_url } = req.body;
      
      if (isNaN(categoryId)) {
        throw new ApiError(400, 'ID de categoría inválido');
      }
      
      if (!name) {
        throw new ApiError(400, 'El nombre de la categoría es requerido');
      }
      
      const updatedCategory = await CategoryService.updateCategory(categoryId, {
        name,
        description,
        image_url
      });
      
      res.status(200).json({
        success: true,
        data: updatedCategory
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete (deactivate) a category
   */
  static async deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categoryId = parseInt(req.params.id);
      
      if (isNaN(categoryId)) {
        throw new ApiError(400, 'ID de categoría inválido');
      }
      
      await CategoryService.deactivateCategory(categoryId);
      
      res.status(200).json({
        success: true,
        message: 'Categoría desactivada correctamente'
      });
    } catch (error) {
      next(error);
    }
  }
}
