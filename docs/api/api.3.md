# 3. Promociones

Esta sección documenta todos los endpoints relacionados con la gestión de promociones, incluyendo su creación, listado, actualización y la asignación de productos a promociones. Las promociones funcionan como combos donde todos los productos deben comprarse juntos para obtener el descuento, y siguen un flujo de compra directo sin pasar por el carrito.

## Endpoints de Promociones

### GET /api/promotions

Lista todas las promociones activas.

**Permisos:** Público

**Query Parameters:**
- `page`: Número de página (por defecto: 1)
- `limit`: Cantidad de registros por página (por defecto: 20)
- `active_only`: Mostrar solo promociones activas (por defecto: true)
- `sort`: Campo para ordenar (por defecto: "start_date")
- `order`: Dirección de ordenamiento ("asc", "desc") (por defecto: "desc")
- `format`: Formato de la respuesta ("standard", "combo") (por defecto: "standard")

**Respuesta exitosa (200 OK) - Formato Estándar:**
```json
{
  "success": true,
  "data": {
    "promotions": [
      {
        "id": 1,
        "name": "Descuento de Verano",
        "description": "50% de descuento en productos seleccionados",
        "discount_percentage": 50.00,
        "discount_amount": null,
        "start_date": "2023-06-01T00:00:00Z",
        "end_date": "2023-08-31T23:59:59Z",
        "is_active": true,
        "is_combo": true,
        "banner_image_url": "https://ejemplo.com/banner_verano.jpg",
        "original_combo_price": 99.98,
        "total_combo_price": 49.99
      },
      {
        "id": 2,
        "name": "Oferta Flash",
        "description": "Descuento por tiempo limitado",
        "discount_percentage": 25.00,
        "discount_amount": null,
        "start_date": "2023-07-10T00:00:00Z",
        "end_date": "2023-07-12T23:59:59Z",
        "is_active": true,
        "is_combo": true,
        "banner_image_url": null,
        "original_combo_price": 79.98,
        "total_combo_price": 59.98
      }
    ],
    "pagination": {
      "total": 5,
      "page": 1,
      "limit": 20,
      "pages": 1
    }
  }
}
```

**Respuesta exitosa (200 OK) - Formato Combo:**
```json
{
  "success": true,
  "data": {
    "combos": [
      {
        "id": 1,
        "name": "Descuento de Verano",
        "description": "50% de descuento en productos seleccionados",
        "start_date": "2023-06-01T00:00:00Z",
        "end_date": "2023-08-31T23:59:59Z",
        "banner_image_url": "https://ejemplo.com/banner_verano.jpg",
        "original_combo_price": 99.98,
        "total_combo_price": 49.99,
        "total_saved": 49.99,
        "product_count": 2,
        "products": [
          {
            "id": 3,
            "name": "Producto Ejemplo",
            "price": 39.99,
            "discounted_price": 19.99,
            "image_url": "https://ejemplo.com/imagen3.jpg",
            "quantity_in_combo": 1
          },
          {
            "id": 7,
            "name": "Otro Producto",
            "price": 59.99,
            "discounted_price": 29.99,
            "image_url": "https://ejemplo.com/imagen7.jpg",
            "quantity_in_combo": 1
          }
        ]
      },
      {
        "id": 2,
        "name": "Oferta Flash",
        "description": "Descuento por tiempo limitado",
        "start_date": "2023-07-10T00:00:00Z",
        "end_date": "2023-07-12T23:59:59Z",
        "banner_image_url": null,
        "original_combo_price": 79.98,
        "total_combo_price": 59.98,
        "total_saved": 20.00,
        "product_count": 2,
        "products": [
          {
            "id": 5,
            "name": "Producto Flash 1",
            "price": 29.99,
            "discounted_price": 22.49,
            "image_url": "https://ejemplo.com/imagen5.jpg",
            "quantity_in_combo": 1
          },
          {
            "id": 8,
            "name": "Producto Flash 2",
            "price": 49.99,
            "discounted_price": 37.49,
            "image_url": "https://ejemplo.com/imagen8.jpg",
            "quantity_in_combo": 1
          }
        ]
      }
    ],
    "pagination": {
      "total": 5,
      "page": 1,
      "limit": 20,
      "pages": 1
    }
  }
}
```

### GET /api/promotions/:id

Obtiene información detallada de una promoción específica.

**Permisos:** Público

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Descuento de Verano",
    "description": "50% de descuento en productos seleccionados",
    "discount_percentage": 50.00,
    "discount_amount": null,
    "start_date": "2023-06-01T00:00:00Z",
    "end_date": "2023-08-31T23:59:59Z",
    "is_active": true,
    "is_combo": true,
    "banner_image_url": "https://ejemplo.com/banner_verano.jpg",
    "created_at": "2023-05-15T10:30:00Z",
    "updated_at": "2023-05-15T10:30:00Z",
    "original_combo_price": 99.98,
    "total_combo_price": 49.99,
    "total_saved": 49.99,
    "products": [
      {
        "id": 3,
        "name": "Producto Ejemplo",
        "price": 39.99,
        "discounted_price": 19.99,
        "image_url": "https://ejemplo.com/imagen3.jpg",
        "quantity_in_combo": 1
      },
      {
        "id": 7,
        "name": "Otro Producto",
        "price": 59.99,
        "discounted_price": 29.99,
        "image_url": "https://ejemplo.com/imagen7.jpg",
        "quantity_in_combo": 1
      }
    ]
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Promoción no encontrada"
}
```

### POST /api/promotions

Crea una nueva promoción en el sistema.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "name": "Nueva Promoción",
  "description": "Descripción de la promoción nueva",
  "discount_percentage": 30.00,
  "discount_amount": null,
  "start_date": "2023-07-15T00:00:00Z",
  "end_date": "2023-08-15T23:59:59Z",
  "is_active": true,
  "banner_image_url": "https://ejemplo.com/nuevo_banner.jpg"
}
```

