import SyncScheduleModel, { SyncSchedule, CreateSyncScheduleDto, UpdateSyncScheduleDto } from '../models/sync-schedule.model';
import logger from '../utils/logger';

class SyncScheduleService {
  async getAllSchedules(userId: number): Promise<SyncSchedule[]> {
    try {
      return await SyncScheduleModel.findAll(userId);
    } catch (error) {
      logger.error('Error fetching sync schedules:', error);
      throw new Error('Failed to fetch sync schedules');
    }
  }

  async getScheduleById(id: number, userId: number): Promise<SyncSchedule | null> {
    try {
      return await SyncScheduleModel.findById(id, userId);
    } catch (error) {
      logger.error(`Error fetching sync schedule ${id}:`, error);
      throw new Error('Failed to fetch sync schedule');
    }
  }

  async createSchedule(data: CreateSyncScheduleDto): Promise<{ id: number }> {
    try {
      // Validate sync_type and custom_query
      if (data.sync_type === 'custom_query' && !data.custom_query) {
        throw new Error('Custom query is required for custom_query sync type');
      }

      if (data.sync_type !== 'custom_query' && data.custom_query) {
        delete data.custom_query; // Remove custom_query if not needed
      }

      return await SyncScheduleModel.create(data);
    } catch (error) {
      logger.error('Error creating sync schedule:', error);
      throw error;
    }
  }

  async updateSchedule(id: number, userId: number, data: UpdateSyncScheduleDto): Promise<boolean> {
    try {
      // Validate sync_type and custom_query if provided
      if (data.sync_type === 'custom_query' && data.custom_query === '') {
        throw new Error('Custom query cannot be empty for custom_query sync type');
      }

      return await SyncScheduleModel.update(id, userId, data);
    } catch (error) {
      logger.error(`Error updating sync schedule ${id}:`, error);
      throw error;
    }
  }

  async deleteSchedule(id: number, userId: number): Promise<boolean> {
    try {
      return await SyncScheduleModel.delete(id, userId);
    } catch (error) {
      logger.error(`Error deleting sync schedule ${id}:`, error);
      throw error;
    }
  }

  async runScheduleNow(id: number, userId: number): Promise<boolean> {
    try {
      return await SyncScheduleModel.runNow(id, userId);
    } catch (error) {
      logger.error(`Error running sync schedule ${id}:`, error);
      throw error;
    }
  }
}

export default new SyncScheduleService();