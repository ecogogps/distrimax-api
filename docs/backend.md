# Plan de Desarrollo para el Backend de Distrimax

## Sesión 1: Configuración y Estructura Base del Proyecto
**Tablas requeridas:** Ninguna  
**API implementada:** Ninguna

### Archivos a crear:
- `package.json`: Archivo central para gestionar dependencias npm y scripts del proyecto
- `tsconfig.json`: Configuración de TypeScript para el proyecto, definiendo opciones de compilación
- `.env.example`: Plantilla de ejemplo para las variables de entorno necesarias
- `.env`: Archivo para almacenar variables de entorno reales (no se versiona)
- `backend/src/index.ts`: Punto de entrada principal de la aplicación que inicia el servidor
- `backend/src/config/database.ts`: Configuración de la conexión a MySQL y pool de conexiones
- `backend/src/config/server.ts`: Configuración del servidor Express con middlewares globales
- `backend/src/routes/index.ts`: Archivo central que agrupa y registra todas las rutas de la API
- `backend/src/middlewares/error.middleware.ts`: Manejador global de errores para capturar excepciones
- `backend/src/utils/logger.ts`: Utilidad para registro de logs consistente en toda la aplicación

### Dependencias de otras sesiones:
- Ninguna (es la sesión inicial que establece la infraestructura base)

### Checklist:
- [x] Inicializar proyecto Node.js con npm/yarn
- [x] Configurar TypeScript
- [x] Instalar dependencias básicas (express, dotenv, mysql2, cors)
- [x] Crear estructura de directorios
- [x] Configurar conexión a la base de datos
- [x] Configurar servidor Express básico
- [x] Configurar gestión de variables de entorno
- [x] Implementar middleware de manejo de errores
- [x] Implementar sistema de logging
- [x] Probar conexión a la base de datos

## Sesión 2AA: Autenticación Base y Modelos de Usuario
**Tablas requeridas:** `users`, `roles`  
**API implementada:** Sección 1 (Autenticación - Login y Registro)

### Archivos a crear:
- `backend/src/models/user.model.ts`: Modelo que representa la estructura de un usuario y sus métodos relacionados
- `backend/src/models/role.model.ts`: Modelo para manejar roles y permisos de usuarios
- `backend/src/controllers/auth.controller.ts`: Controlador para endpoints de login y registro
- `backend/src/routes/auth.routes.ts`: Definición de rutas para endpoints de autenticación básica
- `backend/src/services/auth.service.ts`: Lógica de negocio relacionada con autenticación básica
- `backend/src/middlewares/auth.middleware.ts`: Middleware para validar tokens JWT y proteger rutas
- `backend/src/utils/token.ts`: Utilidad para generar y verificar tokens JWT
- `backend/src/utils/password.ts`: Utilidad para hashear y verificar contraseñas

### Dependencias de otras sesiones:
- Sesión 1: 
  - `backend/src/config/database.ts`: Para establecer conexiones con la base de datos para operaciones de usuarios
  - `backend/src/middlewares/error.middleware.ts`: Para manejo consistente de errores en autenticación
  - `backend/src/utils/logger.ts`: Para registrar intentos de login y otras operaciones críticas
  - `backend/src/routes/index.ts`: Para registrar las nuevas rutas de autenticación
  - `backend/src/index.ts`: Para integrar los nuevos componentes con la aplicación principal

### Checklist:
- [x] Implementar modelos para users y roles
- [x] Crear middleware de autenticación JWT
- [x] Desarrollar utilidad para hashing y verificación de contraseñas
- [x] Implementar generación y validación de tokens JWT
- [x] Desarrollar endpoint de registro de usuarios
- [x] Desarrollar endpoint de inicio de sesión
- [x] Desarrollar endpoint de cierre de sesión
- [x] Probar flujos básicos de login y registro

## Sesión 2AB: Gestión de Perfil y Recuperación de Contraseña
**Tablas requeridas:** `users`, `roles`  
**API implementada:** Sección 1 (Perfil de Usuario y Recuperación de Contraseña)

### Archivos a crear:
- `backend/src/controllers/profile.controller.ts`: Controlador para gestión del perfil de usuario
- `backend/src/routes/profile.routes.ts`: Definición de rutas para endpoints de perfil
- `backend/src/services/profile.service.ts`: Lógica de negocio para operaciones con perfiles de usuario
- `backend/src/services/recovery.service.ts`: Lógica de negocio para recuperación de contraseña

