-- Script para cargar el esquema de órdenes y sus dependencias
-- Orden basado en el archivo dependencias.sql

-- 1. Tablas sin dependencias
SOURCE roles.sql;
SOURCE payment_methods.sql;
SOURCE order_statuses.sql;
SOURCE categories.sql;
SOURCE promotions.sql;

-- 2. Tabla que depende de roles
SOURCE users.sql;
SOURCE admin_user.sql;

-- 3. Tablas que dependen de users
SOURCE addresses.sql;
SOURCE notifications.sql;

-- 4. Tabla que depende de categories
SOURCE products.sql;

-- 5. Tabla que depende de products y promotions
SOURCE product_promotions.sql;

-- 6. Tabla que depende de users, addresses, payment_methods y order_statuses
SOURCE orders.sql;

-- 7. Tabla que depende de orders y products
SOURCE order_details.sql;
