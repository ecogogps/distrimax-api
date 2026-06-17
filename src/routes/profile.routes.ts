import { Router } from 'express';
import { ProfileController } from '../controllers/profile.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// All profile routes require authentication
router.use(authenticate);

// Profile routes
router.get('/', ProfileController.getProfile);
router.put('/', ProfileController.updateProfile);
router.post('/change-password', ProfileController.changePassword);

export default router;