### Dependencias de otras sesiones:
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

### Checklist:
- [x] Desarrollar endpoints para ver perfil de usuario
- [x] Desarrollar endpoints para actualizar perfil de usuario
- [x] Implementar servicio de recuperación de contraseña
- [x] Desarrollar endpoint para solicitar recuperación de contraseña
- [x] Desarrollar endpoint para restablecer contraseña con token
- [x] Implementar generación y validación de tokens de recuperación
- [x] Probar flujos de gestión de perfil
- [x] Probar flujos de recuperación de contraseña

## Sesión 2B: Administración de Usuarios
**Tablas requeridas:** `users`, `roles`  
**API implementada:** Sección 1 (Administración de Usuarios)

### Archivos a crear:
- `backend/src/controllers/user.controller.ts`: Controlador para operaciones CRUD de usuarios
- `backend/src/routes/user.routes.ts`: Definición de rutas para la gestión de usuarios
- `backend/src/services/user.service.ts`: Lógica de negocio para operaciones con usuarios

### Dependencias de otras sesiones:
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

### Checklist:
- [x] Implementar endpoints de administración de usuarios (solo admin)
- [x] Desarrollar funcionalidad para listar todos los usuarios
- [x] Implementar filtrado y paginación de usuarios
- [x] Desarrollar endpoints para ver detalles de usuarios específicos
- [x] Implementar funcionalidad para actualizar usuarios
- [x] Implementar funcionalidad para desactivar/activar usuarios
- [x] Añadir validación de permisos para operaciones administrativas
- [x] Probar todos los endpoints de administración de usuarios

## Sesión 3A: Gestión de Categorías
**Tablas requeridas:** `categories`  
**API implementada:** Sección 2 (Categorías)

### Archivos a crear:
- `backend/src/models/category.model.ts`: Modelo para representar categorías de productos y sus operaciones
- `backend/src/controllers/category.controller.ts`: Controlador para manejar operaciones CRUD de categorías
- `backend/src/routes/category.routes.ts`: Definición de rutas para endpoints de categorías
- `backend/src/services/category.service.ts`: Lógica de negocio para operaciones con categorías
- `backend/src/middlewares/upload.middleware.ts`: Middleware para gestionar la carga de imágenes de categorías

### Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para realizar operaciones de base de datos con categorías
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en operaciones de categorías
  - `backend/src/utils/logger.ts`: Para registrar operaciones importantes como creación/eliminación de categorías
  - `backend/src/routes/index.ts`: Para integrar nuevas rutas de categorías
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas de administración de categorías

### Checklist:
- [x] Implementar modelo para categorías
- [x] Crear middleware para carga de imágenes de categorías
- [x] Desarrollar servicios para gestión de categorías
- [x] Implementar endpoints CRUD para categorías
- [x] Implementar endpoint para listar productos por categoría
- [x] Añadir validación de permisos para operaciones administrativas
- [x] Probar todos los endpoints de categorías

## Sesión 3B: Gestión de Productos
**Tablas requeridas:** `products`  
**API implementada:** Sección 2 (Productos)

### Archivos a crear:
- `backend/src/models/product.model.ts`: Modelo para productos con métodos para gestión de inventario
- `backend/src/controllers/product.controller.ts`: Controlador para operaciones CRUD de productos
- `backend/src/routes/product.routes.ts`: Definición de rutas para endpoints de productos
- `backend/src/services/product.service.ts`: Lógica de negocio para gestión de productos e inventario

### Dependencias de otras sesiones:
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

### Checklist:
- [x] Implementar modelo para productos
- [x] Desarrollar servicios para gestión de productos
- [x] Implementar endpoints CRUD para productos
- [x] Implementar funcionabilidad de gestión de inventario
- [x] Añadir validación de permisos para operaciones administrativas
- [x] Probar todos los endpoints de productos

## Sesión 4A: Modelo y Gestión de Promociones
**Tablas requeridas:** `promotions`  
**API implementada:** Sección 3 (Promociones - Gestión básica)

