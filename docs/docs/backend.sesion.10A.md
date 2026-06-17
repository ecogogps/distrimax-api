# Sesión 10A: Implementación de Servicios de Estadísticas
**Tablas requeridas:** `orders`, `order_details`, `products`, `users`  
**API implementada:** Sección 10 (Estadísticas - API de Ventas y Productos)

## Archivos a crear:
- `backend/src/services/stats.service.ts`: Lógica de negocio para generar estadísticas y métricas
- `backend/src/controllers/stats.controller.ts`: Controlador para endpoints de estadísticas básicas
- `backend/src/routes/stats.routes.ts`: Definición de rutas para endpoints de estadísticas

## Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones de consulta complejas para estadísticas
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en generación de estadísticas
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas de estadísticas
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas de estadísticas (solo admin)
- Sesión 3B:
  - `backend/src/models/product.model.ts`: Para estadísticas de productos más vendidos
- Sesión 6:
  - `backend/src/models/order.model.ts`: Para estadísticas de ventas y pedidos
  - `backend/src/models/order-detail.model.ts`: Para análisis detallado de productos vendidos

## Checklist:
- [ ] Implementar servicio base para generación de estadísticas
- [ ] Desarrollar helpers para filtrado por periodos (día, semana, mes, año)
- [ ] Implementar endpoint para estadísticas de ventas
- [ ] Implementar endpoint para estadísticas de productos
- [ ] Añadir validación de permisos administrativos
- [ ] Implementar filtros por rangos de fechas
- [ ] Optimizar consultas para rendimiento con grandes volúmenes de datos
- [ ] Integrar las rutas de estadísticas al router principal
- [ ] Probar los endpoints de estadísticas de ventas y productos
