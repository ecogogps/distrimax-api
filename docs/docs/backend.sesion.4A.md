# Sesión 4A: Modelo y Gestión de Promociones
**Tablas requeridas:** `promotions`  
**API implementada:** Sección 3 (Promociones - Gestión básica)

## Archivos a crear:
- `backend/src/models/promotion.model.ts`: Modelo para representar promociones y sus atributos
- `backend/src/controllers/promotion.controller.ts`: Controlador para gestión de promociones
- `backend/src/routes/promotion.routes.ts`: Definición de rutas para endpoints de promociones
- `backend/src/services/promotion.service.ts`: Lógica de negocio para operaciones con promociones

## Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones con base de datos relacionadas con promociones
  - `backend/src/middlewares/error.middleware.ts`: Para manejo consistente de errores
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas de promociones
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas de administración de promociones
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para validar permisos de administración de promociones

## Checklist:
- [ ] Implementar modelo para promociones
- [ ] Desarrollar servicios básicos para gestión de promociones
- [ ] Implementar endpoints CRUD para promociones
- [ ] Añadir validación de permisos para operaciones administrativas
- [ ] Probar todos los endpoints de promociones
