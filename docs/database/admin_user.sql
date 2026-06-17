-- Script para agregar un usuario administrador predeterminado
-- Se recomienda cambiar la contraseña por razones de seguridad

-- Verificar si ya existe un usuario con el correo admin@distrimax.com
INSERT INTO users (role_id, email, password, first_name, last_name, phone, is_active)
SELECT 1, 'admin@distrimax.com', '$2a$10$.gx9F5HaiTHseryKBbqf5OiOsOqYxESYlHy6KFuSN4dJY0odJHt9u', 'Admin', 'User', '+573001234567', TRUE
FROM dual
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE email = 'admin@distrimax.com'
);

-- Nota: La contraseña hasheada corresponde a 'admin123' usando bcrypt
-- Se recomienda cambiar esta contraseña inmediatamente en un entorno de producción
