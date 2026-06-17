import { Request, Response, NextFunction } from 'express';
import { SyncMySqlConfigService } from '../services/sync-mysql-config.service';
import { ApiError } from '../middlewares/error.middleware';
import { CreateSyncMySqlConfigRequest, UpdateSyncMySqlConfigRequest } from '../models/sync-task.model';
import logger from '../utils/logger';

export class SyncMySqlConfigController {
  /**
   * Obtener todas las configuraciones MySQL
   * GET /api/sync/mysql-configs
   */
  static async getAllConfigs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado');
      }

      const configs = await SyncMySqlConfigService.getAllConfigs();
      
      // Remover contraseñas de la respuesta
      const safeConfigs = configs.map(config => ({
        ...config,
        password: undefined
      }));

      res.status(200).json({
        success: true,
        data: safeConfigs
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener configuración MySQL por ID
   * GET /api/sync/mysql-configs/:id
   */
  static async getConfigById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado');
      }

      const configId = parseInt(req.params.id);
      if (isNaN(configId)) {
        throw new ApiError(400, 'ID de configuración inválido');
      }

      const config = await SyncMySqlConfigService.getConfigById(configId);
      if (!config) {
        throw new ApiError(404, 'Configuración no encontrada');
      }

      // Remover contraseña de la respuesta
      const safeConfig = {
        ...config,
        password: undefined
      };

      res.status(200).json({
        success: true,
        data: safeConfig
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Crear nueva configuración MySQL
   * POST /api/sync/mysql-configs
   */
  static async createConfig(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado');
      }

      const data: CreateSyncMySqlConfigRequest = req.body;

      // Validaciones
      if (!data.name || !data.host || !data.user || !data.password || !data.database_name) {
        throw new ApiError(400, 'Campos requeridos: name, host, user, password, database_name');
      }

      if (data.name.length > 100) {
        throw new ApiError(400, 'El nombre no puede exceder 100 caracteres');
      }

      if (data.port && (data.port < 1 || data.port > 65535)) {
        throw new ApiError(400, 'Puerto debe estar entre 1 y 65535');
      }

      const config = await SyncMySqlConfigService.createConfig(data, req.user.userId);

      // Remover contraseña de la respuesta
      const safeConfig = {
        ...config,
        password: undefined
      };

      res.status(201).json({
        success: true,
        message: 'Configuración MySQL creada exitosamente',
        data: safeConfig
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Actualizar configuración MySQL
   * PUT /api/sync/mysql-configs/:id
   */
  static async updateConfig(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado');
      }

      const configId = parseInt(req.params.id);
      if (isNaN(configId)) {
        throw new ApiError(400, 'ID de configuración inválido');
      }

      const data: UpdateSyncMySqlConfigRequest = req.body;

      // Validaciones opcionales
      if (data.name && data.name.length > 100) {
        throw new ApiError(400, 'El nombre no puede exceder 100 caracteres');
      }

      if (data.port && (data.port < 1 || data.port > 65535)) {
        throw new ApiError(400, 'Puerto debe estar entre 1 y 65535');
      }

      const config = await SyncMySqlConfigService.updateConfig(configId, data);

      // Remover contraseña de la respuesta
      const safeConfig = {
        ...config,
        password: undefined
      };

      res.status(200).json({
        success: true,
        message: 'Configuración MySQL actualizada exitosamente',
        data: safeConfig
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Eliminar configuración MySQL
   * DELETE /api/sync/mysql-configs/:id
   */
  static async deleteConfig(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado');
      }

      const configId = parseInt(req.params.id);
      if (isNaN(configId)) {
        throw new ApiError(400, 'ID de configuración inválido');
      }

      await SyncMySqlConfigService.deleteConfig(configId);

      res.status(200).json({
        success: true,
        message: 'Configuración MySQL eliminada exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Probar conexión MySQL
   * POST /api/sync/mysql-configs/:id/test
   */
  static async testConnection(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado');
      }

      const configId = parseInt(req.params.id);
      if (isNaN(configId)) {
        throw new ApiError(400, 'ID de configuración inválido');
      }

      const result = await SyncMySqlConfigService.testConnection(configId);

      res.status(200).json({
        success: result.success,
        message: result.success ? 'Conexión exitosa' : 'Error en la conexión',
        error: result.error
      });
    } catch (error) {
      next(error);
    }
  }
}