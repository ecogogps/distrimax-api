# Sesión 8: Sistema de Notificaciones
**Tablas requeridas:** `notifications`  
**API implementada:** Sección 8 (Notificaciones)

## Archivos a crear:
- `backend/src/models/notification.model.ts`: Modelo para representar notificaciones de usuarios
- `backend/src/controllers/notification.controller.ts`: Controlador para gestión de notificaciones
- `backend/src/routes/notification.routes.ts`: Definición de rutas para endpoints de notificaciones
- `backend/src/services/notification.service.ts`: Lógica de negocio para operaciones con notificaciones
- `backend/src/utils/push-notification.ts`: Utilidad para enviar notificaciones push a dispositivos

## Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones con la tabla de notificaciones
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en notificaciones
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas de notificaciones
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para autenticar usuarios al acceder a sus notificaciones
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para asociar notificaciones con usuarios específicos
- Sesión 6:
  - `backend/src/models/order.model.ts`: Para generar notificaciones basadas en cambios de estado de pedidos
  - `backend/src/models/order-status.model.ts`: Para identificar cambios de estado que generan notificaciones

## Checklist:
- [ ] Implementar modelo para notificaciones
- [ ] Desarrollar servicios para gestión de notificaciones
- [ ] Implementar endpoints para obtener notificaciones del usuario
- [ ] Implementar endpoints para marcar notificaciones como leídas
- [ ] Implementar endpoint para eliminar notificaciones
- [ ] Implementar endpoints para creación administrativa de notificaciones
- [ ] Configurar sistema de notificaciones push
- [ ] Integrar notificaciones con cambios de estado en pedidos
- [ ] Probar todos los endpoints de notificaciones
