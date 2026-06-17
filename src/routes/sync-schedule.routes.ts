// ⚠️ OBSOLETO - Sistema de schedules de sincronización DESCONTINUADO
// Este sistema de schedules complejos ha sido reemplazado por el programa Go
// que maneja intervalos simples y el backend controla la lógica de sincronización

import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import {
  getAllSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  runScheduleNow
} from '../controllers/sync-schedule.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all schedules for the authenticated user
router.get('/', getAllSchedules);

// Get a specific schedule by ID
router.get('/:id', getScheduleById);

// Create a new schedule
router.post('/', createSchedule);

// Update a schedule
router.put('/:id', updateSchedule);

// Delete a schedule
router.delete('/:id', deleteSchedule);

// Run a schedule immediately
router.post('/:id/run', runScheduleNow);

export default router;