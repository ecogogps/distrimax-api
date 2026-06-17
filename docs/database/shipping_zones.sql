-- Crear tabla de zonas de envío
CREATE TABLE IF NOT EXISTS shipping_zones (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  delivery_time VARCHAR(50) NOT NULL,
  is_cantonal_head BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insertar datos iniciales
INSERT INTO shipping_zones (name, price, delivery_time, is_cantonal_head) VALUES
('Dentro de cabecera cantonal', 2.00, 'Max 1 hora aprox', TRUE),
('Afuera de cabecera cantonal', 4.00, 'Max 2 horas aprox', FALSE)
ON DUPLICATE KEY UPDATE name=VALUES(name);