# 4. Pedidos

Esta sección documenta todos los endpoints relacionados con la gestión de pedidos, sus estados y detalles.

## Endpoints de Pedidos

### GET /api/orders

Lista los pedidos existentes en el sistema. Para usuarios con rol de cliente, solo devuelve sus propios pedidos.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Query Parameters:**
- `page`: Número de página (por defecto: 1)
- `limit`: Cantidad de registros por página (por defecto: 20)
- `status_id`: Filtrar por estado (opcional)
- `start_date`: Filtrar desde fecha (formato YYYY-MM-DD, opcional)
- `end_date`: Filtrar hasta fecha (formato YYYY-MM-DD, opcional)

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": 1,
        "user_id": 5,
        "status": {
          "id": 2,
          "name": "confirmed"
        },
        "total": 156.75,
        "created_at": "2023-06-15T08:30:00Z",
        "tracking_number": "TRACK123456"
      },
      {
        "id": 2,
        "user_id": 5,
        "status": {
          "id": 1,
          "name": "pending"
        },
        "total": 89.99,
        "created_at": "2023-06-18T14:20:00Z",
        "tracking_number": null
      }
    ],
    "pagination": {
      "total": 15,
      "page": 1,
      "limit": 20,
      "pages": 1
    }
  }
}
```

### GET /api/orders/:id

Obtiene información detallada de un pedido específico.

**Permisos:** Usuario autenticado (clientes solo pueden acceder a sus propios pedidos)

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "user": {
      "id": 5,
      "first_name": "Juan",
      "last_name": "Pérez",
      "email": "juan@ejemplo.com",
      "phone": "1234567890"
    },
    "address": {
      "id": 3,
      "street": "Calle Principal 123",
      "city": "Ciudad",
      "state": "Estado",
      "postal_code": "12345",
      "country": "País",
      "reference": "Cerca del parque"
    },
    "payment_method": {
      "id": 1,
      "name": "Efectivo contra entrega"
    },
    "status": {
      "id": 2,
      "name": "confirmed"
    },
    "subtotal": 140.50,
    "tax": 16.25,
    "shipping": 0.00,
    "total": 156.75,
    "notes": "Llamar antes de entregar",
    "tracking_number": "TRACK123456",
    "created_at": "2023-06-15T08:30:00Z",
    "updated_at": "2023-06-15T09:45:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Pedido no encontrado"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para acceder a este pedido"
}
```

### POST /api/orders

Crea un nuevo pedido en el sistema.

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
  "items": [
    {
      "product_id": 15,
      "quantity": 2
    },
    {
      "product_id": 7,
      "quantity": 1
    }
  ],
  "notes": "Llamar antes de entregar"
}
```

**Respuesta exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 16,
    "user_id": 5,
    "address_id": 3,
    "payment_method_id": 1,
    "status": {
      "id": 1,
      "name": "pending"
    },
    "subtotal": 110.00,
    "tax": 13.20,
    "shipping": 0.00,
    "total": 123.20,
    "notes": "Llamar antes de entregar",
    "tracking_number": null,
    "created_at": "2023-06-20T16:45:00Z"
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

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Producto no encontrado o sin stock suficiente"
}
```

### PUT /api/orders/:id

Actualiza información de un pedido existente.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "status_id": 3,
  "notes": "El cliente solicitó entrega urgente",
  "tracking_number": "TRACK789012"
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "status": {
      "id": 3,
      "name": "in_transit"
    },
    "notes": "El cliente solicitó entrega urgente",
    "tracking_number": "TRACK789012",
    "updated_at": "2023-06-15T14:30:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Pedido no encontrado"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para actualizar pedidos"
}
```

### PUT /api/orders/:id/status

Actualiza específicamente el estado de un pedido.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "status_id": 4
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "status": {
      "id": 4,
      "name": "delivered"
    },
    "updated_at": "2023-06-16T10:15:00Z"
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "Estado de pedido inválido"
}
```

### GET /api/orders/statuses

Obtiene la lista de todos los posibles estados de pedidos.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "pending",
      "description": "Order created but not confirmed"
    },
    {
      "id": 2,
      "name": "confirmed",
      "description": "Order confirmed"
    },
    {
      "id": 3,
      "name": "in_transit",
      "description": "Order in transit"
    },
    {
      "id": 4,
      "name": "delivered",
      "description": "Order delivered"
    },
    {
      "id": 5,
      "name": "cancelled",
      "description": "Order cancelled"
    }
  ]
}
```

### GET /api/orders/:id/details

Obtiene la lista detallada de productos dentro de un pedido específico.

**Permisos:** Usuario autenticado (clientes solo pueden acceder a sus propios pedidos)

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "order_id": 1,
    "items": [
      {
        "id": 1,
        "product": {
          "id": 15,
          "name": "Producto Ejemplo 1",
          "image_url": "https://example.com/product15.jpg",
          "sku": "SKU12345"
        },
        "quantity": 2,
        "unit_price": 45.00,
        "subtotal": 90.00,
        "discount": 0.00
      },
      {
        "id": 2,
        "product": {
          "id": 7,
          "name": "Producto Ejemplo 2",
          "image_url": "https://example.com/product7.jpg",
          "sku": "SKU67890"
        },
        "quantity": 1,
        "unit_price": 50.50,
        "subtotal": 50.50,
        "discount": 0.00
      }
    ]
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Pedido no encontrado"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para acceder a este pedido"
}
```
