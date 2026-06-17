-- Tabla para almacenar tokens de sincronización
CREATE TABLE IF NOT EXISTS sync_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL COMMENT 'Nombre descriptivo del token',
  token VARCHAR(255) NOT NULL UNIQUE COMMENT 'Token de sincronización generado',
  is_active BOOLEAN DEFAULT TRUE COMMENT 'Si el token está activo',
  created_by INT NOT NULL COMMENT 'ID del usuario que creó el token',
  last_used_at DATETIME NULL COMMENT 'Última vez que se usó el token',
  expires_at DATETIME NULL COMMENT 'Fecha de expiración del token (NULL = sin expiración)',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_token (token),
  INDEX idx_is_active (is_active),
  INDEX idx_expires_at (expires_at),
  INDEX idx_created_by (created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Agregar campos adicionales a la tabla de productos para soporte de sincronización
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS external_code VARCHAR(50) NULL COMMENT 'Código externo del sistema contable',
ADD COLUMN IF NOT EXISTS barcode VARCHAR(100) NULL COMMENT 'Código de barras del producto',
ADD COLUMN IF NOT EXISTS cost DECIMAL(10,2) NULL COMMENT 'Costo del producto',
ADD COLUMN IF NOT EXISTS tax_rate DECIMAL(5,2) DEFAULT 12.00 COMMENT 'Tasa de impuesto',
ADD COLUMN IF NOT EXISTS unit VARCHAR(20) DEFAULT 'UNIDAD' COMMENT 'Unidad de medida',
ADD COLUMN IF NOT EXISTS notes TEXT NULL COMMENT 'Notas adicionales del producto',
ADD COLUMN IF NOT EXISTS sync_source VARCHAR(20) DEFAULT 'manual' COMMENT 'Fuente de sincronización (manual, accounting)',
ADD INDEX idx_external_code (external_code),
ADD INDEX idx_barcode (barcode),
ADD INDEX idx_sync_source (sync_source);

-- Tabla opcional para logs de sincronización (para futuras implementaciones)
CREATE TABLE IF NOT EXISTS sync_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  token_id INT NOT NULL,
  sync_type ENUM('products', 'orders', 'stock') NOT NULL,
  operation ENUM('create', 'update', 'delete', 'bulk') NOT NULL,
  total_items INT DEFAULT 0,
  successful_items INT DEFAULT 0,
  failed_items INT DEFAULT 0,
  error_message TEXT NULL,
  started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  duration_ms INT NULL,
  
  FOREIGN KEY (token_id) REFERENCES sync_tokens(id) ON DELETE CASCADE,
  INDEX idx_token_id (token_id),
  INDEX idx_sync_type (sync_type),
  INDEX idx_started_at (started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;