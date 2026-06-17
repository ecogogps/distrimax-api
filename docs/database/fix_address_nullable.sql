-- Hacer address_id nullable para permitir pedidos con pickup_store
-- sin dirección requerida

-- Primero, temporalmente deshabilitar la foreign key constraint
ALTER TABLE orders DROP FOREIGN KEY orders_ibfk_2;

-- Hacer address_id nullable
ALTER TABLE orders MODIFY COLUMN address_id INT NULL;

-- Volver a crear la foreign key constraint pero permitiendo NULL
ALTER TABLE orders 
ADD CONSTRAINT orders_address_fk 
FOREIGN KEY (address_id) REFERENCES addresses(id);

-- Actualizar órdenes con address_id = 0 a NULL (si las hay)
UPDATE orders SET address_id = NULL WHERE address_id = 0;