CREATE TABLE product_promotions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  promotion_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (promotion_id) REFERENCES promotions(id),
  UNIQUE KEY unique_product_promotion (product_id, promotion_id)
);
