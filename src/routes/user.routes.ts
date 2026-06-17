import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, isAdmin, isAdminOrAssistant } from '../middlewares/auth.middleware';

const router = Router();

// All user routes require authentication
router.use(authenticate);

// Routes only for admins
router.get('/', isAdminOrAssistant, UserController.getAllUsers);
router.get('/roles', isAdminOrAssistant, UserController.getAllRoles);
router.post('/', isAdmin, UserController.createUser);
router.put('/:id/password', isAdmin, UserController.changeUserPassword);
router.patch('/:id/toggle-status', isAdmin, UserController.toggleUserStatus);

// Routes for admins and assistants
router.get('/:id', isAdminOrAssistant, UserController.getUserById);
router.put('/:id', isAdminOrAssistant, UserController.updateUser);

export default router;
