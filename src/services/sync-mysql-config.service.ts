import mysql from 'mysql2/promise';
import logger from '../utils/logger';
import { 
  SyncMySqlConfig, 
  CreateSyncMySqlConfigRequest, 
  UpdateSyncMySqlConfigRequest 
} from '../models/sync-task.model';
import { encryptPassword, decryptPassword } from '../utils/encryption';

export class SyncMySqlConfigService {
  /**
   * Obtener todas las configuraciones MySQL
   */
  static async getAllConfigs(): Promise<SyncMySqlConfig[]> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      const [rows] = await connection.execute(`
        SELECT id, name, host, port, user, database_name, table_name, 
               is_active, created_by, created_at, updated_at
        FROM sync_mysql_configs
        ORDER BY created_at DESC
      `);

      return rows as SyncMySqlConfig[];
    } finally {
      await connection.end();
    }
  }

  /**
   * Obtener configuración MySQL por ID
   */
  static async getConfigById(id: number): Promise<SyncMySqlConfig | null> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      const [rows] = await connection.execute(`
        SELECT id, name, host, port, user, password, database_name, table_name, 
               is_active, created_by, created_at, updated_at
        FROM sync_mysql_configs
        WHERE id = ?
      `, [id]);

      const configs = rows as SyncMySqlConfig[];
      return configs.length > 0 ? configs[0] : null;
    } finally {
      await connection.end();
    }
  }

  /**
   * Crear nueva configuración MySQL
   */
  static async createConfig(
    data: CreateSyncMySqlConfigRequest, 
    userId: number
  ): Promise<SyncMySqlConfig> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      // Encriptar contraseña
      const encryptedPassword = encryptPassword(data.password);

      const [result] = await connection.execute(`
        INSERT INTO sync_mysql_configs (
          name, host, port, user, password, database_name, table_name, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        data.name,
        data.host,
        data.port || 3306,
        data.user,
        encryptedPassword,
        data.database_name,
        data.table_name || 'productos',
        userId
      ]);

      const insertResult = result as mysql.ResultSetHeader;
      const config = await this.getConfigById(insertResult.insertId);
      
      if (!config) {
        throw new Error('Error al crear configuración MySQL');
      }

      logger.info(`Nueva configuración MySQL creada: ${config.name} por usuario ${userId}`);
      return config;
    } finally {
      await connection.end();
    }
  }

  /**
   * Actualizar configuración MySQL
   */
  static async updateConfig(
    id: number, 
    data: UpdateSyncMySqlConfigRequest
  ): Promise<SyncMySqlConfig> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      const setParts: string[] = [];
      const values: any[] = [];

      if (data.name !== undefined) {
        setParts.push('name = ?');
        values.push(data.name);
      }
      if (data.host !== undefined) {
        setParts.push('host = ?');
        values.push(data.host);
      }
      if (data.port !== undefined) {
        setParts.push('port = ?');
        values.push(data.port);
      }
      if (data.user !== undefined) {
        setParts.push('user = ?');
        values.push(data.user);
      }
      if (data.password !== undefined) {
        setParts.push('password = ?');
        values.push(encryptPassword(data.password));
      }
      if (data.database_name !== undefined) {
        setParts.push('database_name = ?');
        values.push(data.database_name);
      }
      if (data.table_name !== undefined) {
        setParts.push('table_name = ?');
        values.push(data.table_name);
      }
      if (data.is_active !== undefined) {
        setParts.push('is_active = ?');
        values.push(data.is_active);
      }

      if (setParts.length === 0) {
        throw new Error('No hay datos para actualizar');
      }

      values.push(id);

      await connection.execute(`
        UPDATE sync_mysql_configs 
        SET ${setParts.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, values);

      const config = await this.getConfigById(id);
      if (!config) {
        throw new Error('Configuración no encontrada después de actualizar');
      }

      logger.info(`Configuración MySQL actualizada: ${config.name} (ID: ${id})`);
      return config;
    } finally {
      await connection.end();
    }
  }

  /**
   * Eliminar configuración MySQL
   */
  static async deleteConfig(id: number): Promise<void> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      // Verificar que no tenga tareas pendientes
      const [tasks] = await connection.execute(`
        SELECT COUNT(*) as count 
        FROM sync_tasks 
        WHERE mysql_config_id = ? AND status IN ('pending', 'processing')
      `, [id]);

      const taskCount = (tasks as any[])[0].count;
      if (taskCount > 0) {
        throw new Error('No se puede eliminar la configuración: tiene tareas pendientes');
      }

      await connection.execute('DELETE FROM sync_mysql_configs WHERE id = ?', [id]);
      logger.info(`Configuración MySQL eliminada: ID ${id}`);
    } finally {
      await connection.end();
    }
  }

  /**
   * Probar conexión MySQL
   */
  static async testConnection(id: number): Promise<{ success: boolean; error?: string }> {
    const config = await this.getConfigById(id);
    if (!config) {
      return { success: false, error: 'Configuración no encontrada' };
    }

    try {
      const decryptedPassword = decryptPassword(config.password);
      
      const testConnection = await mysql.createConnection({
        host: config.host,
        port: config.port,
        user: config.user,
        password: decryptedPassword,
        database: config.database_name,
        connectTimeout: 10000
      });

      // Probar consulta simple
      await testConnection.execute('SELECT 1 as test');
      
      // Verificar si la tabla existe
      const [tables] = await testConnection.execute(`
        SELECT COUNT(*) as count 
        FROM information_schema.tables 
        WHERE table_schema = ? AND table_name = ?
      `, [config.database_name, config.table_name]);

      const tableExists = (tables as any[])[0].count > 0;
      if (!tableExists) {
        await testConnection.end();
        return { 
          success: false, 
          error: `La tabla '${config.table_name}' no existe en la base de datos` 
        };
      }

      await testConnection.end();
      logger.info(`Prueba de conexión exitosa para configuración: ${config.name}`);
      return { success: true };
    } catch (error) {
      logger.error(`Error probando conexión MySQL para configuración ${config.name}:`, error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Error desconocido' 
      };
    }
  }

  /**
   * Obtener configuración con contraseña desencriptada (solo para uso interno)
   */
  static async getConfigWithDecryptedPassword(id: number): Promise<SyncMySqlConfig | null> {
    const config = await this.getConfigById(id);
    if (!config) {
      return null;
    }

    try {
      config.password = decryptPassword(config.password);
      return config;
    } catch (error) {
      logger.error(`Error desencriptando contraseña para configuración ${id}:`, error);
      throw new Error('Error al desencriptar contraseña de configuración');
    }
  }
}