### Archivos a crear:
- `backend/src/models/promotion.model.ts`: Modelo para representar promociones y sus atributos
- `backend/src/controllers/promotion.controller.ts`: Controlador para gestión de promociones
- `backend/src/routes/promotion.routes.ts`: Definición de rutas para endpoints de promociones
- `backend/src/services/promotion.service.ts`: Lógica de negocio para operaciones con promociones

### Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones con base de datos relacionadas con promociones
  - `backend/src/middlewares/error.middleware.ts`: Para manejo consistente de errores
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas de promociones
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas de administración de promociones
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para validar permisos de administración de promociones

### Checklist:
- [ ] Implementar modelo para promociones
- [ ] Desarrollar servicios básicos para gestión de promociones
- [ ] Implementar endpoints CRUD para promociones
- [ ] Añadir validación de permisos para operaciones administrativas
- [ ] Probar todos los endpoints de promociones

## Sesión 4B: Relación Producto-Promoción
**Tablas requeridas:** `product_promotions`, `products`, `promotions`  
**API implementada:** Sección 3 (Promociones - Asignación de productos)

### Archivos a crear:
- `backend/src/models/product-promotion.model.ts`: Modelo para relación muchos a muchos entre productos y promociones

### Archivos a modificar:
- `backend/src/models/promotion.model.ts`: Se actualizará para incluir métodos para obtener productos asociados a promociones
- `backend/src/services/promotion.service.ts`: Se ampliará con lógica para la gestión de productos en promociones
- `backend/src/controllers/promotion.controller.ts`: Se extenderá para incluir endpoints de asignación de productos

### Archivos dependientes (no se modifican):
- `backend/src/config/database.ts`: Para operaciones con base de datos relacionadas con promociones
- `backend/src/middlewares/error.middleware.ts`: Para manejo consistente de errores
- `backend/src/models/product.model.ts`: Para vincular productos con promociones
- `backend/src/services/product.service.ts`: Para verificar existencia de productos al asociarlos a promociones

### Checklist:
- [ ] Implementar modelo para relación producto-promoción
- [ ] Extender modelo de promociones para obtener productos asociados
- [ ] Actualizar servicios para gestión de asignación de productos a promociones
- [ ] Extender controlador con endpoints para asignar/desasignar productos a promociones
- [ ] Implementar endpoint para ver promociones de un producto
- [ ] Implementar lógica para cálculo de precios con promociones
- [ ] Probar todos los endpoints de asignación de productos a promociones

## Sesión 5: Direcciones y Métodos de Pago
**Tablas requeridas:** `addresses`, `payment_methods`  
**API implementada:** Sección 5 (Direcciones) y Sección 6 (Métodos de Pago)

### Archivos a crear:
- `backend/src/models/address.model.ts`: Modelo para direcciones de entrega de los usuarios
- `backend/src/models/payment-method.model.ts`: Modelo para los métodos de pago disponibles
- `backend/src/controllers/address.controller.ts`: Controlador para gestión de direcciones de usuarios
- `backend/src/controllers/payment-method.controller.ts`: Controlador para gestionar métodos de pago
- `backend/src/routes/address.routes.ts`: Definición de rutas para endpoints de direcciones
- `backend/src/routes/payment-method.routes.ts`: Definición de rutas para endpoints de métodos de pago
- `backend/src/services/address.service.ts`: Lógica de negocio para operaciones con direcciones
- `backend/src/services/payment-method.service.ts`: Lógica de negocio para métodos de pago

### Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones con base de datos de direcciones y pagos
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en operaciones
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas de direcciones y métodos de pago
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas y validar usuarios
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para asociar direcciones con usuarios específicos
  - `backend/src/services/user.service.ts`: Para validar existencia de usuarios al crear direcciones

### Checklist:
- [ ] Implementar modelos para direcciones y métodos de pago
- [ ] Desarrollar servicios para gestión de direcciones
- [ ] Desarrollar servicios para métodos de pago
- [ ] Implementar endpoints CRUD para direcciones
- [ ] Implementar endpoints para establecer dirección predeterminada
- [ ] Implementar endpoints para listar métodos de pago
- [ ] Validar que las direcciones estén asociadas al usuario correcto
- [ ] Probar todos los endpoints de direcciones y métodos de pago

