# Sesión 9: Integración con Sistema Contable
**Tablas requeridas:** `products`, `orders`  
**API implementada:** Sección 9 (Integración con Sistema Contable)

## Archivos a crear:
- `backend/src/controllers/sync.controller.ts`: Controlador para operaciones de sincronización
- `backend/src/routes/sync.routes.ts`: Definición de rutas para endpoints de sincronización
- `backend/src/services/sync.service.ts`: Lógica de negocio para sincronización con sistema externo
- `backend/src/utils/accounting-system-api.ts`: Cliente para consumir API del sistema contable externo

## Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones de sincronización con base de datos
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en sincronización
  - `backend/src/utils/logger.ts`: Para registro detallado de operaciones de sincronización
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas de sincronización
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas de sincronización (solo admin)
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para asociar operaciones de sincronización con usuarios admin
- Sesión 3B:
  - `backend/src/models/product.model.ts`: Para sincronizar productos con sistema contable
  - `backend/src/services/product.service.ts`: Para actualizar información de productos tras sincronización
- Sesión 6:
  - `backend/src/models/order.model.ts`: Para sincronizar pedidos con sistema contable
  - `backend/src/services/order.service.ts`: Para actualizar estados de pedidos tras sincronización

## Checklist:
- [ ] Implementar cliente para API del sistema contable
- [ ] Desarrollar servicios para sincronización de datos
- [ ] Implementar endpoint para sincronizar productos
- [ ] Implementar endpoint para enviar pedidos al sistema contable
- [ ] Implementar endpoint para verificar estado de sincronización
- [ ] Añadir manejo de errores para problemas de comunicación con sistema externo
- [ ] Implementar sistema de reintentos para sincronizaciones fallidas
- [ ] Probar todos los endpoints de sincronización
