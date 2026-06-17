# 7. Carrito de Compras

Esta sección documenta todos los endpoints relacionados con el carrito de compras virtual para los usuarios de la aplicación.

## Endpoints del Carrito de Compras

### GET /api/cart

Obtiene el contenido actual del carrito de compras del usuario autenticado.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "product_id": 15,
        "name": "Producto Ejemplo 1",
        "price": 45.00,
        "quantity": 2,
        "subtotal": 90.00,
        "image_url": "https://example.com/product15.jpg",
        "sku": "SKU12345"
      },
      {
        "product_id": 7,
        "name": "Producto Ejemplo 2",
        "price": 50.50,
        "quantity": 1,
        "subtotal": 50.50,
        "image_url": "https://example.com/product7.jpg",
        "sku": "SKU67890"
      }
    ],
    "summary": {
      "items_count": 3,
      "subtotal": 140.50,
      "tax": 16.86,
      "shipping": 0.00,
      "total": 157.36
    }
  }
}
```

**Respuesta carrito vacío (200 OK):**
```json
{
  "success": true,
  "data": {
    "items": [],
    "summary": {
      "items_count": 0,
      "subtotal": 0.00,
      "tax": 0.00,
      "shipping": 0.00,
      "total": 0.00
    }
  }
}
```

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "No autorizado. Inicie sesión para continuar."
}
```

### POST /api/cart/items

Añade un producto al carrito del usuario actual.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "product_id": 15,
  "quantity": 2
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Producto añadido al carrito",
  "data": {
    "item": {
      "product_id": 15,
      "name": "Producto Ejemplo 1",
      "price": 45.00,
      "quantity": 2,
      "subtotal": 90.00,
      "image_url": "https://example.com/product15.jpg"
    },
    "cart_summary": {
      "items_count": 3,
      "subtotal": 140.50,
      "tax": 16.86,
      "shipping": 0.00,
      "total": 157.36
    }
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "Cantidad inválida o producto no disponible"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Producto no encontrado"
}
```

### PUT /api/cart/items/:productId

Actualiza la cantidad de un producto específico en el carrito.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "quantity": 3
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Carrito actualizado",
  "data": {
    "item": {
      "product_id": 15,
      "name": "Producto Ejemplo 1",
      "price": 45.00,
      "quantity": 3,
      "subtotal": 135.00,
      "image_url": "https://example.com/product15.jpg"
    },
    "cart_summary": {
      "items_count": 4,
      "subtotal": 185.50,
      "tax": 22.26,
      "shipping": 0.00,
      "total": 207.76
    }
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "Cantidad inválida o producto no disponible"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Producto no encontrado en el carrito"
}
```

### DELETE /api/cart/items/:productId

Elimina un producto específico del carrito.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Producto eliminado del carrito",
  "data": {
    "cart_summary": {
      "items_count": 1,
      "subtotal": 50.50,
      "tax": 6.06,
      "shipping": 0.00,
      "total": 56.56
    }
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Producto no encontrado en el carrito"
}
```

### DELETE /api/cart

Vacía completamente el carrito de compras del usuario.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Carrito vaciado correctamente"
}
```

### POST /api/cart/checkout

Procesa la compra del contenido actual del carrito, convirtiéndolo en una orden.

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
  "message": "Orden creada correctamente",
  "data": {
    "order": {
      "id": 16,
      "status": {
        "id": 1,
        "name": "pending"
      },
      "subtotal": 140.50,
      "tax": 16.86,
      "shipping": 0.00,
      "total": 157.36,
      "created_at": "2023-06-20T16:45:00Z"
    }
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "Falta información requerida"
}
```

**Respuesta error (409 Conflict):**
```json
{
  "success": false,
  "error": "El carrito está vacío"
}
```

**Respuesta error (422 Unprocessable Entity):**
```json
{
  "success": false,
  "error": "Uno o más productos no están disponibles en la cantidad solicitada"
}
```
