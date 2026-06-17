import { Router } from 'express';
import { SyncTaskController } from '../controllers/sync-task.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';

const router = Router();

// Endpoints para el programa Go (autenticación por token)
router.get('/test-token', SyncTaskController.validateSyncToken, (req, res) => {
  res.json({ message: 'Token válido', timestamp: new Date().toISOString() });
});
router.get('/tasks', SyncTaskController.validateSyncToken, SyncTaskController.getPendingTasks);
router.post('/execute', SyncTaskController.validateSyncToken, SyncTaskController.executeSync);
router.post('/results', SyncTaskController.validateSyncToken, SyncTaskController.receiveSyncResults);
router.post('/tasks/:id/result', SyncTaskController.validateSyncToken, SyncTaskController.receiveTaskResult);

// Endpoints para admin panel (autenticación por JWT)
router.use(authenticate, isAdminOrAssistant);
router.get('/tasks/history', SyncTaskController.getTaskHistory);
router.get('/tasks/stats', SyncTaskController.getTaskStats);
router.get('/tasks/:id', SyncTaskController.getTaskById);
router.post('/tasks/:id/retry', SyncTaskController.retryTask);

export default router;