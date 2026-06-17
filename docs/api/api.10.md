# 10. Estadísticas y Dashboard (Admin)

Esta sección documenta todos los endpoints relacionados con estadísticas y métricas para el panel de administración.

## Endpoints de Estadísticas

### GET /api/stats/sales

Obtiene estadísticas detalladas de ventas para el panel administrativo.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Query Parameters:**
- `period`: Período de tiempo (day, week, month, year, por defecto: month)
- `start_date`: Fecha inicial para filtrar (formato YYYY-MM-DD, opcional)
- `end_date`: Fecha final para filtrar (formato YYYY-MM-DD, opcional)

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "total_sales": 15785.50,
    "total_orders": 124,
    "average_order_value": 127.30,
    "period": "month",
    "comparison": {
      "previous_period": 14320.75,
      "change_percentage": 10.23
    },
    "sales_by_day": [
      {
        "date": "2023-06-01",
        "sales": 523.45,
        "orders": 4
      },
      {
        "date": "2023-06-02",
        "sales": 612.80,
        "orders": 5
      }
    ],
    "sales_by_payment_method": [
      {
        "payment_method": "cash",
        "total": 9845.25,
        "percentage": 62.37
      },
      {
        "payment_method": "credit_card",
        "total": 5940.25,
        "percentage": 37.63
      }
    ],
    "top_selling_days": [
      {
        "day": "Saturday",
        "sales": 4532.10,
        "orders": 35
      },
      {
        "day": "Friday",
        "sales": 3856.75,
        "orders": 30
      }
    ]
  }
}
```

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "No autorizado para acceder a estas estadísticas"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para acceder a estas estadísticas"
}
```

### GET /api/stats/products

Obtiene estadísticas relacionadas con los productos para el panel administrativo.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Query Parameters:**
- `period`: Período de tiempo (day, week, month, year, por defecto: month)
- `limit`: Cantidad de productos en las listas de top (por defecto: 10)
- `category_id`: Filtrar por categoría (opcional)

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "total_products": 328,
    "products_out_of_stock": 15,
    "products_low_stock": 37,
    "top_selling_products": [
      {
        "id": 23,
        "name": "Producto Ejemplo 1",
        "sku": "SKU12345",
        "units_sold": 87,
        "revenue": 3915.00,
        "image_url": "https://example.com/product23.jpg"
      },
      {
        "id": 45,
        "name": "Producto Ejemplo 2",
        "sku": "SKU67890",
        "units_sold": 65,
        "revenue": 3282.50,
        "image_url": "https://example.com/product45.jpg"
      }
    ],
    "lowest_selling_products": [
      {
        "id": 78,
        "name": "Producto Poco Vendido 1",
        "sku": "SKU11111",
        "units_sold": 2,
        "revenue": 78.00,
        "image_url": "https://example.com/product78.jpg"
      },
      {
        "id": 92,
        "name": "Producto Poco Vendido 2",
        "sku": "SKU22222",
        "units_sold": 3,
        "revenue": 105.00,
        "image_url": "https://example.com/product92.jpg"
      }
    ],
    "top_categories": [
      {
        "id": 5,
        "name": "Electrónica",
        "units_sold": 152,
        "revenue": 7680.50
      },
      {
        "id": 3,
        "name": "Hogar",
        "units_sold": 98,
        "revenue": 4320.75
      }
    ]
  }
}
```

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "No autorizado para acceder a estas estadísticas"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para acceder a estas estadísticas"
}
```

### GET /api/stats/customers

Obtiene estadísticas relacionadas con los clientes para el panel administrativo.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Query Parameters:**
- `period`: Período de tiempo (day, week, month, year, por defecto: month)
- `limit`: Cantidad de clientes en las listas de top (por defecto: 10)

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "total_customers": 245,
    "new_customers": 28,
    "active_customers": 183,
    "comparison": {
      "previous_period_new_customers": 22,
      "change_percentage": 27.27
    },
    "top_customers": [
      {
        "id": 45,
        "first_name": "Juan",
        "last_name": "Pérez",
        "email": "juan@ejemplo.com",
        "orders_count": 8,
        "total_spent": 1245.75,
        "last_order": "2023-06-12T15:30:00Z"
      },
      {
        "id": 78,
        "first_name": "María",
        "last_name": "González",
        "email": "maria@ejemplo.com",
        "orders_count": 6,
        "total_spent": 985.50,
        "last_order": "2023-06-10T09:15:00Z"
      }
    ],
    "customer_retention": {
      "returning_customers": 68,
      "returning_rate": 27.76,
      "average_orders_per_customer": 3.2
    },
    "customer_acquisition": {
      "by_day": [
        {
          "date": "2023-06-01",
          "count": 3
        },
        {
          "date": "2023-06-02",
          "count": 4
        }
      ]
    }
  }
}
```

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "No autorizado para acceder a estas estadísticas"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para acceder a estas estadísticas"
}
```

### GET /api/stats/overview

Obtiene un resumen general de métricas clave para el dashboard administrativo.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Query Parameters:**
- `period`: Período de tiempo (day, week, month, year, por defecto: week)

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "period": "week",
    "sales": {
      "total": 4256.75,
      "comparison": {
        "previous_period": 3890.25,
        "change_percentage": 9.42
      }
    },
    "orders": {
      "total": 35,
      "pending": 8,
      "delivered": 22,
      "cancelled": 5,
      "comparison": {
        "previous_period": 32,
        "change_percentage": 9.38
      }
    },
    "customers": {
      "new": 12,
      "comparison": {
        "previous_period": 10,
        "change_percentage": 20.00
      }
    },
    "products": {
      "out_of_stock": 15,
      "low_stock": 37
    },
    "recent_orders": [
      {
        "id": 124,
        "user": {
          "id": 45,
          "first_name": "Juan",
          "last_name": "Pérez"
        },
        "total": 156.75,
        "status": {
          "id": 1,
          "name": "pending"
        },
        "created_at": "2023-06-15T08:30:00Z"
      },
      {
        "id": 123,
        "user": {
          "id": 78,
          "first_name": "María",
          "last_name": "González"
        },
        "total": 89.99,
        "status": {
          "id": 2,
          "name": "confirmed"
        },
        "created_at": "2023-06-15T07:45:00Z"
      }
    ],
    "top_selling_products": [
      {
        "id": 23,
        "name": "Producto Ejemplo 1",
        "units_sold": 15,
        "image_url": "https://example.com/product23.jpg"
      },
      {
        "id": 45,
        "name": "Producto Ejemplo 2",
        "units_sold": 12,
        "image_url": "https://example.com/product45.jpg"
      }
    ]
  }
}
```

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "No autorizado para acceder a estas estadísticas"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para acceder a estas estadísticas"
}
```
