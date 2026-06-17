# Sesión 2AA: Autenticación Base y Modelos de Usuario
**Tablas requeridas:** `users`, `roles`  
**API implementada:** Sección 1 (Autenticación - Login y Registro)

## Archivos a crear:
- `backend/src/models/user.model.ts`: Modelo que representa la estructura de un usuario y sus métodos relacionados
- `backend/src/models/role.model.ts`: Modelo para manejar roles y permisos de usuarios
- `backend/src/controllers/auth.controller.ts`: Controlador para endpoints de login y registro
- `backend/src/routes/auth.routes.ts`: Definición de rutas para endpoints de autenticación básica
- `backend/src/services/auth.service.ts`: Lógica de negocio relacionada con autenticación básica
- `backend/src/middlewares/auth.middleware.ts`: Middleware para validar tokens JWT y proteger rutas
- `backend/src/utils/token.ts`: Utilidad para generar y verificar tokens JWT
- `backend/src/utils/password.ts`: Utilidad para hashear y verificar contraseñas

## Dependencias de otras sesiones:
- Sesión 1: 
  - `backend/src/config/database.ts`: Para establecer conexiones con la base de datos para operaciones de usuarios
  - `backend/src/middlewares/error.middleware.ts`: Para manejo consistente de errores en autenticación
  - `backend/src/utils/logger.ts`: Para registrar intentos de login y otras operaciones críticas
  - `backend/src/routes/index.ts`: Para registrar las nuevas rutas de autenticación
  - `backend/src/index.ts`: Para integrar los nuevos componentes con la aplicación principal

## Checklist:
- [x] Implementar modelos para users y roles
- [x] Crear middleware de autenticación JWT
- [x] Desarrollar utilidad para hashing y verificación de contraseñas
- [x] Implementar generación y validación de tokens JWT
- [x] Desarrollar endpoint de registro de usuarios
- [x] Desarrollar endpoint de inicio de sesión
- [x] Desarrollar endpoint de cierre de sesión
- [x] Probar flujos básicos de login y registro
