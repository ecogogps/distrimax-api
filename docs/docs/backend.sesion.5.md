# Sesión 5: Direcciones y Métodos de Pago
**Tablas requeridas:** `addresses`, `payment_methods`  
**API implementada:** Sección 5 (Direcciones) y Sección 6 (Métodos de Pago)

## Archivos a crear:
- `backend/src/models/address.model.ts`: Modelo para direcciones de entrega de los usuarios
- `backend/src/models/payment-method.model.ts`: Modelo para los métodos de pago disponibles
- `backend/src/controllers/address.controller.ts`: Controlador para gestión de direcciones de usuarios
- `backend/src/controllers/payment-method.controller.ts`: Controlador para gestionar métodos de pago
- `backend/src/routes/address.routes.ts`: Definición de rutas para endpoints de direcciones
- `backend/src/routes/payment-method.routes.ts`: Definición de rutas para endpoints de métodos de pago
- `backend/src/services/address.service.ts`: Lógica de negocio para operaciones con direcciones
- `backend/src/services/payment-method.service.ts`: Lógica de negocio para métodos de pago

## Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones con base de datos de direcciones y pagos
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en operaciones
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas de direcciones y métodos de pago
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas y validar usuarios
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para asociar direcciones con usuarios específicos
  - `backend/src/services/user.service.ts`: Para validar existencia de usuarios al crear direcciones

## Checklist:
- [ ] Implementar modelos para direcciones y métodos de pago
- [ ] Desarrollar servicios para gestión de direcciones
- [ ] Desarrollar servicios para métodos de pago
- [ ] Implementar endpoints CRUD para direcciones