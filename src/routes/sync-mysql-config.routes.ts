// ⚠️ OBSOLETO - Configuraciones MySQL múltiples DESCONTINUADAS  
// El nuevo sistema Go maneja una sola configuración MySQL en archivo local
// Las configuraciones múltiples eran para el sistema Flutter complejo

import { Router } from 'express';
import { SyncMySqlConfigController } from '../controllers/sync-mysql-config.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';

const router = Router();

// Todas las rutas requieren autenticación de admin/assistant
router.use(authenticate, isAdminOrAssistant);

// CRUD de configuraciones MySQL
router.get('/', SyncMySqlConfigController.getAllConfigs);
router.get('/:id', SyncMySqlConfigController.getConfigById);
router.post('/', SyncMySqlConfigController.createConfig);
router.put('/:id', SyncMySqlConfigController.updateConfig);
router.delete('/:id', SyncMySqlConfigController.deleteConfig);

// Probar conexión
router.post('/:id/test', SyncMySqlConfigController.testConnection);

export default router;