# Sesión 4BA: Modelo de Relación Producto-Promoción
**Tablas requeridas:** `product_promotions`, `products`, `promotions`  
**API implementada:** Sección 3 (Promociones - Modelo de relaciones con productos)

## Archivos a crear:
- `backend/src/models/product-promotion.model.ts`: Modelo para relación muchos a muchos entre productos y promociones

## Archivos a modificar:
- `backend/src/models/promotion.model.ts`: Se actualizará para incluir métodos para obtener productos asociados a promociones

## Archivos dependientes (no se modifican):
- `backend/src/config/database.ts`: Para operaciones con base de datos relacionadas con promociones
- `backend/src/middlewares/error.middleware.ts`: Para manejo consistente de errores
- `backend/src/models/product.model.ts`: Para acceder a información de productos

## Checklist:
- [ ] Implementar modelo para relación producto-promoción
- [ ] Extender modelo de promociones para obtener productos asociados
- [ ] Implementar métodos para consultar productos en promociones
- [ ] Implementar lógica para cálculo de precios con promociones
- [ ] Probar las consultas y relaciones entre productos y promociones