**Respuesta exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 6,
    "name": "Nueva Promoción",
    "description": "Descripción de la promoción nueva",
    "discount_percentage": 30.00,
    "discount_amount": null,
    "start_date": "2023-07-15T00:00:00Z",
    "end_date": "2023-08-15T23:59:59Z",
    "is_active": true,
    "banner_image_url": "https://ejemplo.com/nuevo_banner.jpg",
    "created_at": "2023-07-01T14:25:00Z",
    "updated_at": "2023-07-01T14:25:00Z"
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "La fecha de inicio debe ser anterior a la fecha de fin"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```

### PUT /api/promotions/:id

Actualiza la información de una promoción existente.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "name": "Promoción Actualizada",
  "description": "Descripción actualizada",
  "discount_percentage": 40.00,
  "discount_amount": null,
  "start_date": "2023-07-20T00:00:00Z",
  "end_date": "2023-09-01T23:59:59Z",
  "is_active": true,
  "banner_image_url": "https://ejemplo.com/banner_actualizado.jpg"
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 2,
    "name": "Promoción Actualizada",
    "description": "Descripción actualizada",
    "discount_percentage": 40.00,
    "discount_amount": null,
    "start_date": "2023-07-20T00:00:00Z",
    "end_date": "2023-09-01T23:59:59Z",
    "is_active": true,
    "banner_image_url": "https://ejemplo.com/banner_actualizado.jpg",
    "updated_at": "2023-07-05T09:15:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Promoción no encontrada"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```

### DELETE /api/promotions/:id

Elimina una promoción del sistema (puede ser eliminación lógica).

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Promoción eliminada correctamente"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Promoción no encontrada"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```

### POST /api/promotions/:id/products

Asigna un producto a una promoción existente.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "product_id": 5
}
```

**Respuesta exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "promotion_id": 1,
    "product_id": 5,
    "product": {
      "name": "Producto Ejemplo",
      "price": 49.99,
      "discounted_price": 24.99
    }
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "El producto ya está asignado a esta promoción"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Promoción o producto no encontrado"
}
```

### DELETE /api/promotions/:id/products/:productId

Elimina un producto de una promoción.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Producto removido de la promoción correctamente"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Promoción, producto o relación no encontrada"
}
```

### GET /api/products/:id/promotions

Obtiene todas las promociones asociadas a un producto específico.

**Permisos:** Público

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "product": {
      "id": 5,
      "name": "Producto Ejemplo",
      "price": 49.99
    },
    "promotions": [
      {
        "id": 1,
        "name": "Descuento de Verano",
        "description": "50% de descuento en productos seleccionados",
        "discount_percentage": 50.00,
        "discount_amount": null,
        "start_date": "2023-06-01T00:00:00Z",
        "end_date": "2023-08-31T23:59:59Z",
        "is_active": true,
        "is_combo": true,
        "discounted_price": 24.99,
        "total_combo_price": 129.97,
        "original_combo_price": 189.97
      },
      {
        "id": 3,
        "name": "Oferta Especial",
        "description": "Descuento fijo en productos seleccionados",
        "discount_percentage": null,
        "discount_amount": 10.00,
        "start_date": "2023-07-01T00:00:00Z",
        "end_date": "2023-07-31T23:59:59Z",
        "is_active": true,
        "is_combo": true,
        "discounted_price": 39.99,
        "total_combo_price": 89.97,
        "original_combo_price": 119.97
      }
    ]
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Producto no encontrado"
}
```

### POST /api/promotions/:id/checkout

Inicia el proceso de checkout directo para comprar todos los productos de una promoción (combo).

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "address_id": 3,
  "payment_method_id": 1,
  "notes": "Llamar antes de entregar"
}
```

**Respuesta exitosa (201 Created):**
```json
{
  "success": true,
  "message": "Checkout de promoción exitoso",
  "data": {
    "order": {
      "id": 16,
      "status": {
        "id": 1,
        "name": "pending"
      },
      "promotion_id": 1,
      "promotion_name": "Descuento de Verano",
      "subtotal": 189.97,
      "discount": 60.00,
      "discounted_subtotal": 129.97,
      "tax": 15.60,
      "shipping": 0.00,
      "total": 145.57,
      "created_at": "2023-06-20T16:45:00Z"
    }
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "Falta información requerida para el checkout"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Promoción no encontrada o inactiva"
}
```

**Respuesta error (422 Unprocessable Entity):**
```json
{
  "success": false,
  "error": "Uno o más productos de la promoción no están disponibles en inventario"
}
```
