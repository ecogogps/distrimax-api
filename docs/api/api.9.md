# 9. Integración con Sistema Contable

Esta sección documenta todos los endpoints relacionados con la integración y sincronización con el sistema contable externo.

## Endpoints de Integración

### GET /api/sync/products

Sincroniza los productos con el sistema contable, actualizando precios, stock y otra información.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Query Parameters:**
- `force`: Si se debe forzar la sincronización completa (true/false, por defecto: false)
- `limit`: Límite de productos a sincronizar por solicitud (por defecto: 100)

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "total_synced": 87,
    "updated": 15,
    "created": 3,
    "errors": 0,
    "sync_time": "2023-06-15T10:30:45Z",
    "last_product_id": 145
  }
}
```

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "No autorizado para realizar esta acción"
}
```

**Respuesta error (503 Service Unavailable):**
```json
{
  "success": false,
  "error": "El sistema contable no está disponible en este momento"
}
```

### POST /api/sync/orders

Envía pedidos completados al sistema contable.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "order_ids": [123, 124, 125],
  "include_details": true
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "total_sent": 3,
    "successful": 3,
    "failed": 0,
    "details": [
      {
        "order_id": 123,
        "external_id": "INV-2023-0587",
        "status": "synced"
      },
      {
        "order_id": 124,
        "external_id": "INV-2023-0588",
        "status": "synced"
      },
      {
        "order_id": 125,
        "external_id": "INV-2023-0589",
        "status": "synced"
      }
    ]
  }
}
```

**Respuesta error parcial (207 Multi-Status):**
```json
{
  "success": true,
  "data": {
    "total_sent": 3,
    "successful": 2,
    "failed": 1,
    "details": [
      {
        "order_id": 123,
        "external_id": "INV-2023-0587",
        "status": "synced"
      },
      {
        "order_id": 124,
        "external_id": "INV-2023-0588",
        "status": "synced"
      },
      {
        "order_id": 125,
        "status": "error",
        "error_message": "Invalid product codes found in order"
      }
    ]
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "No se proporcionaron IDs de pedidos válidos"
}
```

**Respuesta error (503 Service Unavailable):**
```json
{
  "success": false,
  "error": "El sistema contable no está disponible en este momento"
}
```

### GET /api/sync/status

Verifica el estado de sincronización con el sistema contable.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "connection_status": "online",
    "last_sync_products": "2023-06-15T10:30:45Z",
    "last_sync_orders": "2023-06-15T11:15:22Z",
    "pending_orders": 5,
    "system_version": "5.2.1",
    "api_version": "2.1.0"
  }
}
```

**Respuesta parcial (200 OK):**
```json
{
  "success": true,
  "data": {
    "connection_status": "degraded",
    "last_sync_products": "2023-06-14T22:10:15Z",
    "last_sync_orders": "2023-06-14T22:45:30Z",
    "pending_orders": 12,
    "system_version": "5.2.1",
    "api_version": "2.1.0",
    "warnings": [
      "Latencia alta detectada",
      "Algunas operaciones pueden presentar retrasos"
    ]
  }
}
```

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "No autorizado para realizar esta acción"
}
```

**Respuesta error (503 Service Unavailable):**
```json
{
  "success": false,
  "error": "No se puede conectar con el sistema contable",
  "data": {
    "connection_status": "offline",
    "last_sync_products": "2023-06-14T08:15:30Z",
    "last_sync_orders": "2023-06-14T08:15:30Z",
    "pending_orders": 18
  }
}
```
