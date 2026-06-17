# 8. Notificaciones

Esta sección documenta todos los endpoints relacionados con las notificaciones para los usuarios.

## Endpoints de Notificaciones

### GET /api/notifications

Obtiene las notificaciones del usuario actualmente autenticado.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Query Parameters:**
- `page`: Número de página (por defecto: 1)
- `limit`: Cantidad de registros por página (por defecto: 20)
- `read`: Filtrar por estado de lectura (true/false, opcional)

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": 1,
        "title": "Pedido confirmado",
        "message": "Su pedido #12345 ha sido confirmado",
        "is_read": false,
        "type": "order_status",
        "reference_id": 12345,
        "created_at": "2023-06-15T08:30:00Z"
      },
      {
        "id": 2,
        "title": "Oferta especial",
        "message": "¡50% descuento en productos seleccionados!",
        "is_read": true,
        "type": "promotion",
        "reference_id": 5,
        "created_at": "2023-06-10T14:20:00Z"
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

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "No autorizado. Inicie sesión para continuar."
}
```

### PUT /api/notifications/:id/read

Marca una notificación específica como leída.

**Permisos:** Usuario autenticado (solo sus propias notificaciones)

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
    "is_read": true,
    "updated_at": "2023-06-15T09:45:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Notificación no encontrada"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para acceder a esta notificación"
}
```

### PUT /api/notifications/read-all

Marca todas las notificaciones del usuario como leídas.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Todas las notificaciones marcadas como leídas",
  "data": {
    "count": 8,
    "updated_at": "2023-06-15T10:30:00Z"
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

### DELETE /api/notifications/:id

Elimina una notificación específica.

**Permisos:** Usuario autenticado (solo sus propias notificaciones)

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Notificación eliminada correctamente"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Notificación no encontrada"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para eliminar esta notificación"
}
```

### POST /api/notifications

Crea una nueva notificación en el sistema (solo para administradores y asistentes).

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "user_id": 5,
  "title": "Oferta especial",
  "message": "¡25% descuento en su próxima compra!",
  "type": "promotion",
  "reference_id": 10
}
```

**Respuesta exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 25,
    "user_id": 5,
    "title": "Oferta especial",
    "message": "¡25% descuento en su próxima compra!",
    "is_read": false,
    "type": "promotion",
    "reference_id": 10,
    "created_at": "2023-06-20T16:45:00Z"
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "Datos de notificación incompletos o inválidos"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para crear notificaciones"
}
```
