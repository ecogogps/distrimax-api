import { Router } from 'express';
import { SyncTokenController } from '../controllers/sync-token.controller';
import { authenticate, isAdminOrAssistant } from '../middlewares/auth.middleware';

const router = Router();

// Public route for token validation (used by sync_app)
router.post('/validate', SyncTokenController.validateToken);

// Protected routes - require admin or assistant role
router.use(authenticate, isAdminOrAssistant);

// Token management routes
router.get('/', SyncTokenController.getAllTokens);
router.post('/', SyncTokenController.createToken);
router.get('/overview', SyncTokenController.getSyncOverview);
router.get('/:id', SyncTokenController.getTokenById);
router.patch('/:id/status', SyncTokenController.updateTokenStatus);
router.delete('/:id', SyncTokenController.deleteToken);
router.get('/:id/stats', SyncTokenController.getTokenStats);

export default router;