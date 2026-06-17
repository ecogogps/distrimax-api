import express from 'express';
import { SyncMySqlController } from '../controllers/sync-mysql.controller';

const router = express.Router();

// No usar middleware de autenticación - validar token internamente en cada endpoint

/**
 * Test MySQL connection via HTTP
 * POST /api/sync/mysql/test
 */
router.post('/test', SyncMySqlController.testConnection);

/**
 * Get all products from MySQL via HTTP
 * POST /api/sync/mysql/products
 */
router.post('/products', SyncMySqlController.getProducts);

/**
 * Get products updated after specific date via HTTP
 * POST /api/sync/mysql/products/updated
 */
router.post('/products/updated', SyncMySqlController.getUpdatedProducts);

/**
 * Get single product by code via HTTP
 * POST /api/sync/mysql/products/:codigo
 */
router.post('/products/:codigo', SyncMySqlController.getProductByCode);

/**
 * Get product count via HTTP
 * POST /api/sync/mysql/products/count
 */
router.post('/products/count', SyncMySqlController.getProductCount);

/**
 * Update product stock via HTTP
 * PUT /api/sync/mysql/products/:codigo/stock
 */
router.put('/products/:codigo/stock', SyncMySqlController.updateProductStock);

export default router;