# Sesión 7: Carrito de Compras
**Tablas requeridas:** (implementado en memoria/sesión)  
**API implementada:** Sección 7 (Carrito de Compras)

## Archivos a crear:
- `backend/src/controllers/cart.controller.ts`: Controlador para operaciones del carrito de compras
- `backend/src/routes/cart.routes.ts`: Definición de rutas para endpoints del carrito
- `backend/src/services/cart.service.ts`: Lógica de negocio para operaciones del carrito
- `backend/src/utils/cart.ts`: Utilidades para manipulación y cálculos del carrito

## Dependencias de otras sesiones:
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

## Checklist:
- [ ] Implementar sistema de carrito en memoria/sesión
- [ ] Desarrollar servicios para gestión del carrito
- [ ] Implementar endpoint para obtener contenido del carrito
- [ ] Implementar endpoints para añadir/actualizar/eliminar productos del carrito
- [ ] Implementar endpoint para vaciar carrito
- [ ] Implementar endpoint de checkout (convertir carrito en pedido)
- [ ] Añadir validación de disponibilidad de productos al añadir al carrito
- [ ] Añadir cálculo de precios con promociones
- [ ] Probar todos los endpoints del carrito de compras
