import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';
import { uploadImageMiddleware } from '../middlewares/upload.middleware';

const router = Router();

// Public routes
router.get('/', CategoryController.getAllCategories);
router.get('/:id', CategoryController.getCategoryById);
router.get('/:id/products', CategoryController.getProductsByCategory);

// Protected routes - require admin or assistant role
router.use(authenticate, isAdminOrAssistant);
router.post('/', uploadImageMiddleware('image'), CategoryController.createCategory);
router.put('/:id', uploadImageMiddleware('image'), CategoryController.updateCategory);
router.delete('/:id', CategoryController.deleteCategory);

export default router;
