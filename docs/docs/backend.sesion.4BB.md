# Sesión 4BB: Servicios y Endpoints para Gestión de Productos en Promociones
**Tablas requeridas:** `product_promotions`, `products`, `promotions`  
**API implementada:** Sección 3 (Promociones - Endpoints de asignación de productos)

## Archivos a modificar:
- `backend/src/services/promotion.service.ts`: Se ampliará con lógica para la gestión de productos en promociones
- `backend/src/controllers/promotion.controller.ts`: Se extenderá para incluir endpoints de asignación de productos

## Archivos dependientes (no se modifican):
- `backend/src/models/product-promotion.model.ts`: Implementado en la sesión 4BA
- `backend/src/models/promotion.model.ts`: Actualizado en la sesión 4BA
- `backend/src/services/product.service.ts`: Para verificar existencia de productos al asociarlos a promociones

## Checklist:
- [ ] Actualizar servicios para gestión de asignación de productos a promociones
- [ ] Extender controlador con endpoints para asignar/desasignar productos a promociones
- [ ] Implementar endpoint para ver promociones de un producto
- [ ] Añadir validación de permisos para operaciones de asignación
- [ ] Probar todos los endpoints de asignación de productos a promociones
