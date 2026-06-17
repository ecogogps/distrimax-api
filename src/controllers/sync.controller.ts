import { Request, Response, NextFunction } from 'express';
import { SyncService } from '../services/sync.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class SyncController {
  /**
   * Get the status of synchronization with the accounting system
   */
  static async getSyncStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const status = await SyncService.getStatus();
      
      // Check if connection is online
      if (status.connection_status === 'online' || status.connection_status === 'degraded') {
        res.status(200).json({
          success: true,
          data: status
        });
      } else {
        // Connection is offline - return 503 but include available data
        res.status(503).json({
          success: false,
          error: 'No se puede conectar con el sistema contable',
          data: {
            connection_status: status.connection_status,
            last_sync_products: status.last_sync_products,
            last_sync_orders: status.last_sync_orders,
            pending_orders: status.pending_orders
          }
        });
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * Synchronize products with the accounting system
   */
  static async syncProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      // Parse query params
      const force = req.query.force === 'true';
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      
      const result = await SyncService.syncProducts({
        force,
        limit
      });
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Send orders to the accounting system
   */
  static async syncOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Inicie sesión para continuar.');
      }
      
      const { order_ids } = req.body;
      
      if (!order_ids || !Array.isArray(order_ids) || order_ids.length === 0) {
        throw new ApiError(400, 'No se proporcionaron IDs de pedidos válidos');
      }
      
      // Convert string ids to numbers
      const orderIds = order_ids.map((id: any) => parseInt(id));
      
      // Validate order IDs
      if (orderIds.some(isNaN)) {
        throw new ApiError(400, 'IDs de pedidos inválidos');
      }
      
      const result = await SyncService.syncOrders(orderIds);
      
      // Determine response status: 200 OK for all success, 207 Multi-Status for partial success
      const status = result.failed > 0 ? 207 : 200;
      
      res.status(status).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  static async getSyncHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const history = await SyncService.getSyncHistory();
      
      res.json({
        success: true,
        data: history
      });
    } catch (error) {
      next(error);
    }
  }

  static async getSyncErrors(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = await SyncService.getSyncErrors();
      
      res.json({
        success: true,
        data: errors
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Execute sync - called by Go program to get sync queries
   */
  static async executeSync(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'No autorizado. Token de sincronización requerido.');
      }
      
      logger.info('Solicitud de sincronización recibida del programa Go');
      
      // Generate sync queries based on current sync needs
      const tasks = await SyncService.generateSyncTasks();
      
      res.status(200).json({
        tasks: tasks
      });
    } catch (error) {
      next(error);
    }
  }
}
