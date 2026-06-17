# Distrimax REST API Documentation

Este documento describe todos los endpoints disponibles para la comunicación entre el backend, el panel administrativo web y la aplicación móvil.

## 1. Autenticación y Usuarios

### Endpoints:
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar nuevo usuario cliente
- `POST /api/auth/logout` - Cerrar sesión
- `POST /api/auth/forgot-password` - Solicitud de recuperación de contraseña
- `POST /api/auth/reset-password` - Restablecer contraseña
- `GET /api/auth/profile` - Obtener perfil de usuario actual
- `PUT /api/auth/profile` - Actualizar perfil de usuario
- `GET /api/users` - Listar usuarios (admin/assistant)
- `GET /api/users/:id` - Obtener detalles de usuario específico
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Desactivar usuario

**Tablas requeridas:** `users`, `roles`

## 2. Productos y Categorías

### Endpoints:
- `GET /api/products` - Listar productos
- `GET /api/products/:id` - Obtener detalle de producto
- `POST /api/products` - Crear nuevo producto (admin/assistant)
- `PUT /api/products/:id` - Actualizar producto (admin/assistant)
- `DELETE /api/products/:id` - Eliminar/desactivar producto (admin/assistant)
- `GET /api/categories` - Listar categorías
- `GET /api/categories/:id` - Obtener detalle de categoría
- `GET /api/categories/:id/products` - Listar productos por categoría
- `POST /api/categories` - Crear categoría (admin/assistant)
- `PUT /api/categories/:id` - Actualizar categoría (admin/assistant)
- `DELETE /api/categories/:id` - Eliminar categoría (admin/assistant)

**Tablas requeridas:** `products`, `categories`

## 3. Promociones

### Endpoints:
- `GET /api/promotions` - Listar promociones activas
- `GET /api/promotions/:id` - Obtener detalle de promoción
- `POST /api/promotions` - Crear promoción (admin/assistant)
- `PUT /api/promotions/:id` - Actualizar promoción (admin/assistant)
- `DELETE /api/promotions/:id` - Eliminar promoción (admin/assistant)
- `POST /api/promotions/:id/products` - Asignar producto a promoción
- `DELETE /api/promotions/:id/products/:productId` - Eliminar producto de promoción
- `GET /api/products/:id/promotions` - Ver promociones de un producto

**Tablas requeridas:** `promotions`, `products`, `product_promotions`

## 4. Pedidos

### Endpoints:
- `GET /api/orders` - Listar pedidos existentes
- `GET /api/orders/:id` - Obtener información detallada de un pedido
- `POST /api/orders` - Crear un nuevo pedido
- `PUT /api/orders/:id` - Actualizar información de un pedido existente
- `PUT /api/orders/:id/status` - Actualizar específicamente el estado de un pedido
- `GET /api/orders/statuses` - Obtener lista de todos los posibles estados de pedidos
- `GET /api/orders/:id/details` - Obtener lista detallada de productos dentro de un pedido

**Tablas requeridas:** `orders`, `order_details`, `order_statuses`, `products`

## 5. Direcciones

### Endpoints:
- `GET /api/addresses` - Listar direcciones del usuario actual
- `GET /api/addresses/:id` - Obtener información detallada de una dirección
- `POST /api/addresses` - Crear una nueva dirección
- `PUT /api/addresses/:id` - Actualizar una dirección existente
- `DELETE /api/addresses/:id` - Eliminar una dirección existente
- `PUT /api/addresses/:id/default` - Establecer dirección como predeterminada

**Tablas requeridas:** `addresses`, `users`

## 6. Métodos de Pago

### Endpoints:
- `GET /api/payment-methods` - Listar todos los métodos de pago disponibles
- `GET /api/payment-methods/:id` - Obtener información detallada de un método de pago

**Tablas requeridas:** `payment_methods`

## 7. Carrito de Compras

### Endpoints:
- `GET /api/cart` - Obtener contenido actual del carrito
- `POST /api/cart/items` - Añadir producto al carrito 
- `PUT /api/cart/items/:productId` - Actualizar cantidad de producto en carrito
- `DELETE /api/cart/items/:productId` - Eliminar producto del carrito
- `DELETE /api/cart` - Vaciar carrito
- `POST /api/cart/checkout` - Procesar compra (convertir carrito en orden)

**Tablas requeridas:** (Carrito implementado en sesión o memoria, eventualmente: `products`, `orders`, `order_details`)

## 8. Notificaciones

### Endpoints:
- `GET /api/notifications` - Obtener notificaciones del usuario actual
- `PUT /api/notifications/:id/read` - Marcar notificación como leída
- `PUT /api/notifications/read-all` - Marcar todas las notificaciones como leídas
- `DELETE /api/notifications/:id` - Eliminar notificación
- `POST /api/notifications` - Crear notificación (admin/assistant)

**Tablas requeridas:** `notifications`

## 9. Integración con Sistema Contable

### Endpoints:
- `GET /api/sync/products` - Sincronizar productos con sistema contable
- `POST /api/sync/orders` - Enviar pedidos al sistema contable
- `GET /api/sync/status` - Verificar estado de sincronización

**Tablas requeridas:** `products`, `orders`

## 10. Estadísticas y Dashboard (Admin)

### Endpoints:
- `GET /api/stats/sales` - Obtener estadísticas de ventas
- `GET /api/stats/products` - Obtener estadísticas de productos
- `GET /api/stats/customers` - Obtener estadísticas de clientes
- `GET /api/stats/overview` - Obtener resumen general para dashboard

**Tablas requeridas:** `orders`, `order_details`, `products`, `users`
