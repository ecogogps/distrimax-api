-- ============================================
-- Script de actualización de base de datos
-- Cambios del commit: Implementación de métodos de entrega y zonas de envío
-- ============================================

-- 1. Crear tabla de zonas de envío
CREATE TABLE IF NOT EXISTS shipping_zones (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  delivery_time VARCHAR(50) NOT NULL,
  is_cantonal_head BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insertar datos iniciales de zonas
INSERT INTO shipping_zones (name, price, delivery_time, is_cantonal_head) VALUES
('Dentro de cabecera cantonal', 2.00, 'Max 1 hora aprox', TRUE),
('Afuera de cabecera cantonal', 4.00, 'Max 2 horas aprox', FALSE)
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 2. Crear tabla de configuración de tienda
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

-- 3. Actualizar tabla de órdenes
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS delivery_method ENUM('pickup_store', 'home_delivery') DEFAULT 'home_delivery',
ADD COLUMN IF NOT EXISTS shipping_zone_id INT,
ADD COLUMN IF NOT EXISTS store_address TEXT;

-- Agregar foreign key para shipping_zone_id (solo si no existe)
SELECT COUNT(*) INTO @exist FROM information_schema.table_constraints 
WHERE constraint_schema = DATABASE() 
AND constraint_name = 'orders_shipping_zone_fk' 
AND table_name = 'orders';

SET @query = IF(@exist > 0, 'SELECT 1', 
'ALTER TABLE orders ADD CONSTRAINT orders_shipping_zone_fk FOREIGN KEY (shipping_zone_id) REFERENCES shipping_zones(id)');
PREPARE stmt FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Actualizar órdenes existentes (asignar método por defecto)
UPDATE orders SET delivery_method = 'home_delivery' WHERE delivery_method IS NULL;

-- 4. Actualizar tabla de estados de órdenes
ALTER TABLE order_statuses 
ADD COLUMN IF NOT EXISTS applies_to_pickup BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS applies_to_delivery BOOLEAN DEFAULT TRUE;

-- Configurar qué estados aplican para cada tipo de entrega
UPDATE order_statuses SET applies_to_pickup = TRUE, applies_to_delivery = TRUE WHERE name = 'Pendiente';
UPDATE order_statuses SET applies_to_pickup = FALSE, applies_to_delivery = TRUE WHERE name = 'En camino';
UPDATE order_statuses SET applies_to_pickup = TRUE, applies_to_delivery = TRUE WHERE name = 'Entregado';
UPDATE order_statuses SET applies_to_pickup = TRUE, applies_to_delivery = TRUE WHERE name = 'Cancelado';

-- Agregar estado específico para pickup si no existe
INSERT IGNORE INTO order_statuses (name, description, applies_to_pickup, applies_to_delivery) 
VALUES ('Listo para recoger', 'El pedido está listo para ser recogido en tienda', TRUE, FALSE);

-- 5. Actualizar tabla de métodos de pago
ALTER TABLE payment_methods 
ADD COLUMN IF NOT EXISTS is_cash_on_delivery BOOLEAN DEFAULT FALSE;

-- Marcar efectivo y transferencia como contraentrega
UPDATE payment_methods 
SET is_cash_on_delivery = TRUE 
WHERE name IN ('Efectivo', 'Transferencia', 'Cash', 'Transfer');

-- ============================================
-- Fin del script de actualización
-- ============================================