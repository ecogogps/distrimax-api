import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';
import { uploadImageMiddleware } from '../middlewares/upload.middleware';

const router = Router();

// Public routes
router.get('/', ProductController.getAllProducts);
router.get('/:id', ProductController.getProductById);

// Protected routes - require admin or assistant role
router.use(authenticate, isAdminOrAssistant);

// Sync-specific routes (LEGACY - Flutter sync_app - OBSOLETO)
// NOTA: Estas rutas se mantienen temporalmente para compatibilidad
// TODO: Remover cuando se confirme que no hay instancias Flutter activas
router.get('/external/:code', ProductController.getProductByExternalCode);
router.put('/external/:code', ProductController.updateProductByExternalCode);
router.post('/bulk-sync', ProductController.bulkSyncProducts); // Usado internamente por nuevo sistema Go

// Regular admin routes
router.post('/', uploadImageMiddleware('image'), ProductController.createProduct);
router.put('/:id', uploadImageMiddleware('image'), ProductController.updateProduct);
router.delete('/:id', ProductController.deleteProduct);
router.patch('/:id/stock', ProductController.updateStock);

export default router;
