-- Configuración de la tienda física
-- Esta tabla guarda configuraciones generales del sistema

CREATE TABLE IF NOT EXISTS store_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  config_key VARCHAR(100) NOT NULL UNIQUE,
  config_value TEXT,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insertar configuración de dirección de tienda física
INSERT INTO store_config (config_key, config_value, description) VALUES
('store_physical_address', 'Av. Principal 123, Centro, Ciudad', 'Dirección física de la tienda para recoger pedidos')
ON DUPLICATE KEY UPDATE config_value=VALUES(config_value);