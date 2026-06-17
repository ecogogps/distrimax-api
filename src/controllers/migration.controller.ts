import { Request, Response } from 'express';
import db from '../config/database';
import logger from '../utils/logger';

interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
}

export const fixSyncSchedulesTable = async (req: AuthRequest, res: Response) => {
  try {
    // Solo permitir a administradores
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    logger.info('Starting sync_schedules table migration...');

    // Verificar si la columna existe
    const [columnCheck] = await db.execute(`
      SELECT COUNT(*) as count
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'sync_schedules' 
      AND COLUMN_NAME = 'mysql_config_id'
      AND TABLE_SCHEMA = DATABASE()
    `);

    const columnExists = (columnCheck as any)[0].count > 0;

    if (!columnExists) {
      return res.json({ 
        success: true, 
        message: 'Column mysql_config_id does not exist. No migration needed.' 
      });
    }

    // Eliminar constraint de foreign key si existe
    try {
      await db.execute('ALTER TABLE sync_schedules DROP FOREIGN KEY sync_schedules_ibfk_1');
      logger.info('Foreign key constraint removed');
    } catch (error) {
      logger.info('Foreign key constraint did not exist or already removed');
    }

    // Eliminar la columna
    await db.execute('ALTER TABLE sync_schedules DROP COLUMN mysql_config_id');
    logger.info('Column mysql_config_id removed successfully');

    // Verificar la estructura actual
    const [tableStructure] = await db.execute('DESCRIBE sync_schedules');

    res.json({
      success: true,
      message: 'Migration completed successfully',
      tableStructure
    });

  } catch (error) {
    logger.error('Migration error:', error);
    res.status(500).json({ 
      error: 'Migration failed', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
};