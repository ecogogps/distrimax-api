import { RowDataPacket, ResultSetHeader } from 'mysql2';
import db from '../config/database';

export interface SyncSchedule extends RowDataPacket {
  id?: number;
  name: string;
  sync_type: 'products_full' | 'products_incremental' | 'stock_update' | 'custom_query';
  is_active: boolean;
  frequency_minutes: number;
  custom_query?: string;
  last_run_at?: Date;
  next_run_at?: Date;
  created_by: number;
  created_at?: Date;
  updated_at?: Date;
  // Joined fields
  created_by_name?: string;
}

export interface CreateSyncScheduleDto {
  name: string;
  sync_type: 'products_full' | 'products_incremental' | 'stock_update' | 'custom_query';
  is_active?: boolean;
  frequency_minutes?: number;
  custom_query?: string;
  created_by: number;
}

export interface UpdateSyncScheduleDto {
  name?: string;
  sync_type?: 'products_full' | 'products_incremental' | 'stock_update' | 'custom_query';
  is_active?: boolean;
  frequency_minutes?: number;
  custom_query?: string;
}

class SyncScheduleModel {
  async findAll(userId: number): Promise<SyncSchedule[]> {
    const query = `
      SELECT 
        ss.*,
        CONCAT(u.first_name, ' ', u.last_name) as created_by_name
      FROM sync_schedules ss
      JOIN users u ON ss.created_by = u.id
      WHERE ss.created_by = ?
      ORDER BY ss.created_at DESC
    `;
    
    const [rows] = await db.execute<SyncSchedule[]>(query, [userId]);
    return rows;
  }

  async findById(id: number, userId: number): Promise<SyncSchedule | null> {
    const query = `
      SELECT 
        ss.*,
        CONCAT(u.first_name, ' ', u.last_name) as created_by_name
      FROM sync_schedules ss
      JOIN users u ON ss.created_by = u.id
      WHERE ss.id = ? AND ss.created_by = ?
    `;
    
    const [rows] = await db.execute<SyncSchedule[]>(query, [id, userId]);
    return rows[0] || null;
  }

  async create(data: CreateSyncScheduleDto): Promise<{ id: number }> {
    const { name, sync_type, is_active = true, frequency_minutes = 60, custom_query, created_by } = data;
    
    // Calculate next_run_at based on frequency
    const nextRunAt = new Date();
    nextRunAt.setMinutes(nextRunAt.getMinutes() + frequency_minutes);
    
    const query = `
      INSERT INTO sync_schedules 
      (name, sync_type, is_active, frequency_minutes, custom_query, next_run_at, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.execute<ResultSetHeader>(
      query, 
      [name, sync_type, is_active, frequency_minutes, custom_query, nextRunAt, created_by]
    );
    
    return { id: result.insertId };
  }

  async update(id: number, userId: number, data: UpdateSyncScheduleDto): Promise<boolean> {
    // First check if user has permission
    const existing = await this.findById(id, userId);
    if (!existing) {
      return false;
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name);
    }
    if (data.sync_type !== undefined) {
      updates.push('sync_type = ?');
      values.push(data.sync_type);
    }
    if (data.is_active !== undefined) {
      updates.push('is_active = ?');
      values.push(data.is_active);
    }
    if (data.frequency_minutes !== undefined) {
      updates.push('frequency_minutes = ?');
      values.push(data.frequency_minutes);
      
      // Update next_run_at if frequency changes and schedule is active
      if (existing.is_active) {
        const nextRunAt = new Date();
        nextRunAt.setMinutes(nextRunAt.getMinutes() + data.frequency_minutes);
        updates.push('next_run_at = ?');
        values.push(nextRunAt);
      }
    }
    if (data.custom_query !== undefined) {
      updates.push('custom_query = ?');
      values.push(data.custom_query);
    }

    if (updates.length === 0) {
      return true;
    }

    values.push(id);
    const query = `UPDATE sync_schedules SET ${updates.join(', ')} WHERE id = ?`;
    
    const [result] = await db.execute<ResultSetHeader>(query, values);
    return result.affectedRows > 0;
  }

  async delete(id: number, userId: number): Promise<boolean> {
    // First check if user has permission
    const existing = await this.findById(id, userId);
    if (!existing) {
      return false;
    }

    const query = 'DELETE FROM sync_schedules WHERE id = ?';
    const [result] = await db.execute<ResultSetHeader>(query, [id]);
    return result.affectedRows > 0;
  }

  async runNow(id: number, userId: number): Promise<boolean> {
    // First check if user has permission
    const existing = await this.findById(id, userId);
    if (!existing) {
      return false;
    }

    // Update last_run_at and calculate next_run_at
    const now = new Date();
    const nextRunAt = new Date();
    nextRunAt.setMinutes(nextRunAt.getMinutes() + existing.frequency_minutes);

    const query = 'UPDATE sync_schedules SET last_run_at = ?, next_run_at = ? WHERE id = ?';
    const [result] = await db.execute<ResultSetHeader>(query, [now, nextRunAt, id]);
    
    // TODO: Here you would trigger the actual sync task creation
    // This would be handled by the sync service
    
    return result.affectedRows > 0;
  }
}

export default new SyncScheduleModel();