import { Router } from 'express';
import { registerFCMToken, removeFCMToken, getUserFCMTokens } from '../controllers/fcm-token.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// All FCM token routes require authentication
router.use(authenticate);

// POST /api/fcm-tokens/register - Register or update FCM token
router.post('/register', registerFCMToken);

// POST /api/fcm-tokens/remove - Remove FCM token
router.post('/remove', removeFCMToken);

// GET /api/fcm-tokens - Get user's FCM tokens
router.get('/', getUserFCMTokens);

export default router;