import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import {
  getActiveToken,
  regenerateToken,
  deactivateToken,
  getTokenStats
} from '../controllers/sync-token-simple.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get active token info (without revealing the actual token)
router.get('/active', getActiveToken);

// Get token statistics
router.get('/stats', getTokenStats);

// Regenerate token (deactivates old one and creates new one)
router.post('/regenerate', regenerateToken);

// Deactivate current token
router.post('/deactivate', deactivateToken);

export default router;