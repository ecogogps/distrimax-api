# Sesión 3B: Gestión de Productos
**Tablas requeridas:** `products`  
**API implementada:** Sección 2 (Productos)

## Archivos a crear:
- `backend/src/models/product.model.ts`: Modelo para productos con métodos para gestión de inventario
- `backend/src/controllers/product.controller.ts`: Controlador para operaciones CRUD de productos
- `backend/src/routes/product.routes.ts`: Definición de rutas para endpoints de productos
- `backend/src/services/product.service.ts`: Lógica de negocio para gestión de productos e inventario

## Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para realizar operaciones de base de datos con productos
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en operaciones de productos
  - `backend/src/utils/logger.ts`: Para registrar operaciones importantes como creación/eliminación de productos
  - `backend/src/routes/index.ts`: Para integrar nuevas rutas de productos
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas de administración de productos
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para asociar productos creados con usuarios administradores
- Sesión 3A:
  - `backend/src/models/category.model.ts`: Para relacionar productos con sus categorías
  - `backend/src/services/category.service.ts`: Para validar la existencia de categorías

## Checklist:
- [x] Implementar modelo para productos
- [x] Desarrollar servicios para gestión de productos
- [x] Implementar endpoints CRUD para productos
- [x] Implementar funcionabilidad de gestión de inventario
- [x] Añadir validación de permisos para operaciones administrativas
- [x] Probar todos los endpoints de productos
