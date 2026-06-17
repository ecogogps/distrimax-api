CREATE TABLE order_statuses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO order_statuses (name, description) VALUES 
  ('pending', 'Order created but not confirmed'),
  ('confirmed', 'Order confirmed'),
  ('in_transit', 'Order in transit'),
  ('delivered', 'Order delivered'),
  ('cancelled', 'Order cancelled');
