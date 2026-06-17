-- Agregar campos de método de entrega a órdenes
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