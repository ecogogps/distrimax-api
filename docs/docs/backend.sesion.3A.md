# Sesión 3A: Gestión de Categorías
**Tablas requeridas:** `categories`  
**API implementada:** Sección 2 (Categorías)

## Archivos a crear:
- `backend/src/models/category.model.ts`: Modelo para representar categorías de productos y sus operaciones
- `backend/src/controllers/category.controller.ts`: Controlador para manejar operaciones CRUD de categorías
- `backend/src/routes/category.routes.ts`: Definición de rutas para endpoints de categorías
- `backend/src/services/category.service.ts`: Lógica de negocio para operaciones con categorías
- `backend/src/middlewares/upload.middleware.ts`: Middleware para gestionar la carga de imágenes de categorías

## Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para realizar operaciones de base de datos con categorías
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en operaciones de categorías
  - `backend/src/utils/logger.ts`: Para registrar operaciones importantes como creación/eliminación de categorías
  - `backend/src/routes/index.ts`: Para integrar nuevas rutas de categorías
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas de administración de categorías

## Checklist:
- [x] Implementar modelo para categorías
- [x] Crear middleware para carga de imágenes de categorías
- [x] Desarrollar servicios para gestión de categorías
- [x] Implementar endpoints CRUD para categorías
- [x] Implementar endpoint para listar productos por categoría
- [x] Añadir validación de permisos para operaciones administrativas
- [x] Probar todos los endpoints de categorías
