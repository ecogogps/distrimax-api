-- Agregar campo para indicar si es contraentrega
ALTER TABLE payment_methods 
ADD COLUMN IF NOT EXISTS is_cash_on_delivery BOOLEAN DEFAULT FALSE;

-- Marcar efectivo y transferencia como contraentrega
UPDATE payment_methods 
SET is_cash_on_delivery = TRUE 
WHERE name IN ('Efectivo', 'Transferencia', 'Cash', 'Transfer');