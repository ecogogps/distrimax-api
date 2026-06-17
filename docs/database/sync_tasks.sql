-- Configuraciones MySQL para cada organización/cliente
CREATE TABLE IF NOT EXISTS sync_mysql_configs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL COMMENT 'Nombre descriptivo de la configuración',
  host VARCHAR(255) NOT NULL COMMENT 'Host del servidor MySQL',
  port INT DEFAULT 3306 COMMENT 'Puerto del servidor MySQL',
  user VARCHAR(100) NOT NULL COMMENT 'Usuario de MySQL',
  password VARCHAR(255) NOT NULL COMMENT 'Contraseña encriptada de MySQL',
  database_name VARCHAR(100) NOT NULL COMMENT 'Nombre de la base de datos',
  table_name VARCHAR(100) DEFAULT 'productos' COMMENT 'Nombre de la tabla principal',
  is_active BOOLEAN DEFAULT TRUE COMMENT 'Si la configuración está activa',
  created_by INT NOT NULL COMMENT 'ID del usuario que creó la configuración',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_is_active (is_active),
  INDEX idx_created_by (created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tareas de sincronización pendientes
CREATE TABLE IF NOT EXISTS sync_tasks (
  id VARCHAR(36) PRIMARY KEY COMMENT 'UUID de la tarea',
  mysql_config_id INT NOT NULL COMMENT 'ID de la configuración MySQL',
  type ENUM('query', 'execute', 'bulk_insert', 'bulk_update') NOT NULL COMMENT 'Tipo de operación',
  query_sql TEXT COMMENT 'Query SQL a ejecutar',
  task_data JSON COMMENT 'Datos para operaciones bulk',
  parameters JSON COMMENT 'Parámetros para el query',
  status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending' COMMENT 'Estado de la tarea',
  error_message TEXT COMMENT 'Mensaje de error si falló',
  rows_affected INT COMMENT 'Filas afectadas por la operación',
  result_data JSON COMMENT 'Datos resultado (para queries SELECT)',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  executed_at DATETIME COMMENT 'Cuando se empezó a ejecutar',
  completed_at DATETIME COMMENT 'Cuando se completó',
  
  FOREIGN KEY (mysql_config_id) REFERENCES sync_mysql_configs(id) ON DELETE CASCADE,
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_mysql_config_id (mysql_config_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Configuración de sincronización automática
CREATE TABLE IF NOT EXISTS sync_schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mysql_config_id INT NOT NULL COMMENT 'ID de la configuración MySQL',
  name VARCHAR(100) NOT NULL COMMENT 'Nombre descriptivo de la sincronización',
  sync_type ENUM('products_full', 'products_incremental', 'stock_update', 'custom_query') NOT NULL COMMENT 'Tipo de sincronización',
  is_active BOOLEAN DEFAULT TRUE COMMENT 'Si la sincronización está activa',
  frequency_minutes INT DEFAULT 60 COMMENT 'Frecuencia en minutos',
  custom_query TEXT COMMENT 'Query personalizado para sync_type=custom_query',
  last_run_at DATETIME COMMENT 'Última ejecución',
  next_run_at DATETIME COMMENT 'Próxima ejecución programada',
  created_by INT NOT NULL COMMENT 'ID del usuario que creó la programación',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (mysql_config_id) REFERENCES sync_mysql_configs(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_is_active (is_active),
  INDEX idx_next_run_at (next_run_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Logs detallados de ejecución de tareas (extendido de sync_logs)
CREATE TABLE IF NOT EXISTS sync_task_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  task_id VARCHAR(36) NOT NULL COMMENT 'ID de la tarea',
  mysql_config_id INT NOT NULL COMMENT 'ID de la configuración MySQL',
  schedule_id INT NULL COMMENT 'ID de la programación (si es automática)',
  sync_type VARCHAR(50) NOT NULL COMMENT 'Tipo de sincronización',
  operation_type ENUM('query', 'execute', 'bulk_insert', 'bulk_update') NOT NULL,
  total_items INT DEFAULT 0 COMMENT 'Total de elementos procesados',
  successful_items INT DEFAULT 0 COMMENT 'Elementos procesados exitosamente',
  failed_items INT DEFAULT 0 COMMENT 'Elementos que fallaron',
  error_message TEXT NULL COMMENT 'Mensaje de error si falló',
  started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  duration_ms INT NULL COMMENT 'Duración en milisegundos',
  
  FOREIGN KEY (task_id) REFERENCES sync_tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (mysql_config_id) REFERENCES sync_mysql_configs(id) ON DELETE CASCADE,
  FOREIGN KEY (schedule_id) REFERENCES sync_schedules(id) ON DELETE SET NULL,
  INDEX idx_task_id (task_id),
  INDEX idx_mysql_config_id (mysql_config_id),
  INDEX idx_schedule_id (schedule_id),
  INDEX idx_started_at (started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;