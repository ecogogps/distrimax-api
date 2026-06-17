import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';
import accountingSystemAPI from '../utils/accounting-system-api';
import { ProductModel } from '../models/product.model';
import { OrderModel } from '../models/order.model';
import { OrderStatusModel } from '../models/order-status.model';

export class SyncService {
  /**
   * Get the status of the accounting system connection
   */
  static async getStatus(): Promise<{
    connection_status: string;
    last_sync_products: Date | null;
    last_sync_orders: Date | null;
    pending_orders: number;
    total_products?: number;
    system_version: string;
    api_version: string;
    warnings?: string[];
  }> {
    try {
      // Get connection status
      const connectionStatus = await accountingSystemAPI.checkConnection();
      
      // Get last sync timestamps from database or cache
      // This is a placeholder implementation - in a real app, you would store this data in the database
      const lastSyncProducts = new Date(Date.now() - 24 * 60 * 60 * 1000); // 1 day ago
      const lastSyncOrders = new Date(Date.now() - 12 * 60 * 60 * 1000); // 12 hours ago
      
      // Get pending orders count
      // Here we consider pending orders those with status "completed" that have not been synced yet
      const completedStatus = await OrderStatusModel.getByName('completed');
      let pendingOrders = 0;
      
      if (completedStatus) {
        const pendingResult = await OrderModel.getAll(1, 0, completedStatus.id);
        pendingOrders = pendingResult.total;
      }
      
      // Get total products count
      const totalProducts = await ProductModel.getTotalProducts();
      
      const result: {
        connection_status: string;
        last_sync_products: Date | null;
        last_sync_orders: Date | null;
        pending_orders: number;
        total_products?: number;
        system_version: string;
        api_version: string;
        warnings?: string[];
      } = {
        connection_status: connectionStatus.status,
        last_sync_products: lastSyncProducts,
        last_sync_orders: lastSyncOrders,
        pending_orders: pendingOrders,
        total_products: totalProducts,
        system_version: connectionStatus.version,
        api_version: '1.0.0' // Our API version
      };
      
      // Add warnings if necessary
      if (connectionStatus.status === 'degraded') {
        result.warnings = [
          'Latencia alta detectada',
          'Algunas operaciones pueden presentar retrasos'
        ];
      }
      
      return result;
    } catch (error) {
      logger.error(`Error getting sync status: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return {
        connection_status: 'offline',
        last_sync_products: null,
        last_sync_orders: null,
        pending_orders: 0,
        system_version: 'unknown',
        api_version: '1.0.0',
        warnings: [
          'No se puede conectar con el sistema contable'
        ]
      };
    }
  }
  
  /**
   * Synchronize products with the accounting system
   */
  static async syncProducts(options: {
    force?: boolean;
    limit?: number;
  }): Promise<{
    total_synced: number;
    updated: number;
    created: number;
    errors: number;
    sync_time: Date;
    last_product_id?: number;
  }> {
    try {
      // Execute the sync operation with retry
      const result = await accountingSystemAPI.executeWithRetry(async () => {
        return await accountingSystemAPI.syncProducts({
          force: options.force,
          limit: options.limit
        });
      });
      
      // Update local database with the results (placeholder)
      // In a real application, you would process the data received from the accounting system
      // and update your local product database
      
      logger.info(`Products sync completed: ${result.total_synced} total, ${result.updated} updated, ${result.created} created`);
      
      return result;
    } catch (error) {
      logger.error(`Error syncing products: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(503, 'El sistema contable no está disponible en este momento');
    }
  }
  
  /**
   * Send orders to the accounting system
   */
  static async syncOrders(orderIds: number[]): Promise<{
    total_sent: number;
    successful: number;
    failed: number;
    details: Array<{
      order_id: number;
      external_id?: string;
      status: string;
      error_message?: string;
    }>;
  }> {
    try {
      // Validate order IDs
      if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
        throw new ApiError(400, 'No se proporcionaron IDs de pedidos válidos');
      }
      
      // Check if orders exist
      for (const orderId of orderIds) {
        const order = await OrderModel.getById(orderId);
        if (!order) {
          throw new ApiError(404, `El pedido con ID ${orderId} no existe`);
        }
      }
      
      // Execute the sync operation with retry
      const result = await accountingSystemAPI.executeWithRetry(async () => {
        return await accountingSystemAPI.sendOrders(orderIds);
      });
      
      // Update local database with the results (placeholder)
      // In a real application, you would update the order records with the external IDs
      // and potentially change their status to "synced" or similar
      
      logger.info(`Orders sync completed: ${result.total_sent} total, ${result.successful} successful, ${result.failed} failed`);
      
      // If we have partial success, return a 207 status later
      if (result.successful > 0 && result.failed > 0) {
        logger.warn('Partial success in order sync - some orders failed');
      }
      
      return result;
    } catch (error) {
      logger.error(`Error syncing orders: ${error instanceof Error ? error.message : 'Unknown error'}`);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(503, 'El sistema contable no está disponible en este momento');
    }
  }

