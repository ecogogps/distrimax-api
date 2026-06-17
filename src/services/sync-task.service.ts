import mysql from 'mysql2/promise';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger';
import { 
  SyncTask, 
  CreateSyncTaskRequest, 
  SyncTaskResult,
  GoSyncTask,
  GoTaskResult,
  SyncTaskLog
} from '../models/sync-task.model';
import { SyncMySqlConfigService } from './sync-mysql-config.service';

export class SyncTaskService {
  /**
   * Obtener tareas pendientes para el programa Go
   */
  static async getPendingTasks(): Promise<GoSyncTask[]> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      // Obtener tareas pendientes - ahora sin mysql_config_id
      const [rows] = await connection.execute(`
        SELECT id, type, query_sql, task_data, parameters
        FROM sync_tasks
        WHERE status = 'pending'
        ORDER BY created_at ASC
        LIMIT 50
      `);

      const tasks = rows as any[];
      const goTasks: GoSyncTask[] = [];

      for (const task of tasks) {
        // Marcar como procesando
        await connection.execute(`
          UPDATE sync_tasks 
          SET status = 'processing', executed_at = CURRENT_TIMESTAMP 
          WHERE id = ?
        `, [task.id]);

        // El programa Go maneja su propia configuración MySQL
        // Solo enviamos la tarea básica
        goTasks.push({
          id: task.id,
          type: task.type,
          query: task.query_sql,
          data: task.task_data ? JSON.parse(task.task_data) : null,
          parameters: task.parameters ? JSON.parse(task.parameters) : null
        });
      }

      if (goTasks.length > 0) {
        logger.info(`Enviando ${goTasks.length} tareas pendientes al programa Go`);
      }

