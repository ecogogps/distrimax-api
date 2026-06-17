import { Request, Response } from 'express';
import mysql from 'mysql2/promise';
import logger from '../utils/logger';
import { SyncTokenService } from '../services/sync-token.service';

interface MySqlConnectionParams {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  table: string;
}

export class SyncMySqlController {
  /**
   * Validate sync token from Authorization header
   */
  private static async validateSyncToken(req: Request): Promise<boolean> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return false;
      }

      const token = authHeader.substring(7);
      const validToken = await SyncTokenService.validateToken(token);
      return validToken !== null;
    } catch (error) {
      logger.error('Sync token validation error:', error);
      return false;
    }
  }
  /**
   * Test MySQL connection via HTTP
   */
  static async testConnection(req: Request, res: Response): Promise<void> {
    console.log("DEBUG: testConnection called");
    // Validate sync token
    if (!(await SyncMySqlController.validateSyncToken(req))) {
      res.status(401).json({
        success: false,
        error: 'Invalid or missing sync token'
      });
      return;
    }

    try {
      const { host, port, user, password, database, table } = req.body as MySqlConnectionParams;

      if (!host || !user || !password || !database || !table) {
        res.status(400).json({
          success: false,
          error: 'Missing required MySQL connection parameters'
        });
        return;
      }

      // Create connection with multiple fallback configurations
      const connectionConfigs = [
        {
          host,
          port: port || 3306,
          user,
          password,
          database,
          connectTimeout: 30000,
          acquireTimeout: 30000,
          timeout: 30000,
          ssl: false
        },
        {
          host,
          port: port || 3306,
          user,
          password,
          database,
          connectTimeout: 15000,
          acquireTimeout: 15000,
          timeout: 15000,
          ssl: false,
          supportBigNumbers: false,
          bigNumberStrings: false
        }
      ];

      let connection;
      let configUsed = 0;

      for (let i = 0; i < connectionConfigs.length; i++) {
        try {
          connection = await mysql.createConnection(connectionConfigs[i]);
          configUsed = i + 1;
          break;
        } catch (error) {
          logger.warn(`MySQL connection attempt ${i + 1} failed:`, error);
          if (i === connectionConfigs.length - 1) {
            throw error;
          }
        }
      }

      if (!connection) {
        throw new Error('Unable to establish MySQL connection');
      }

      try {
        // Test basic connectivity
        await connection.query('SELECT 1 as test');
        
        // Test table access
        await connection.query(`SELECT COUNT(*) as count FROM \`${table}\` LIMIT 1`);

        await connection.end();

        res.json({
          success: true,
          message: `MySQL connection successful using configuration ${configUsed}`,
          database,
          table
        });
      } catch (queryError) {
        await connection.end();
        throw queryError;
      }

    } catch (error: any) {
      logger.error('MySQL connection test failed:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'MySQL connection test failed'
      });
    }
  }

  /**
   * Get all products from MySQL via HTTP
   */
  static async getProducts(req: Request, res: Response): Promise<void> {
    // Validate sync token
    if (!(await SyncMySqlController.validateSyncToken(req))) {
      res.status(401).json({
        success: false,
        error: 'Invalid or missing sync token'
      });
      return;
    }

    try {
      const { host, port, user, password, database, table, limit = 1000 } = req.body as MySqlConnectionParams & { limit?: number };

      const connection = await SyncMySqlController.createConnection({ host, port, user, password, database });

      try {
        // Get available columns first
        const [columns] = await connection.query(
          'SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?',
          [database, table]
        ) as any[];

        const availableColumns = columns.map((col: any) => col.COLUMN_NAME);
        
        const requiredColumns = [
          'CODIGO', 'CODIGO_BARRAS', 'PRODUCTO', 'PVP', 'CATEGORIA', 'TIPO',
          'COSTO', 'IVA', 'NO_IVA', 'IRBP', 'ICE', 'ICE_VENTA', 'ICE_SI_NO',
          'CODIGO_PRODUCTO', 'CODIGO_PRODUCTO2', 'ACTUALIZADA', 'UNIDAD',
          'OBSERVACIONES', 'CLASE', 'CONTABILIZAR', 'CANTIDAD', 'CANTIDAD_ENTERA_SI_NO'
        ];

        const selectColumns = requiredColumns.filter(col => availableColumns.includes(col));
        
        if (selectColumns.length === 0) {
          selectColumns.push('CODIGO', 'PRODUCTO', 'PVP'); // Minimum required
        }

        const query = `
          SELECT ${selectColumns.map(col => `\`${col}\``).join(', ')}
          FROM \`${table}\`
          ORDER BY ${selectColumns.includes('CODIGO') ? '`CODIGO`' : selectColumns[0]}
          LIMIT ?
        `;

        const [rows] = await connection.query(query, [limit]) as any[];

        await connection.end();

        res.json({
          success: true,
          products: rows,
          count: rows.length,
          available_columns: availableColumns,
          selected_columns: selectColumns
        });

      } catch (queryError) {
        await connection.end();
        throw queryError;
      }

    } catch (error: any) {
      logger.error('Failed to get products via HTTP:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve products'
      });
    }
  }

  /**
   * Get products updated after specific date via HTTP
   */
  static async getUpdatedProducts(req: Request, res: Response): Promise<void> {
    // Validate sync token
    if (!(await SyncMySqlController.validateSyncToken(req))) {
      res.status(401).json({
        success: false,
        error: 'Invalid or missing sync token'
      });
      return;
    }

    try {
      const { host, port, user, password, database, table, updated_after } = req.body;

      const connection = await SyncMySqlController.createConnection({ host, port, user, password, database });

      try {
        const query = `
          SELECT * FROM \`${table}\`
          WHERE \`ACTUALIZADA\` > ?
          ORDER BY \`CODIGO\`
          LIMIT 1000
        `;

        const [rows] = await connection.query(query, [updated_after]) as any[];

        await connection.end();

        res.json({
          success: true,
          products: rows,
          count: rows.length
        });

      } catch (queryError) {
        await connection.end();
        throw queryError;
      }

    } catch (error: any) {
      logger.error('Failed to get updated products via HTTP:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve updated products'
      });
    }
  }

  /**
   * Get single product by code via HTTP
   */
  static async getProductByCode(req: Request, res: Response): Promise<void> {
    // Validate sync token
    if (!(await SyncMySqlController.validateSyncToken(req))) {
      res.status(401).json({
        success: false,
        error: 'Invalid or missing sync token'
      });
      return;
    }

    try {
      const { codigo } = req.params;
      const { host, port, user, password, database, table } = req.body;

      const connection = await SyncMySqlController.createConnection({ host, port, user, password, database });

      try {
        const query = `SELECT * FROM \`${table}\` WHERE \`CODIGO\` = ? LIMIT 1`;
        const [rows] = await connection.query(query, [codigo]) as any[];

        await connection.end();

        if (rows.length === 0) {
          res.status(404).json({
            success: false,
            error: 'Product not found'
          });
          return;
        }

        res.json({
          success: true,
          product: rows[0]
        });

      } catch (queryError) {
        await connection.end();
        throw queryError;
      }

    } catch (error: any) {
      logger.error('Failed to get product by code via HTTP:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve product'
      });
    }
  }

  /**
   * Get product count via HTTP
   */
  static async getProductCount(req: Request, res: Response): Promise<void> {
    // Validate sync token
    if (!(await SyncMySqlController.validateSyncToken(req))) {
      res.status(401).json({
        success: false,
        error: 'Invalid or missing sync token'
      });
      return;
    }

    try {
      const { host, port, user, password, database, table } = req.body;

      const connection = await SyncMySqlController.createConnection({ host, port, user, password, database });

      try {
        const query = `SELECT COUNT(*) as count FROM \`${table}\``;
        const [rows] = await connection.query(query) as any[];

        await connection.end();

        res.json({
          success: true,
          count: rows[0].count
        });

      } catch (queryError) {
        await connection.end();
        throw queryError;
      }

    } catch (error: any) {
      logger.error('Failed to get product count via HTTP:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get product count'
      });
    }
  }

  /**
   * Update product stock via HTTP
   */
  static async updateProductStock(req: Request, res: Response): Promise<void> {
    // Validate sync token
    if (!(await SyncMySqlController.validateSyncToken(req))) {
      res.status(401).json({
        success: false,
        error: 'Invalid or missing sync token'
      });
      return;
    }

    try {
      const { codigo } = req.params;
      const { host, port, user, password, database, table, new_stock } = req.body;

      const connection = await SyncMySqlController.createConnection({ host, port, user, password, database });

      try {
        const query = `
          UPDATE \`${table}\` 
          SET \`CANTIDAD\` = ?, \`ACTUALIZADA\` = NOW()
          WHERE \`CODIGO\` = ?
        `;
        
        const [result] = await connection.query(query, [new_stock, codigo]) as any[];

        await connection.end();

        const success = result.affectedRows > 0;

        res.json({
          success,
          affected_rows: result.affectedRows,
          codigo,
          new_stock
        });

      } catch (queryError) {
        await connection.end();
        throw queryError;
      }

    } catch (error: any) {
      logger.error('Failed to update product stock via HTTP:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update product stock'
      });
    }
  }

  /**
   * Helper method to create MySQL connection with fallback configurations
   */
  private static async createConnection(params: Omit<MySqlConnectionParams, 'table'>): Promise<mysql.Connection> {
    const { host, port, user, password, database } = params;

    const connectionConfigs = [
      {
        host,
        port: port || 3306,
        user,
        password,
        database,
        connectTimeout: 30000,
        acquireTimeout: 30000,
        timeout: 30000,
        ssl: false
      },
      {
        host,
        port: port || 3306,
        user,
        password,
        database,
        connectTimeout: 15000,
        acquireTimeout: 15000,
        timeout: 15000,
        ssl: false,
        supportBigNumbers: false,
        bigNumberStrings: false
      }
    ];

    for (let i = 0; i < connectionConfigs.length; i++) {
      try {
        const connection = await mysql.createConnection(connectionConfigs[i]);
        logger.info(`MySQL connection established using configuration ${i + 1}`);
        return connection;
      } catch (error) {
        logger.warn(`MySQL connection attempt ${i + 1} failed:`, error);
        if (i === connectionConfigs.length - 1) {
          throw error;
        }
      }
    }

    throw new Error('Unable to establish MySQL connection');
  }
}