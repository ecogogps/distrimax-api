import { Request, Response } from 'express';
import SyncScheduleService from '../services/sync-schedule.service';
import { CreateSyncScheduleDto, UpdateSyncScheduleDto } from '../models/sync-schedule.model';
import logger from '../utils/logger';

interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
}

export const getAllSchedules = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const schedules = await SyncScheduleService.getAllSchedules(userId);
    res.json(schedules);
  } catch (error) {
    logger.error('Error in getAllSchedules:', error);
    res.status(500).json({ error: 'Failed to fetch sync schedules' });
  }
};

export const getScheduleById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    
    const schedule = await SyncScheduleService.getScheduleById(parseInt(id), userId);
    
    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    
    res.json(schedule);
  } catch (error) {
    logger.error('Error in getScheduleById:', error);
    res.status(500).json({ error: 'Failed to fetch sync schedule' });
  }
};

export const createSchedule = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const scheduleData: CreateSyncScheduleDto = {
      ...req.body,
      created_by: userId
    };
    
    const result = await SyncScheduleService.createSchedule(scheduleData);
    res.status(201).json({ 
      message: 'Schedule created successfully', 
      id: result.id 
    });
  } catch (error: any) {
    logger.error('Error in createSchedule:', error);
    
    if (error.message.includes('Custom query is required')) {
      return res.status(400).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Failed to create sync schedule' });
  }
};

export const updateSchedule = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const updateData: UpdateSyncScheduleDto = req.body;
    
    const success = await SyncScheduleService.updateSchedule(
      parseInt(id), 
      userId, 
      updateData
    );
    
    if (!success) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    
    res.json({ message: 'Schedule updated successfully' });
  } catch (error: any) {
    logger.error('Error in updateSchedule:', error);
    
    if (error.message.includes('Custom query cannot be empty')) {
      return res.status(400).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Failed to update sync schedule' });
  }
};

export const deleteSchedule = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    
    const success = await SyncScheduleService.deleteSchedule(parseInt(id), userId);
    
    if (!success) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    
    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    logger.error('Error in deleteSchedule:', error);
    res.status(500).json({ error: 'Failed to delete sync schedule' });
  }
};

export const runScheduleNow = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    
    const success = await SyncScheduleService.runScheduleNow(parseInt(id), userId);
    
    if (!success) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    
    res.json({ message: 'Schedule execution triggered successfully' });
  } catch (error) {
    logger.error('Error in runScheduleNow:', error);
    res.status(500).json({ error: 'Failed to run sync schedule' });
  }
};