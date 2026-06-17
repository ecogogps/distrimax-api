# Dependencias entre tablas de la base de datos

Este documento describe las dependencias entre las tablas de la base de datos, basadas en las relaciones de clave foránea.

## Tabla de Dependencias

| Tabla             | Depende de        |
|-------------------|--------------------|
| addresses         | users              |
| categories        | Ninguna            |
| notifications     | users              |
| order_details     | orders, products   |
| orders            | users, addresses, payment_methods, order_statuses |
| order_statuses    | Ninguna            |
| payment_methods   | Ninguna            |
| product_promotions| products, promotions |
| products          | categories         |
| promotions        | Ninguna            |
| roles             | Ninguna            |
| users             | roles              |

**Nota:** "Ninguna" en la columna "Depende de" indica que la tabla no tiene dependencias directas de otras tablas en este esquema.
