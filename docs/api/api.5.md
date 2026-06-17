# 5. Direcciones

Esta sección documenta todos los endpoints relacionados con la gestión de direcciones de usuarios para entregas de pedidos.

## Endpoints de Direcciones

### GET /api/addresses

Lista todas las direcciones del usuario actualmente autenticado.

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
      "address": "Carrera 45 #78-23, Apto 302",
      "location": "Bogotá, Cundinamarca",
      "reference": "Edificio Torres del Parque",
      "is_default": true,
      "created_at": "2023-05-10T14:30:00Z",
      "updated_at": "2023-05-10T14:30:00Z"
    },
    {
      "id": 2,
      "address": "Calle 80 #25-40",
      "location": "Medellín, Antioquia",
      "reference": null,
      "is_default": false,
      "created_at": "2023-05-15T10:20:00Z",
      "updated_at": "2023-05-15T10:20:00Z"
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

### GET /api/addresses/:id

Obtiene información detallada de una dirección específica.

**Permisos:** Usuario autenticado (solo direcciones propias)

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
    "user_id": 5,
    "address": "Carrera 45 #78-23, Apto 302",
    "location": "Bogotá, Cundinamarca",
    "reference": "Edificio Torres del Parque",
    "is_default": true,
    "created_at": "2023-05-10T14:30:00Z",
    "updated_at": "2023-05-10T14:30:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Dirección no encontrada"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para ver esta dirección"
}
```

### POST /api/addresses

Crea una nueva dirección para el usuario actual.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "address": "Avenida 68 #35-10, Casa 5",
  "location": "Cali, Valle del Cauca",
  "reference": "Cerca al Parque del Azúcar",
  "is_default": false
}
```

**Respuesta exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 3,
    "address": "Avenida 68 #35-10, Casa 5",
    "location": "Cali, Valle del Cauca",
    "reference": "Cerca al Parque del Azúcar",
    "is_default": false,
    "created_at": "2023-06-02T09:15:00Z",
    "updated_at": "2023-06-02T09:15:00Z"
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "La dirección es requerida"
}
```

```json
{
  "success": false,
  "error": "La ubicación es requerida"
}
```

### PUT /api/addresses/:id

Actualiza una dirección existente.

**Permisos:** Usuario autenticado (solo direcciones propias)

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "address": "Avenida 70 #35-10",
  "location": "Cali, Valle del Cauca",
  "reference": "Edificio Parque Central, Apto 502"
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 3,
    "address": "Avenida 70 #35-10",
    "location": "Cali, Valle del Cauca",
    "reference": "Edificio Parque Central, Apto 502",
    "is_default": false,
    "created_at": "2023-06-02T09:15:00Z",
    "updated_at": "2023-06-03T11:20:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Dirección no encontrada"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para modificar esta dirección"
}
```

### DELETE /api/addresses/:id

Elimina una dirección existente.

**Permisos:** Usuario autenticado (solo direcciones propias)

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Dirección eliminada correctamente"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Dirección no encontrada"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para eliminar esta dirección"
}
```

### PUT /api/addresses/:id/default

Establece una dirección como predeterminada para el usuario actual.

**Permisos:** Usuario autenticado (solo direcciones propias)

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Dirección establecida como predeterminada",
  "data": {
    "id": 2,
    "is_default": true,
    "updated_at": "2023-06-04T16:45:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Dirección no encontrada"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para modificar esta dirección"
}
```
