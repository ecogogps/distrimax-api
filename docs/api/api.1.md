# 1. Autenticación y Usuarios

Esta sección documenta todos los endpoints relacionados con la autenticación de usuarios, registro, gestión de perfiles y administración de usuarios.

## Endpoints de Autenticación

### POST /api/auth/login

Inicia sesión de usuario y retorna un token de autenticación.

**Permisos:** Público

**Request Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña123"
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "usuario@ejemplo.com",
      "first_name": "Nombre",
      "last_name": "Apellido",
      "role": {
        "id": 3,
        "name": "customer"
      }
    }
  }
}
```

**Respuesta error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Credenciales inválidas"
}
```

### POST /api/auth/register

Registra un nuevo usuario cliente en el sistema.

**Permisos:** Público

**Request Body:**
```json
{
  "email": "nuevo@ejemplo.com",
  "password": "contraseña123",
  "first_name": "Nombre",
  "last_name": "Apellido",
  "phone": "1234567890"
}
```

**Respuesta exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 5,
      "email": "nuevo@ejemplo.com",
      "first_name": "Nombre",
      "last_name": "Apellido",
      "role": {
        "id": 3,
        "name": "customer"
      }
    }
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "El email ya está registrado"
}
```

### POST /api/auth/logout

Cierra la sesión del usuario actual.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Sesión cerrada correctamente"
}
```

### POST /api/auth/forgot-password

Solicita un token de recuperación de contraseña.

**Permisos:** Público

**Request Body:**
```json
{
  "email": "usuario@ejemplo.com"
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Se ha enviado un correo con instrucciones para restablecer la contraseña"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Email no encontrado"
}
```

### POST /api/auth/reset-password

Restablece la contraseña utilizando el token recibido.

**Permisos:** Público (con token válido)

**Request Body:**
```json
{
  "token": "token-de-recuperacion",
  "password": "nueva-contraseña"
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Contraseña actualizada correctamente"
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "Token inválido o expirado"
}
```

### GET /api/auth/profile

Obtiene el perfil del usuario actualmente autenticado.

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
    "email": "usuario@ejemplo.com",
    "first_name": "Nombre",
    "last_name": "Apellido",
    "phone": "1234567890",
    "role": {
      "id": 3,
      "name": "customer"
    },
    "created_at": "2023-05-15T10:30:00Z"
  }
}
```

### PUT /api/auth/profile

Actualiza el perfil del usuario actualmente autenticado.

**Permisos:** Usuario autenticado

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "first_name": "Nuevo Nombre",
  "last_name": "Nuevo Apellido",
  "phone": "0987654321"
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "usuario@ejemplo.com",
    "first_name": "Nuevo Nombre",
    "last_name": "Nuevo Apellido",
    "phone": "0987654321"
  }
}
```

## Endpoints de Administración de Usuarios

### GET /api/users

Lista todos los usuarios del sistema.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Query Parameters:**
- `page`: Número de página (por defecto: 1)
- `limit`: Cantidad de registros por página (por defecto: 20)
- `role_id`: Filtrar por rol (opcional)
- `search`: Buscar por nombre o email (opcional)

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": 1,
        "email": "admin@ejemplo.com",
        "first_name": "Admin",
        "last_name": "Usuario",
        "role": {
          "id": 1,
          "name": "admin"
        },
        "is_active": true,
        "last_login": "2023-05-20T14:30:00Z"
      },
      {
        "id": 2,
        "email": "cliente@ejemplo.com",
        "first_name": "Cliente",
        "last_name": "Usuario",
        "role": {
          "id": 3,
          "name": "customer"
        },
        "is_active": true,
        "last_login": "2023-05-19T09:45:00Z"
      }
    ],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 20,
      "pages": 3
    }
  }
}
```

### GET /api/users/:id

Obtiene información detallada de un usuario específico.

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
    "id": 1,
    "email": "usuario@ejemplo.com",
    "first_name": "Nombre",
    "last_name": "Apellido",
    "phone": "1234567890",
    "role": {
      "id": 3,
      "name": "customer"
    },
    "is_active": true,
    "created_at": "2023-04-10T08:30:00Z",
    "updated_at": "2023-05-15T10:30:00Z",
    "last_login": "2023-05-20T14:30:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Usuario no encontrado"
}
```

### PUT /api/users/:id

Actualiza la información de un usuario específico.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "first_name": "Nombre Modificado",
  "last_name": "Apellido Modificado",
  "phone": "1122334455",
  "role_id": 2,
  "is_active": true
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "usuario@ejemplo.com",
    "first_name": "Nombre Modificado",
    "last_name": "Apellido Modificado",
    "phone": "1122334455",
    "role": {
      "id": 2,
      "name": "assistant"
    },
    "is_active": true
  }
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```

### DELETE /api/users/:id

Desactiva un usuario en el sistema (no lo elimina físicamente).

**Permisos:** Admin

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Usuario desactivado correctamente"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```