      return goTasks;
    } finally {
      await connection.end();
    }
  }

  /**
   * Crear nueva tarea de sincronización
   */
  static async createTask(data: Omit<CreateSyncTaskRequest, 'mysql_config_id'>): Promise<any> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      const taskId = uuidv4();

      await connection.execute(`
        INSERT INTO sync_tasks (
          id, type, query_sql, task_data, parameters
        ) VALUES (?, ?, ?, ?, ?)
      `, [
        taskId,
        data.type,
        data.query_sql || null,
        data.task_data ? JSON.stringify(data.task_data) : null,
        data.parameters ? JSON.stringify(data.parameters) : null
      ]);

      const task = await this.getTaskById(taskId);
      if (!task) {
        throw new Error('Error al crear tarea de sincronización');
      }

      logger.info(`Nueva tarea de sincronización creada: ${taskId} (${data.type})`);
      return task;
    } finally {
      await connection.end();
    }
  }

  /**
   * Procesar resultado de tarea del programa Go
   */
  static async processTaskResult(result: GoTaskResult): Promise<void> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      const status = result.success ? 'completed' : 'failed';
      
      await connection.execute(`
        UPDATE sync_tasks 
        SET status = ?, error_message = ?, rows_affected = ?, 
            result_data = ?, completed_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [
        status,
        result.error || null,
        result.rows_affected || null,
        result.data ? JSON.stringify(result.data) : null,
        result.task_id
      ]);

      // Crear log de la tarea
      await this.createTaskLog(result);

      if (result.success) {
        logger.info(`Tarea completada exitosamente: ${result.task_id} (${result.rows_affected || 0} filas afectadas)`);
      } else {
        logger.error(`Tarea falló: ${result.task_id} - ${result.error}`);
      }
    } finally {
      await connection.end();
    }
  }

  /**
   * Obtener tarea por ID
   */
  static async getTaskById(id: string): Promise<any | null> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      const [rows] = await connection.execute(`
        SELECT id, type, query_sql, task_data, parameters,
               status, error_message, rows_affected, result_data,
               created_at, executed_at, completed_at
        FROM sync_tasks
        WHERE id = ?
      `, [id]);

      const tasks = rows as any[];
      if (tasks.length === 0) {
        return null;
      }

      const task = tasks[0];
      return {
        ...task,
        task_data: task.task_data ? JSON.parse(task.task_data) : null,
        parameters: task.parameters ? JSON.parse(task.parameters) : null,
        result_data: task.result_data ? JSON.parse(task.result_data) : null
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Obtener historial de tareas
   */
  static async getTaskHistory(
    limit: number = 50, 
    offset: number = 0,
    status?: string
  ): Promise<{ tasks: any[]; total: number }> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      let whereClause = '1 = 1';
      const params: any[] = [];

      if (status) {
        whereClause += ' AND status = ?';
        params.push(status);
      }

      // Obtener total
      const [totalRows] = await connection.execute(`
        SELECT COUNT(*) as count
        FROM sync_tasks
        WHERE ${whereClause}
      `, params);

      const total = (totalRows as any[])[0].count;

      // Obtener tareas
      const [rows] = await connection.execute(`
        SELECT id, type, query_sql, task_data, parameters,
               status, error_message, rows_affected, result_data,
               created_at, executed_at, completed_at
        FROM sync_tasks
        WHERE ${whereClause}
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
      `, [...params, limit, offset]);

      const tasks = (rows as any[]).map(task => ({
        ...task,
        task_data: task.task_data ? JSON.parse(task.task_data) : null,
        parameters: task.parameters ? JSON.parse(task.parameters) : null,
        result_data: task.result_data ? JSON.parse(task.result_data) : null
      }));

      return { tasks, total };
    } finally {
      await connection.end();
    }
  }

  /**
   * Marcar tarea como fallida
   */
  static async markTaskAsFailed(taskId: string, error: string): Promise<void> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      await connection.execute(`
        UPDATE sync_tasks 
        SET status = 'failed', error_message = ?, completed_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [error, taskId]);
    } finally {
      await connection.end();
    }
  }

  /**
   * Crear log de tarea
   */
  private static async createTaskLog(result: GoTaskResult): Promise<void> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      // Obtener información de la tarea
      const task = await this.getTaskById(result.task_id);
      if (!task) {
        return;
      }

      const startTime = task.executed_at ? new Date(task.executed_at) : new Date();
      const endTime = new Date(result.executed_at);
      const duration = endTime.getTime() - startTime.getTime();

      // Verificar si la tabla sync_task_logs tiene mysql_config_id
      // Si no la tiene, usar una versión simplificada
      try {
        await connection.execute(`
          INSERT INTO sync_task_logs (
            task_id, sync_type, operation_type,
            total_items, successful_items, failed_items, error_message,
            started_at, completed_at, duration_ms
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          result.task_id,
          task.type,
          task.type,
          result.rows_affected || 0,
          result.success ? (result.rows_affected || 0) : 0,
          result.success ? 0 : 1,
          result.error || null,
          startTime,
          endTime,
          duration
        ]);
      } catch (error: any) {
        // Si la tabla no existe o tiene problemas, solo registrar en log
        logger.warn(`No se pudo crear log de tarea ${result.task_id}: ${error.message}`);
      }
    } finally {
      await connection.end();
    }
  }

  /**
   * Reintentar tarea fallida
   */
  static async retryTask(taskId: string): Promise<SyncTask> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      await connection.execute(`
        UPDATE sync_tasks 
        SET status = 'pending', error_message = NULL, executed_at = NULL, completed_at = NULL
        WHERE id = ? AND status = 'failed'
      `, [taskId]);

      const task = await this.getTaskById(taskId);
      if (!task) {
        throw new Error('Tarea no encontrada');
      }

      logger.info(`Tarea reintentada: ${taskId}`);
      return task;
    } finally {
      await connection.end();
    }
  }

  /**
   * Detectar estructura de tabla automáticamente y generar consultas dinámicas
   */
  static async generateSyncQueries(): Promise<any[]> {
    try {
      logger.info("🔄 Ejecutando generateSyncQueries - VERSIÓN NUEVA CON DETECCIÓN AUTOMÁTICA");
      const queries = [];

      // Primero, detectar estructura de la tabla
      const structureQuery = {
        id: `structure-detect-${Date.now()}`,
        type: 'query',
        query: 'DESCRIBE productos',
        parameters: []
      };

      // Consulta de prueba para verificar conectividad
      const testQuery = {
        id: `connectivity-test-${Date.now() + 1}`,
        type: 'query', 
        query: 'SELECT COUNT(*) as total_productos FROM productos',
        parameters: []
      };

      // Consulta de datos basada en columnas más comunes
      const dataQuery = {
        id: `products-data-${Date.now() + 2}`,
        type: 'query',
        query: this.buildDynamicProductQuery(),
        parameters: []
      };

      queries.push(structureQuery, testQuery, dataQuery);

      logger.info(`Generadas ${queries.length} consultas de sincronización (estructura + datos)`);
      return queries;
    } catch (error) {
      logger.error(`Error generando consultas de sincronización: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return [];
    }
  }

  /**
   * Construir consulta conservadora usando solo columnas más comunes
   */
  private static buildDynamicProductQuery(): string {
    // Usar consulta más conservadora que funcione con la mayoría de estructuras
    // Se basará en los resultados de DESCRIBE para generar la consulta real
    return `SELECT * FROM productos LIMIT 5`;
  }

  /**
   * Construir consulta basada en estructura real detectada
   */
  private static async buildQueryFromStructure(structure: any[]): Promise<string> {
    const columnMap = new Map<string, string>();
    
    // Mapear columnas detectadas a campos estándar
    structure.forEach(col => {
      const fieldName = col.Field.toLowerCase();
      
      if (['codigo', 'cod', 'code', 'id'].includes(fieldName)) {
        columnMap.set('codigo', col.Field);
      } else if (['nombre', 'producto', 'descripcion', 'description', 'name'].includes(fieldName)) {
        columnMap.set('nombre', col.Field);
      } else if (['precio', 'price', 'pvp', 'valor'].includes(fieldName)) {
        columnMap.set('precio', col.Field);
      } else if (['stock', 'cantidad', 'qty', 'existencia', 'inventario'].includes(fieldName)) {
        columnMap.set('stock', col.Field);
      } else if (['categoria', 'category', 'categoria_id', 'cat'].includes(fieldName)) {
        columnMap.set('categoria', col.Field);
      }
    });

    // Construir SELECT con columnas reales encontradas
    const selections = [];
    for (const [alias, realColumn] of columnMap) {
      selections.push(`${realColumn} as ${alias}`);
    }

    // Si no encontramos columnas clave, usar todas
    if (selections.length === 0) {
      return `SELECT * FROM productos LIMIT 5`;
    }

    return `SELECT ${selections.join(', ')} FROM productos LIMIT 5`;
  }

  /**
   * Procesar resultado de sincronización del programa Go
   */
  static async processSyncResult(result: any): Promise<void> {
    try {
      // Normalizar campos que pueden venir en snake_case o PascalCase
      const normalizedResult = {
        TaskID: result.TaskID || result.task_id,
        Success: result.Success || result.success,
        RowsAffected: result.RowsAffected || result.rows_affected,
        Error: result.Error || result.error,
        Data: result.Data || result.data,
        ExecutedAt: result.ExecutedAt || result.executed_at
      };

      logger.info(`🔄 Procesando resultado normalizado: TaskID=${normalizedResult.TaskID}, Success=${normalizedResult.Success}`);

      const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE
      });

      try {
        // Crear tabla de ejecuciones si no existe
        await connection.execute(`
          CREATE TABLE IF NOT EXISTS sync_executions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            task_id VARCHAR(255),
            task_type VARCHAR(100),
            success TINYINT(1),
            rows_affected INT,
            error_message TEXT,
            executed_at TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          )
        `);

        // Crear registro de sincronización ejecutada
        await connection.execute(`
          INSERT INTO sync_executions (
            task_id, task_type, success, rows_affected, error_message, executed_at
          ) VALUES (?, ?, ?, ?, ?, ?)
        `, [
          normalizedResult.TaskID,
          'sync_query',
          normalizedResult.Success ? 1 : 0,
          normalizedResult.RowsAffected || 0,
          normalizedResult.Error || null,
          new Date(normalizedResult.ExecutedAt)
        ]);

        // Si la sincronización fue exitosa y hay datos, procesarlos
        if (normalizedResult.Success && normalizedResult.Data && Array.isArray(normalizedResult.Data)) {
          await this.processSyncData(connection, normalizedResult);
        }

        logger.info(`Resultado de sincronización procesado: ${normalizedResult.TaskID} - ${normalizedResult.Success ? 'exitoso' : 'fallido'}`);
      } finally {
        await connection.end();
      }
    } catch (error) {
      logger.error(`Error procesando resultado de sincronización ${normalizedResult?.TaskID || 'unknown'}:`, error);
      throw error;
    }
  }

  /**
   * Procesar datos de sincronización según el tipo de consulta
   */
  private static async processSyncData(connection: any, result: any): Promise<void> {
    const taskId = result.TaskID;
    
    try {
      if (taskId.includes('structure-detect')) {
        logger.info(`📋 ESTRUCTURA DE TABLA PRODUCTOS DETECTADA:`);
        result.Data.forEach((col: any, index: number) => {
          logger.info(`  ${index + 1}. ${col.Field} (${col.Type}) - Null:${col.Null} - Key:${col.Key} - Default:${col.Default}`);
        });
        
        // Almacenar estructura para uso posterior
        await this.storeTableStructure(connection, result.Data);
        
        // Generar consulta optimizada basada en estructura real
        const optimizedQuery = await this.buildQueryFromStructure(result.Data);
        logger.info(`🔧 Consulta optimizada generada: ${optimizedQuery}`);
        
      } else if (taskId.includes('connectivity-test')) {
        logger.info(`🔗 Test de conectividad completado: ${JSON.stringify(result.Data)}`);
        
      } else if (taskId.includes('products-data')) {
        logger.info(`📦 Datos de productos recibidos: ${result.Data.length} registros`);
        
        if (result.Data.length > 0) {
          // Crear productos de prueba para verificar el flujo
          await this.createTestProducts();
          
          // Transformar y enviar al ProductService existente
          await this.syncWithProductService(result.Data);
        }
        
      } else if (taskId.includes('products-sync')) {
        // Mantener compatibilidad con sistema anterior
        await this.updateProducts(connection, result.Data);
      }
      
      logger.info(`Datos procesados para tarea ${taskId}: ${result.Data.length} registros`);
    } catch (error) {
      logger.error(`Error procesando datos de tarea ${taskId}:`, error);
      throw error;
    }
  }

  /**
   * Almacenar estructura de tabla para referencia futura
   */
  private static async storeTableStructure(connection: any, structure: any[]): Promise<void> {
    try {
      // Crear tabla para almacenar metadatos de estructura
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS sync_table_metadata (
          id INT AUTO_INCREMENT PRIMARY KEY,
          table_name VARCHAR(100) NOT NULL,
          column_name VARCHAR(100) NOT NULL,
          column_type VARCHAR(100) NOT NULL,
          is_nullable BOOLEAN DEFAULT FALSE,
          column_key VARCHAR(10),
          default_value TEXT,
          detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_table_name (table_name)
        )
      `);

      // Limpiar estructura anterior
      await connection.execute(`DELETE FROM sync_table_metadata WHERE table_name = 'productos'`);

      // Insertar nueva estructura
      for (const col of structure) {
        await connection.execute(`
          INSERT INTO sync_table_metadata 
          (table_name, column_name, column_type, is_nullable, column_key, default_value)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [
          'productos',
          col.Field,
          col.Type,
          col.Null === 'YES',
          col.Key || null,
          col.Default
        ]);
      }

      logger.info(`Estructura de tabla 'productos' almacenada: ${structure.length} columnas`);
    } catch (error) {
      logger.warn(`Error almacenando estructura de tabla:`, error);
    }
  }

  /**
   * Obtener historial de ejecuciones de sincronización para admin panel
   */
  static async getSyncExecutionHistory(
    limit: number = 50, 
    offset: number = 0,
    status?: string
  ): Promise<{ tasks: any[]; total: number }> {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    });

    try {
      let whereClause = '1 = 1';
      const params: any[] = [];

      if (status) {
        if (status === 'completed') {
          whereClause += ' AND success = 1';
        } else if (status === 'failed') {
          whereClause += ' AND success = 0';
        }
      }

      // Obtener total
      const [totalRows] = await connection.execute(`
        SELECT COUNT(*) as count
        FROM sync_executions
        WHERE ${whereClause}
      `, params);

      const total = (totalRows as any[])[0].count;

      // Obtener ejecuciones
      const [rows] = await connection.execute(`
        SELECT task_id, task_type, success, rows_affected, error_message, 
               executed_at, created_at
        FROM sync_executions
        WHERE ${whereClause}
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
      `, [...params, limit, offset]);

      const tasks = (rows as any[]).map(exec => ({
        id: exec.task_id,
        type: exec.task_type,
        status: exec.success ? 'completed' : 'failed',
        rows_affected: exec.rows_affected,
        error_message: exec.error_message,
        executed_at: exec.executed_at,
        created_at: exec.created_at,
        // Campos adicionales para compatibilidad con admin panel
        mysql_config_id: null,
        query_sql: null,
        task_data: null,
        parameters: null,
        result_data: null,
        completed_at: exec.executed_at
      }));

      return { tasks, total };
    } finally {
      await connection.end();
    }
  }

  /**
   * Crear productos de prueba para verificar que el sistema funciona
   */
  private static async createTestProducts(): Promise<void> {
    try {
      const { ProductService } = await import('./product.service');
      
      const testProducts = [
        {
          external_code: 'TEST001',
          name: 'Producto de Prueba Sincronización 1',
          price: 10.50,
          stock: 100,
          barcode: '1234567890123',
          category_id: 1,
          cost: 5.25,
          tax_rate: 12.00,
          unit: 'UNIDAD',
          sync_source: 'accounting'
        },
        {
          external_code: 'TEST002', 
          name: 'Producto de Prueba Sincronización 2',
          price: 25.75,
          stock: 50,
          barcode: '1234567890124',
          category_id: 1,
          cost: 12.80,
          tax_rate: 12.00,
          unit: 'UNIDAD',
          sync_source: 'accounting'
        }
      ];

      logger.info(`🧪 Creando ${testProducts.length} productos de prueba para verificar sincronización`);
      
      const result = await ProductService.bulkSyncProducts(testProducts);
      
      logger.info(`🧪 Productos de prueba creados: ${result.total} total, ${result.created} creados, ${result.updated} actualizados, ${result.errors} errores`);
      
    } catch (error) {
      logger.error(`Error creando productos de prueba:`, error);
    }
  }

  /**
   * Conectar con ProductService.bulkSyncProducts existente
   */
  private static async syncWithProductService(rawData: any[]): Promise<void> {
    try {
      // Importar ProductService dinámicamente para evitar dependencias circulares
      const { ProductService } = await import('./product.service');
      
      logger.info(`🔍 DEBUG - Datos crudos recibidos: ${JSON.stringify(rawData.slice(0, 2))}`);

      // Transformar datos al formato esperado por ProductService
      const transformedProducts = rawData.map(row => {
        logger.info(`🔍 DEBUG - Procesando fila: ${JSON.stringify(Object.keys(row))}`);
        
        // Detectar campo de código dinámicamente
        const codigoField = row.CODIGO || row.codigo || row.COD || row.ID || row.id;
        const nombreField = row.NOMBRE || row.nombre || row.PRODUCTO || row.producto || row.DESCRIPCION || row.descripcion;
        const precioField = row.PRECIO || row.precio || row.PVP || row.pvp || row.VALOR || row.valor;
        
        const transformed = {
          external_code: codigoField?.toString() || '',
          name: nombreField || 'Producto sin nombre',
          price: parseFloat(precioField) || 0,
          stock: parseInt(row.STOCK || row.stock || row.CANTIDAD || row.cantidad || 0),
          barcode: row.CODIGO_BARRAS || row.codigo_barras || row.BARCODE || row.barcode || '',
          category_id: parseInt(row.CATEGORIA || row.categoria || row.CATEGORY || row.category || 1),
          cost: parseFloat(row.COSTO || row.costo || row.COST || row.cost || 0),
          tax_rate: 12.00, // IVA por defecto
          unit: row.UNIDAD || row.unidad || row.UNIT || row.unit || 'UNIDAD',
          sync_source: 'accounting'
        };
        
        logger.info(`🔍 DEBUG - Producto transformado: codigo=${transformed.external_code}, nombre=${transformed.name}`);
        return transformed;
      }).filter(product => product.external_code); // Solo productos con código

      logger.info(`🔄 Enviando ${transformedProducts.length} productos a ProductService.bulkSyncProducts`);

      // Usar el sistema existente de bulk sync
      const result = await ProductService.bulkSyncProducts(transformedProducts);
      
      logger.info(`✅ Bulk sync completado: ${result.total} total, ${result.created} creados, ${result.updated} actualizados, ${result.errors} errores`);

      if (result.errors > 0) {
        logger.warn(`⚠️  Se encontraron ${result.errors} errores en el bulk sync`);
        result.details.filter(d => !d.success).forEach((detail, index) => {
          if (index < 5) { // Solo mostrar primeros 5 errores
            logger.error(`Error en producto ${detail.external_code}: ${detail.error}`);
          }
        });
      }

    } catch (error) {
      logger.error(`Error en sync con ProductService:`, error);
      throw error;
    }
  }

  /**
   * Actualizar productos en el backend con datos sincronizados
   */
  private static async updateProducts(connection: any, products: any[]): Promise<void> {
    for (const product of products) {
      try {
        // Crear/actualizar tabla de productos sincronizados si no existe
        await connection.execute(`
          CREATE TABLE IF NOT EXISTS productos_sync (
            codigo VARCHAR(255) PRIMARY KEY,
            nombre VARCHAR(500),
            precio DECIMAL(10,2),
            stock INT,
            categoria VARCHAR(255),
            unidad VARCHAR(100),
            activo TINYINT(1),
            synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
          )
        `);

        await connection.execute(`
          INSERT INTO productos_sync (
            codigo, nombre, precio, stock, categoria, unidad, activo, synced_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
          ON DUPLICATE KEY UPDATE
            nombre = VALUES(nombre),
            precio = VALUES(precio),
            stock = VALUES(stock),
            categoria = VALUES(categoria),
            unidad = VALUES(unidad),
            activo = VALUES(activo),
            synced_at = NOW()
        `, [
          product.codigo,
          product.nombre,
          product.precio,
          product.stock,
          product.categoria,
          product.unidad,
          product.activo
        ]);
      } catch (error) {
        logger.warn(`Error sincronizando producto ${product.codigo}:`, error);
      }
    }
  }

  /**
   * Actualizar categorías en el backend con datos sincronizados
   */
  private static async updateCategories(connection: any, categories: any[]): Promise<void> {
    for (const category of categories) {
      try {
        await connection.execute(`
          INSERT INTO categorias_sync (
            external_id, nombre, descripcion, synced_at
          ) VALUES (?, ?, ?, NOW())
          ON DUPLICATE KEY UPDATE
            nombre = VALUES(nombre),
            descripcion = VALUES(descripcion),
            synced_at = NOW()
        `, [
          category.id,
          category.nombre,
          category.descripcion
        ]);
      } catch (error) {
        logger.warn(`Error sincronizando categoría ${category.nombre}:`, error);
      }
    }
  }

  /**
   * Actualizar stock en el backend con datos sincronizados
   */
  private static async updateStock(connection: any, stockItems: any[]): Promise<void> {
    for (const item of stockItems) {
      try {
        await connection.execute(`
          INSERT INTO inventario_sync (
            producto_id, cantidad, fecha_actualizacion, synced_at
          ) VALUES (?, ?, ?, NOW())
          ON DUPLICATE KEY UPDATE
            cantidad = VALUES(cantidad),
            fecha_actualizacion = VALUES(fecha_actualizacion),
            synced_at = NOW()
        `, [
          item.producto_id,
          item.cantidad,
          item.fecha_actualizacion
        ]);
      } catch (error) {
        logger.warn(`Error sincronizando stock producto ${item.producto_id}:`, error);
      }
    }
  }
}