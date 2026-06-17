# 6. Métodos de Pago

Esta sección documenta todos los endpoints relacionados con los métodos de pago disponibles en el sistema.

## Endpoints de Métodos de Pago

### GET /api/payment-methods

Lista todos los métodos de pago disponibles en el sistema.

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
      "name": "cash",
      "description": "Payment in cash on delivery",
      "is_active": true,
      "created_at": "2023-05-10T08:20:00Z"
    },
    {
      "id": 2,
      "name": "credit_card",
      "description": "Payment with credit card",
      "is_active": true,
      "created_at": "2023-05-15T09:45:00Z"
    }
  ]
}
```

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "No autorizado. Inicie sesión para continuar."
}
```

### GET /api/payment-methods/:id

Obtiene información detallada de un método de pago específico.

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
    "id": 1,
    "name": "cash",
    "description": "Payment in cash on delivery",
    "is_active": true,
    "created_at": "2023-05-10T08:20:00Z",
    "updated_at": "2023-05-10T08:20:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Método de pago no encontrado"
}
```

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "No autorizado. Inicie sesión para continuar."
}
```