  /**
   * Get sync history
   */
  static async getSyncHistory(): Promise<Array<{
    id: number;
    type: 'products' | 'orders';
    date: string;
    status: 'success' | 'partial' | 'failed';
    items: number;
    errors: number;
    duration: string;
  }>> {
    try {
      // Importar SyncTaskService dinámicamente para evitar dependencias circulares
      const { SyncTaskService } = await import('./sync-task.service');
      
      // Obtener historial de sync_executions
      const result = await SyncTaskService.getSyncExecutionHistory(50, 0);
      
      logger.info(`📊 SyncService.getSyncHistory - Obtenidos ${result.tasks.length} registros de sync_executions`);
      
      // Transformar al formato esperado por el admin panel
      const history = result.tasks.map((exec: any, index: number) => {
        const durationMs = exec.executed_at && exec.created_at 
          ? new Date(exec.executed_at).getTime() - new Date(exec.created_at).getTime()
          : 0;
          
        const durationSeconds = Math.round(durationMs / 1000);
        const duration = durationSeconds > 60 
          ? `${Math.round(durationSeconds / 60)}m ${durationSeconds % 60}s`
          : `${durationSeconds}s`;
          
        return {
          id: index + 1, // Usar índice como ID para interfaz
          type: 'products' as 'products' | 'orders', // Por ahora solo productos
          date: exec.executed_at || exec.created_at,
          status: exec.success === 1 ? 'success' as const : 'failed' as const,
          items: exec.rows_affected || 0,
          errors: exec.success === 1 ? 0 : 1,
          duration: duration || '0s'
        };
      });
      
      logger.info(`📊 Historial transformado: ${history.length} registros para el admin panel`);
      return history;
    } catch (error) {
      logger.error(`Error getting sync history: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return [];
    }
  }

  /**
   * Get sync errors
   */
  static async getSyncErrors(): Promise<Array<{
    id: number;
    date: string;
    type: 'products' | 'orders';
    code: string;
    message: string;
    item: string;
  }>> {
    try {
      // Importar SyncTaskService dinámicamente para evitar dependencias circulares
      const { SyncTaskService } = await import('./sync-task.service');
      
      // Obtener solo las ejecuciones fallidas de sync_executions
      const result = await SyncTaskService.getSyncExecutionHistory(50, 0, 'failed');
      
      logger.info(`❌ SyncService.getSyncErrors - Obtenidos ${result.tasks.length} errores de sync_executions`);
      
      // Transformar al formato esperado por el admin panel
      const errors = result.tasks.map((exec: any, index: number) => ({
        id: index + 1,
        date: exec.executed_at || exec.created_at,
        type: 'products' as 'products' | 'orders', // Por ahora solo productos
        code: 'SYNC_ERROR',
        message: exec.error_message || 'Error desconocido en sincronización',
        item: exec.task_id || exec.id || 'N/A'
      }));
      
      logger.info(`❌ Errores transformados: ${errors.length} registros para el admin panel`);
      return errors;
    } catch (error) {
      logger.error(`Error getting sync errors: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return [];
    }
  }

  /**
   * Generate sync tasks for the Go program
   */
  static async generateSyncTasks(): Promise<any[]> {
    try {
      const tasks = [];
      const now = new Date().toISOString();

      // Ejemplo: Generar tarea para obtener productos de la base de datos externa
      tasks.push({
        id: `products-sync-${now}`,
        type: 'query',
        query: 'SELECT id, name, price, stock, barcode, category_id FROM products WHERE updated_at > ? OR created_at > ?',
        parameters: [
          new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Últimas 24 horas
          new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        ]
      });

      // Ejemplo: Generar tarea para obtener categorías
      tasks.push({
        id: `categories-sync-${now}`,
        type: 'query',
        query: 'SELECT id, name, description FROM categories WHERE active = 1',
        parameters: []
      });

      logger.info(`Generadas ${tasks.length} tareas de sincronización`);
      return tasks;
    } catch (error) {
      logger.error(`Error generando tareas de sincronización: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return [];
    }
  }
}
