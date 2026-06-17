import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { fixSyncSchedulesTable } from '../controllers/migration.controller';

const router = Router();

// Require authentication for all migration routes
router.use(authenticate);

// Fix sync_schedules table
router.post('/fix-sync-schedules', fixSyncSchedulesTable);

export default router;