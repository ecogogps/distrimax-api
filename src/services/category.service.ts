import { CategoryModel, Category } from '../models/category.model';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class CategoryService {
  /**
   * Get all categories with pagination
   */
  static async getAllCategories(page = 1, limit = 20): Promise<{ categories: Category[], total: number }> {
    try {
      return await CategoryModel.getAll(page, limit);
    } catch (error) {
      logger.error(`Error getting all categories: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener categorías');
    }
  }

  /**
   * Get category by ID
   */
  static async getCategoryById(id: number): Promise<Category> {
    try {
      const category = await CategoryModel.getById(id);
      
      if (!category) {
        throw new ApiError(404, 'Categoría no encontrada');
      }
      
      return category;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting category: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener categoría');
    }
  }

  /**
   * Create a new category
   */
  static async createCategory(categoryData: { name: string; description?: string; image_url?: string }): Promise<Category> {
    try {
      // Check if category with same name already exists
      const existingCategory = await CategoryModel.getByName(categoryData.name);
      
      if (existingCategory) {
        throw new ApiError(400, 'Ya existe una categoría con ese nombre');
      }
      
      // Create the category
      const categoryId = await CategoryModel.create(categoryData);
      
      // Get the created category
      const newCategory = await CategoryModel.getById(categoryId);
      
      if (!newCategory) {
        throw new ApiError(500, 'Error al crear categoría');
      }
      
      return newCategory;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error creating category: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al crear categoría');
    }
  }

  /**
   * Update a category
   */
  static async updateCategory(
    id: number,
    categoryData: { name: string; description?: string; image_url?: string }
  ): Promise<Category> {
    try {
      // Check if category exists
      const category = await CategoryModel.getById(id);
      
      if (!category) {
        throw new ApiError(404, 'Categoría no encontrada');
      }
      
      // Check if the new name already exists (but skip if it's the same category)
      if (categoryData.name !== category.name) {
        const existingCategory = await CategoryModel.getByName(categoryData.name);
        
        if (existingCategory && existingCategory.id !== id) {
          throw new ApiError(400, 'Ya existe una categoría con ese nombre');
        }
      }
      
      // Update the category
      const success = await CategoryModel.update(id, categoryData);
      
      if (!success) {
        throw new ApiError(500, 'Error al actualizar categoría');
      }
      
      // Get the updated category
      const updatedCategory = await CategoryModel.getById(id);
      
      if (!updatedCategory) {
        throw new ApiError(500, 'Error al obtener la categoría actualizada');
      }
      
      return updatedCategory;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating category: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar categoría');
    }
  }

  /**
   * Deactivate a category
   */
  static async deactivateCategory(id: number): Promise<void> {
    try {
      // Check if category exists
      const category = await CategoryModel.getById(id);
      
      if (!category) {
        throw new ApiError(404, 'Categoría no encontrada');
      }
      
      // Check if category has products
      const hasProducts = await CategoryModel.hasProducts(id);
      
      if (hasProducts) {
        throw new ApiError(400, 'No se puede eliminar la categoría porque tiene productos asociados');
      }
      
      // Deactivate the category
      const success = await CategoryModel.deactivate(id);
      
      if (!success) {
        throw new ApiError(500, 'Error al desactivar categoría');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error deactivating category: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al desactivar categoría');
    }
  }
}
