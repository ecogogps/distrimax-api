# Documento de Requerimientos - Proyecto Distrimax

## Información General
- **Nombre del Proyecto:** Distrimax
- **Presupuesto:** $350 USD
- **Tiempo de Entrega:** 1 mes
- **Colores principales:** E72C4B (principal), 3F3F3F (secundario para textos), C3C3C3

## Tecnologías a utilizar
- **App móvil:** Flutter 3.24
- **Panel Admin Web:** React con TypeScript
- **Backend:** Node.js con Express y TypeScript
- **Base de datos:** MySQL
- **Despliegue:** 
  - Panel Admin Web: Vercel
  - App móvil: Play Store

## Requerimientos del Panel Administrativo Web

### Funcionalidades
1. **Inicio de sesión**
   - Sistema de autenticación para administradores y asistentes

2. **Gestión de Productos y Promociones**
   - CRUD de productos
   - Creación y administración de promociones

3. **Gestión de Clientes**
   - Visualización y administración de información de clientes
   - Historial de compras

4. **Módulo de Pedidos**
   - Administración de pedidos
   - Seguimiento de estados de pedidos

5. **API para consumo de productos**
   - Integración con sistema contable actual
   - Sincronización de precios y stock

6. **Roles del sistema**
   - Administrador
   - Asistente

## Requerimientos de la App Móvil para Clientes

### Funcionalidades
1. **Sistema de Autenticación**
   - Inicio de sesión
   - Registro de usuarios
   - Recuperación de contraseña

2. **Visualización de productos**
   - Listado de productos por categorías
   - Detalle de productos
   - Visualización de promociones

3. **Módulo de pedidos**
   - Creación de pedidos
   - Seguimiento de estados

4. **Carrito de compras**
   - Agregar/eliminar productos
   - Modificar cantidades
   - Finalizar compra

5. **Método de pago**
   - Pago en efectivo contra entrega

6. **Función de envíos**
   - Registro de dirección de entrega
   - Seguimiento de envío

7. **Integración de mapas**
   - Uso de Mapbox para ubicación
   - Selección de dirección en mapa

8. **Notificaciones Push**
   - Alertas sobre estados de pedido
   - Notificaciones de promociones

9. **Botón de WhatsApp para soporte**
   - Enlace directo a chat de soporte

10. **Perfil del Cliente**
    - Visualización y edición de datos personales
    - Historial de pedidos

## Proceso de desarrollo
- Desarrollo simultáneo de frontend y backend
- Inicio con frontend con datos estáticos para visualización rápida
- Pruebas mediante APK para la app móvil
- Despliegue del panel admin en Vercel

## Requisitos técnicos adicionales
- Uso de logo proporcionado por el cliente
- Tamaño de iconos para launcher: 512x512 px
- Integración con sistema contable existente (API)
- Diseño responsive para el panel administrativo web
- Seguimiento del proyecto a través de comunicación directa
- Entregas parciales para revisión y aprobación del cliente
- Todo el código (variables, funciones, comentarios y manejo de errores) debe estar en idioma inglés; únicamente la interfaz de usuario será en español
- El backend y panel administrativo deben ser desarrollados utilizando TypeScript para garantizar tipado estático y mejor mantenibilidad del código

## Entregables
- Código fuente completo de la aplicación móvil
- Código fuente completo del panel administrativo
- Código fuente completo del backend
- APK para pruebas durante el desarrollo
- Aplicación publicada en Play Store
- Panel administrativo desplegado en Vercel

---

## Sugerencias adicionales para completar los requerimientos

### Detalles técnicos
- **Arquitectura del sistema**: Definir la arquitectura específica (MVC, microservicios, etc.)
- **Estructura de la base de datos**: Incluir al menos un esquema básico de tablas/relaciones
- **Gestión de estados**: Especificar las tecnologías para manejo de estado (Redux, Context API, etc.)
- **Requisitos de infraestructura**: Detallar requerimientos del servidor para el backend

### Seguridad
- **Políticas de autenticación**: JWT, duración de sesiones, refresh tokens
- **Políticas de contraseñas**: Requisitos mínimos (longitud, complejidad)
- **Implementación de HTTPS/SSL**
- **Protección contra vulnerabilidades**: SQL injection, XSS, CSRF

### Documentación y entrega
- **Documentación técnica**: API, estructura del código
- **Manuales de usuario**: Para administradores y clientes
- **Proceso de transferencia de conocimiento**

### Calidad y pruebas
- **Plan de pruebas**: Unitarias, integración, E2E
- **Criterios de aceptación** para cada funcionalidad
- **Proceso de QA**: Definición del proceso de pruebas antes de entregas

### Despliegue y mantenimiento
- **CI/CD**: Proceso para integración y despliegue continuo
- **Respaldos**: Política de respaldo para la base de datos
- **Plan de mantenimiento post-lanzamiento**
- **Procedimiento para actualizaciones**

### Consideraciones específicas
- **Detalles sobre integración con sistema contable**: Formatos, frecuencia de sincronización, manejo de errores
- **Especificaciones del sistema de notificaciones**: Proveedor, configuración
- **Rendimiento**: Número máximo de usuarios concurrentes, tiempos de respuesta esperados
- **Compatibilidad**: Versiones mínimas de Android para la app móvil
- **Gestión de permisos**: Detallar los permisos específicos para cada rol

### Aspectos legales y de cumplimiento
- **Política de privacidad y términos de uso**
- **Cumplimiento con regulaciones de datos personales**
