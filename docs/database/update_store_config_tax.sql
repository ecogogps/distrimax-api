-- Agregar configuración de impuestos al sistema
-- Ejecutar este script para agregar la configuración de tasa de impuestos

INSERT INTO store_config (config_key, config_value, description) VALUES
('tax_rate', '0.19', 'Tasa de impuesto aplicada a los pedidos (ejemplo: 0.19 = 19%, 0.15 = 15%)')
ON DUPLICATE KEY UPDATE 
  config_value = VALUES(config_value),
  description = VALUES(description);

-- Agregar configuración para habilitar/deshabilitar impuestos
INSERT INTO store_config (config_key, config_value, description) VALUES
('tax_enabled', '1', 'Habilitar o deshabilitar el cálculo de impuestos (1 = habilitado, 0 = deshabilitado)')
ON DUPLICATE KEY UPDATE 
  config_value = VALUES(config_value),
  description = VALUES(description);

-- Agregar nombre del impuesto para mostrar en la interfaz
INSERT INTO store_config (config_key, config_value, description) VALUES
('tax_name', 'IVA', 'Nombre del impuesto que se mostrará en las facturas y recibos')
ON DUPLICATE KEY UPDATE 
  config_value = VALUES(config_value),
  description = VALUES(description);