## Sesión 6: Sistema de Pedidos
**Tablas requeridas:** `orders`, `order_details`, `order_statuses`  
**API implementada:** Sección 4 (Pedidos)

### Archivos a crear:
- `backend/src/models/order.model.ts`: Modelo para representar pedidos y sus estados
- `backend/src/models/order-detail.model.ts`: Modelo para detalles/líneas individuales en un pedido
- `backend/src/models/order-status.model.ts`: Modelo para representar estados posibles de un pedido
- `backend/src/controllers/order.controller.ts`: Controlador para gestión de pedidos
- `backend/src/routes/order.routes.ts`: Definición de rutas para endpoints de pedidos
- `backend/src/services/order.service.ts`: Lógica de negocio para operaciones con pedidos

### Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones con base de datos relacionadas con pedidos
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en transacciones de pedidos
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas de pedidos
  - `backend/src/utils/logger.ts`: Para registro de eventos críticos en pedidos
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para autenticar usuarios en operaciones de pedidos
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para asociar pedidos con usuarios específicos
- Sesión 3B:
  - `backend/src/models/product.model.ts`: Para verificar productos y actualizar inventario
  - `backend/src/services/product.service.ts`: Para validar disponibilidad de productos
- Sesión 5:
  - `backend/src/models/address.model.ts`: Para asociar direcciones de entrega con pedidos
  - `backend/src/models/payment-method.model.ts`: Para registrar método de pago de cada pedido
  - `backend/src/services/address.service.ts`: Para validar dirección de entrega

### Checklist:
- [ ] Implementar modelos para pedidos, detalles de pedidos y estados
- [ ] Desarrollar servicios para gestión completa de pedidos
- [ ] Implementar endpoints CRUD para pedidos
- [ ] Implementar endpoint para actualizar estado de pedidos
- [ ] Implementar endpoint para obtener detalles de un pedido
- [ ] Implementar endpoint para listar estados de pedidos
- [ ] Añadir lógica para verificar disponibilidad de productos
- [ ] Añadir validación de permisos para operaciones administrativas
- [ ] Probar todos los endpoints de pedidos

## Sesión 7: Carrito de Compras
**Tablas requeridas:** (implementado en memoria/sesión)  
**API implementada:** Sección 7 (Carrito de Compras)

### Archivos a crear:
- `backend/src/controllers/cart.controller.ts`: Controlador para operaciones del carrito de compras
- `backend/src/routes/cart.routes.ts`: Definición de rutas para endpoints del carrito
- `backend/src/services/cart.service.ts`: Lógica de negocio para operaciones del carrito
- `backend/src/utils/cart.ts`: Utilidades para manipulación y cálculos del carrito

### Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en operaciones del carrito
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas del carrito
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para autenticar usuarios al acceder a su carrito
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para asociar carritos con usuarios específicos
- Sesión 3B:
  - `backend/src/models/product.model.ts`: Para verificar productos añadidos al carrito
  - `backend/src/services/product.service.ts`: Para obtener información detallada de productos
- Sesión 4:
  - `backend/src/models/promotion.model.ts`: Para aplicar promociones a productos en el carrito
  - `backend/src/services/promotion.service.ts`: Para calcular precios con descuentos
- Sesión 6:
  - `backend/src/models/order.model.ts`: Para convertir carrito en pedido al checkout
  - `backend/src/services/order.service.ts`: Para crear pedidos a partir del carrito

### Checklist:
- [ ] Implementar sistema de carrito en memoria/sesión
- [ ] Desarrollar servicios para gestión del carrito
- [ ] Implementar endpoint para obtener contenido del carrito
- [ ] Implementar endpoints para añadir/actualizar/eliminar productos del carrito
- [ ] Implementar endpoint para vaciar carrito
- [ ] Implementar endpoint de checkout (convertir carrito en pedido)
- [ ] Añadir validación de disponibilidad de productos al añadir al carrito
- [ ] Añadir cálculo de precios con promociones
- [ ] Probar todos los endpoints del carrito de compras

## Sesión 8: Sistema de Notificaciones
**Tablas requeridas:** `notifications`  
**API implementada:** Sección 8 (Notificaciones)

