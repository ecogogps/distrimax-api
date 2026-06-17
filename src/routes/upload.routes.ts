import express, { Router } from 'express';
import { UploadController } from '../controllers/upload.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';
import { uploadImageMiddleware, uploadMultipleImagesMiddleware } from '../middlewares/upload.middleware';

const router: Router = express.Router();

// Proteger todas las rutas de carga de archivos
router.use(authenticate);

// Ruta para subir una sola imagen
router.post('/image', uploadImageMiddleware('image'), UploadController.uploadImage);

// Ruta para subir múltiples imágenes
router.post('/images', uploadMultipleImagesMiddleware('images', 10), UploadController.uploadMultipleImages);

// Rutas que requieren permisos de administrador o asistente
router.use(isAdminOrAssistant);

// Eliminar una imagen
router.delete('/:filename', UploadController.deleteImage);

// Obtener lista de imágenes
router.get('/', UploadController.getAllImages);

export default router;
