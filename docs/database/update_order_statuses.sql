-- Actualizar estados de órdenes con contexto de método de entrega
-- Agregar campos para diferenciar estados según tipo de entrega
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