### Archivos a crear:
- `backend/src/models/notification.model.ts`: Modelo para representar notificaciones de usuarios
- `backend/src/controllers/notification.controller.ts`: Controlador para gestión de notificaciones
- `backend/src/routes/notification.routes.ts`: Definición de rutas para endpoints de notificaciones
- `backend/src/services/notification.service.ts`: Lógica de negocio para operaciones con notificaciones
- `backend/src/utils/push-notification.ts`: Utilidad para enviar notificaciones push a dispositivos

### Dependencias de otras sesiones:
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

### Checklist:
- [ ] Implementar modelo para notificaciones
- [ ] Desarrollar servicios para gestión de notificaciones
- [ ] Implementar endpoints para obtener notificaciones del usuario
- [ ] Implementar endpoints para marcar notificaciones como leídas
- [ ] Implementar endpoint para eliminar notificaciones
- [ ] Implementar endpoints para creación administrativa de notificaciones
- [ ] Configurar sistema de notificaciones push
- [ ] Integrar notificaciones con cambios de estado en pedidos
- [ ] Probar todos los endpoints de notificaciones

## Sesión 9: Integración con Sistema Contable
**Tablas requeridas:** `products`, `orders`  
**API implementada:** Sección 9 (Integración con Sistema Contable)

### Archivos a crear:
- `backend/src/controllers/sync.controller.ts`: Controlador para operaciones de sincronización
- `backend/src/routes/sync.routes.ts`: Definición de rutas para endpoints de sincronización
- `backend/src/services/sync.service.ts`: Lógica de negocio para sincronización con sistema externo
- `backend/src/utils/accounting-system-api.ts`: Cliente para consumir API del sistema contable externo

### Dependencias de otras sesiones:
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

### Checklist:
- [ ] Implementar cliente para API del sistema contable
- [ ] Desarrollar servicios para sincronización de datos
- [ ] Implementar endpoint para sincronizar productos
- [ ] Implementar endpoint para enviar pedidos al sistema contable
- [ ] Implementar endpoint para verificar estado de sincronización
- [ ] Añadir manejo de errores para problemas de comunicación con sistema externo
- [ ] Implementar sistema de reintentos para sincronizaciones fallidas
- [ ] Probar todos los endpoints de sincronización

## Sesión 10: Estadísticas y Dashboard
**Tablas requeridas:** `orders`, `order_details`, `products`, `users`  
**API implementada:** Sección 10 (Estadísticas y Dashboard)

### Archivos a crear:
- `backend/src/controllers/stats.controller.ts`: Controlador para endpoints de estadísticas
- `backend/src/routes/stats.routes.ts`: Definición de rutas para endpoints de estadísticas
- `backend/src/services/stats.service.ts`: Lógica de negocio para generar estadísticas y métricas

### Dependencias de otras sesiones:
- Sesión 1:
  - `backend/src/config/database.ts`: Para operaciones de consulta complejas para estadísticas
  - `backend/src/middlewares/error.middleware.ts`: Para manejo de errores en generación de estadísticas
  - `backend/src/routes/index.ts`: Para registrar nuevas rutas de estadísticas
- Sesión 2AA:
  - `backend/src/middlewares/auth.middleware.ts`: Para proteger rutas de estadísticas (solo admin)
- Sesión 2B:
  - `backend/src/models/user.model.ts`: Para estadísticas relacionadas con usuarios/clientes
- Sesión 3A:
  - `backend/src/models/category.model.ts`: Para estadísticas de categorías más populares
- Sesión 3B:
  - `backend/src/models/product.model.ts`: Para estadísticas de productos más vendidos
- Sesión 6:
  - `backend/src/models/order.model.ts`: Para estadísticas de ventas y pedidos
  - `backend/src/models/order-detail.model.ts`: Para análisis detallado de productos vendidos

### Checklist:
- [ ] Desarrollar servicios para generación de estadísticas
- [ ] Implementar endpoint para estadísticas de ventas
- [ ] Implementar endpoint para estadísticas de productos
- [ ] Implementar endpoint para estadísticas de clientes
- [ ] Implementar endpoint para resumen general del dashboard
- [ ] Añadir validación de permisos administrativos
- [ ] Implementar filtros por rangos de fechas
- [ ] Optimizar consultas para rendimiento con grandes volúmenes de datos
- [ ] Probar todos los endpoints de estadísticas
