# Sesión 6: Sistema de Pedidos
**Tablas requeridas:** `orders`, `order_details`, `order_statuses`  
**API implementada:** Sección 4 (Pedidos)

## Archivos a crear:
- `backend/src/models/order.model.ts`: Modelo para representar pedidos y sus estados
- `backend/src/models/order-detail.model.ts`: Modelo para detalles/líneas individuales en un pedido
- `backend/src/models/order-status.model.ts`: Modelo para representar estados posibles de un pedido
- `backend/src/controllers/order.controller.ts`: Controlador para gestión de pedidos
- `backend/src/routes/order.routes.ts`: Definición de rutas para endpoints de pedidos
- `backend/src/services/order.service.ts`: Lógica de negocio para operaciones con pedidos

## Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones con base de datos relacionadas con pedidos
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en transacciones de pedidos
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas de pedidos
  - `backend/src/utils/logger.ts`: Para registro de eventos críticos en pedidos
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para autenticar usuarios en operaciones de pedidos
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para asociar pedidos con usuarios específicos
- Sesión 3B:
  - `backend/src/models/product.model.ts`: Para verificar productos y actualizar inventario
  - `backend/src/services/product.service.ts`: Para validar disponibilidad de productos
- Sesión 5:
  - `backend/src/models/address.model.ts`: Para asociar direcciones de entrega con pedidos
  - `backend/src/models/payment-method.model.ts`: Para registrar método de pago de cada pedido
  - `backend/src/services/address.service.ts`: Para validar dirección de entrega

## Checklist:
- [ ] Implementar modelos para pedidos, detalles de pedidos y estados
- [ ] Desarrollar servicios para gestión completa de pedidos
- [ ] Implementar endpoints CRUD para pedidos
- [ ] Implementar endpoint para actualizar estado de pedidos
- [ ] Implementar endpoint para obtener detalles de un pedido
- [ ] Implementar endpoint para listar estados de pedidos
- [ ] Añadir lógica para verificar disponibilidad de productos
- [ ] Añadir validación de permisos para operaciones administrativas
- [ ] Probar todos los endpoints de pedidos
