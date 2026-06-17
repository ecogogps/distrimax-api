# Sesión 2AB: Gestión de Perfil y Recuperación de Contraseña
**Tablas requeridas:** `users`, `roles`  
**API implementada:** Sección 1 (Perfil de Usuario y Recuperación de Contraseña)

## Archivos a crear:
- `backend/src/controllers/profile.controller.ts`: Controlador para gestión del perfil de usuario
- `backend/src/routes/profile.routes.ts`: Definición de rutas para endpoints de perfil
- `backend/src/services/profile.service.ts`: Lógica de negocio para operaciones con perfiles de usuario
- `backend/src/services/recovery.service.ts`: Lógica de negocio para recuperación de contraseña

## Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones con base de datos de usuarios
  - `backend/src/middlewares/error.middleware.ts`: Para manejo consistente de errores
  - `backend/src/utils/logger.ts`: Para registro de operaciones de perfil y recuperación
  - `backend/src/routes/index.ts`: Para registrar las nuevas rutas
- Sesión 2AA:
  - `backend/src/models/user.model.ts`: Para operaciones con datos de usuarios
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas de perfil
  - `backend/src/utils/password.ts`: Para actualización y reseteo de contraseñas
  - `backend/src/utils/token.ts`: Para tokens de recuperación de contraseña

## Checklist:
- [x] Desarrollar endpoints para ver perfil de usuario
- [x] Desarrollar endpoints para actualizar perfil de usuario
- [x] Implementar servicio de recuperación de contraseña
- [x] Desarrollar endpoint para solicitar recuperación de contraseña
- [x] Desarrollar endpoint para restablecer contraseña con token
- [x] Implementar generación y validación de tokens de recuperación
- [x] Probar flujos de gestión de perfil
- [x] Probar flujos de recuperación de contraseña
