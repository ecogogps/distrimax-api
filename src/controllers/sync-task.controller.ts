import { Request, Response, NextFunction } from 'express';
import { SyncTaskService } from '../services/sync-task.service';
import SyncTokenSimpleService from '../services/sync-token-simple.service';
import { ApiError } from '../middlewares/error.middleware';
import { GoTaskResult } from '../models/sync-task.model';
import logger from '../utils/logger';

export class SyncTaskController {
  /**
   * Middleware para validar token de sincronización
   */
  static async validateSyncToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new ApiError(401, 'Token de sincronización requerido');
      }

      const token = authHeader.substring(7);
      const tokenData = await SyncTokenSimpleService.validateToken(token);
      
      if (!tokenData) {
        throw new ApiError(401, 'Token de sincronización inválido o expirado');
      }

      // El servicio ya actualiza el last_used_at automáticamente
      next();
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener tareas pendientes para el programa Go
   * GET /api/sync/tasks
   */
  static async getPendingTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const tasks = await SyncTaskService.getPendingTasks();
      
      res.status(200).json({
        tasks
      });

      if (tasks.length > 0) {
        logger.info(`${tasks.length} tareas enviadas al programa Go`);
      }
    } catch (error) {
      logger.error('Error obteniendo tareas pendientes:', error);
      next(error);
    }
  }

  /**
   * Recibir resultado de tarea del programa Go
   * POST /api/sync/tasks/:id/result
   */
  static async receiveTaskResult(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const taskId = req.params.id;
      const result: GoTaskResult = req.body;

      // Validar datos requeridos
      if (!result.task_id || result.task_id !== taskId) {
        throw new ApiError(400, 'ID de tarea no coincide');
      }

      if (typeof result.success !== 'boolean') {
        throw new ApiError(400, 'Campo success es requerido');
      }

      if (!result.executed_at) {
        throw new ApiError(400, 'Campo executed_at es requerido');
      }

      // Validar que la tarea existe y está en procesamiento
      const task = await SyncTaskService.getTaskById(taskId);
      if (!task) {
        throw new ApiError(404, 'Tarea no encontrada');
      }

      if (task.status !== 'processing') {
        throw new ApiError(400, `Tarea en estado ${task.status}, se esperaba 'processing'`);
      }

      // Procesar resultado
      await SyncTaskService.processTaskResult(result);

      res.status(200).json({
        success: true,
        message: 'Resultado procesado correctamente'
      });

      logger.info(`Resultado recibido para tarea ${taskId}: ${result.success ? 'exitoso' : 'fallido'}`);
    } catch (error) {
      logger.error(`Error procesando resultado de tarea ${req.params.id}:`, error);
      next(error);
    }
  }

  /**
   * Obtener historial de tareas (para admin panel)
   * GET /api/sync/tasks/history
   */
  static async getTaskHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado');
      }

      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const status = req.query.status as string | undefined;

      if (limit > 100) {
        throw new ApiError(400, 'Límite máximo de 100 elementos');
      }

      // Usar nuevo método para obtener historial de sync_executions
      const result = await SyncTaskService.getSyncExecutionHistory(limit, offset, status);

      res.status(200).json({
        success: true,
        data: result.tasks,
        pagination: {
          total: result.total,
          limit,
          offset,
          pages: Math.ceil(result.total / limit)
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener detalles de una tarea específica
   * GET /api/sync/tasks/:id
   */
  static async getTaskById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado');
      }

      const taskId = req.params.id;
      const task = await SyncTaskService.getTaskById(taskId);

      if (!task) {
        throw new ApiError(404, 'Tarea no encontrada');
      }

      res.status(200).json({
        success: true,
        data: task
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reintentar tarea fallida
   * POST /api/sync/tasks/:id/retry
   */
  static async retryTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado');
      }

      const taskId = req.params.id;
      const task = await SyncTaskService.retryTask(taskId);

      res.status(200).json({
        success: true,
        message: 'Tarea marcada para reintentar',
        data: task
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtener estadísticas de tareas
   * GET /api/sync/tasks/stats
   */
  static async getTaskStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado');
      }

      // TODO: Implementar estadísticas
      res.status(200).json({
        success: true,
        data: {
          pending: 0,
          processing: 0,
          completed: 0,
          failed: 0,
          total: 0
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Ejecutar sincronización - llamado por programa Go
   * POST /api/sync-tasks/execute
   */
  static async executeSync(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      logger.info('🔥 SyncTaskController.executeSync - RUTA CORRECTA LLAMADA');
      
      // Generar consultas de sincronización dinámicamente
      const tasks = await SyncTaskService.generateSyncQueries();
      
      res.status(200).json({
        tasks: tasks
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Recibir resultados de sincronización en lote del programa Go
   * POST /api/sync-tasks/results
   */
  static async receiveSyncResults(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { results } = req.body;

      if (!Array.isArray(results)) {
        throw new ApiError(400, 'Se esperaba un array de resultados');
      }

      logger.info(`Recibidos ${results.length} resultados de sincronización del programa Go`);

      // Debug: mostrar estructura de resultados
      logger.info(`🔍 DEBUG - Estructura de resultados recibidos:`);
      results.forEach((result, index) => {
        logger.info(`  Resultado ${index + 1}: ${JSON.stringify(Object.keys(result))}`);
        logger.info(`  TaskID: ${result.TaskID || result.task_id}, Success: ${result.Success || result.success}`);
        logger.info(`  Contenido completo: ${JSON.stringify(result)}`);
      });

      // Procesar cada resultado
      for (const result of results) {
        try {
          await SyncTaskService.processSyncResult(result);
        } catch (error) {
          logger.error(`Error procesando resultado ${result.TaskID}:`, error);
        }
      }

      res.status(200).json({
        success: true,
        message: `${results.length} resultados procesados correctamente`
      });

      logger.info(`Procesamiento de resultados de sincronización completado`);
    } catch (error) {
      logger.error('Error procesando resultados de sincronización:', error);
      next(error);
    }
  }
}