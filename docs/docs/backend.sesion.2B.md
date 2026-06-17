# Sesión 2B: Administración de Usuarios
**Tablas requeridas:** `users`, `roles`  
**API implementada:** Sección 1 (Administración de Usuarios)

## Archivos a crear:
- `backend/src/controllers/user.controller.ts`: Controlador para operaciones CRUD de usuarios
- `backend/src/routes/user.routes.ts`: Definición de rutas para la gestión de usuarios
- `backend/src/services/user.service.ts`: Lógica de negocio para operaciones con usuarios

## Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para realizar operaciones de base de datos con usuarios
  - `backend/src/middlewares/error.middleware.ts`: Para manejo consistente de errores
  - `backend/src/utils/logger.ts`: Para registrar operaciones importantes de administración
  - `backend/src/routes/index.ts`: Para registrar las nuevas rutas de administración de usuarios
- Sesión 2AA:
  - `backend/src/models/user.model.ts`: Para operaciones CRUD con usuarios
  - `backend/src/models/role.model.ts`: Para validar y asignar roles a usuarios
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas de administración
  - `backend/src/utils/password.ts`: Para gestionar cambios de contraseña de usuarios

## Checklist:
- [x] Implementar endpoints de administración de usuarios (solo admin)
- [x] Desarrollar funcionalidad para listar todos los usuarios
- [x] Implementar filtrado y paginación de usuarios
- [x] Desarrollar endpoints para ver detalles de usuarios específicos
- [x] Implementar funcionalidad para actualizar usuarios
- [x] Implementar funcionalidad para desactivar/activar usuarios
- [x] Añadir validación de permisos para operaciones administrativas
- [x] Probar todos los endpoints de administración de usuarios
