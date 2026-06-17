# 2. Productos y Categorías

Esta sección documenta todos los endpoints relacionados con la gestión de productos y categorías, incluyendo listado, creación, actualización y eliminación.

## Endpoints de Productos

### GET /api/products

Lista todos los productos disponibles.

**Permisos:** Público

**Query Parameters:**
- `page`: Número de página (por defecto: 1)
- `limit`: Cantidad de registros por página (por defecto: 20)
- `category_id`: Filtrar por categoría (opcional)
- `search`: Buscar por nombre o descripción (opcional)
- `sort`: Campo para ordenar (por defecto: "name")
- `order`: Dirección de ordenamiento ("asc", "desc") (por defecto: "asc")

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 1,
        "name": "Producto Ejemplo",
        "description": "Descripción del producto",
        "price": 19.99,
        "stock": 100,
        "image_url": "https://ejemplo.com/imagen.jpg",
        "sku": "PROD-001",
        "category": {
          "id": 3,
          "name": "Categoría Ejemplo"
        },
        "is_active": true
      },
      {
        "id": 2,
        "name": "Otro Producto",
        "description": "Otra descripción",
        "price": 29.99,
        "stock": 50,
        "image_url": "https://ejemplo.com/imagen2.jpg",
        "sku": "PROD-002",
        "category": {
          "id": 2,
          "name": "Otra Categoría"
        },
        "is_active": true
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

### GET /api/products/:id

Obtiene información detallada de un producto específico.

**Permisos:** Público

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Producto Ejemplo",
    "description": "Descripción detallada del producto",
    "price": 19.99,
    "stock": 100,
    "image_url": "https://ejemplo.com/imagen.jpg",
    "sku": "PROD-001",
    "category": {
      "id": 3,
      "name": "Categoría Ejemplo"
    },
    "is_active": true,
    "created_at": "2023-05-10T08:30:00Z",
    "updated_at": "2023-05-15T10:30:00Z"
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

### POST /api/products

Crea un nuevo producto en el sistema.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "name": "Nuevo Producto",
  "description": "Descripción del nuevo producto",
  "price": 25.99,
  "stock": 75,
  "image_url": "https://ejemplo.com/imagen_nueva.jpg",
  "sku": "PROD-003",
  "category_id": 2,
  "is_active": true
}
```

**Respuesta exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 3,
    "name": "Nuevo Producto",
    "description": "Descripción del nuevo producto",
    "price": 25.99,
    "stock": 75,
    "image_url": "https://ejemplo.com/imagen_nueva.jpg",
    "sku": "PROD-003",
    "category": {
      "id": 2,
      "name": "Categoría Ejemplo"
    },
    "is_active": true,
    "created_at": "2023-06-01T14:25:00Z",
    "updated_at": "2023-06-01T14:25:00Z"
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "El SKU ya existe"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```

### PUT /api/products/:id

Actualiza la información de un producto existente.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "name": "Producto Actualizado",
  "description": "Descripción actualizada",
  "price": 22.99,
  "stock": 120,
  "image_url": "https://ejemplo.com/imagen_actualizada.jpg",
  "category_id": 4,
  "is_active": true
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Producto Actualizado",
    "description": "Descripción actualizada",
    "price": 22.99,
    "stock": 120,
    "image_url": "https://ejemplo.com/imagen_actualizada.jpg",
    "sku": "PROD-001",
    "category": {
      "id": 4,
      "name": "Nueva Categoría"
    },
    "is_active": true,
    "updated_at": "2023-06-05T09:15:00Z"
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

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```

### DELETE /api/products/:id

Desactiva un producto en el sistema (no lo elimina físicamente).

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Producto desactivado correctamente"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Producto no encontrado"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```

## Endpoints de Categorías

### GET /api/categories

Lista todas las categorías disponibles.

**Permisos:** Público

**Query Parameters:**
- `page`: Número de página (por defecto: 1)
- `limit`: Cantidad de registros por página (por defecto: 20)

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": 1,
        "name": "Electrónicos",
        "description": "Productos electrónicos y tecnología",
        "image_url": "https://ejemplo.com/categorias/electronicos.jpg",
        "is_active": true
      },
      {
        "id": 2,
        "name": "Hogar",
        "description": "Productos para el hogar",
        "image_url": "https://ejemplo.com/categorias/hogar.jpg",
        "is_active": true
      }
    ],
    "pagination": {
      "total": 8,
      "page": 1,
      "limit": 20,
      "pages": 1
    }
  }
}
```

### GET /api/categories/:id

Obtiene información detallada de una categoría específica.

**Permisos:** Público

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Electrónicos",
    "description": "Productos electrónicos y tecnología",
    "image_url": "https://ejemplo.com/categorias/electronicos.jpg",
    "is_active": true,
    "created_at": "2023-04-10T08:30:00Z",
    "updated_at": "2023-05-15T10:30:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Categoría no encontrada"
}
```

### GET /api/categories/:id/products

Lista todos los productos pertenecientes a una categoría específica.

**Permisos:** Público

**Query Parameters:**
- `page`: Número de página (por defecto: 1)
- `limit`: Cantidad de registros por página (por defecto: 20)
- `sort`: Campo para ordenar (por defecto: "name")
- `order`: Dirección de ordenamiento ("asc", "desc") (por defecto: "asc")

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "category": {
      "id": 1,
      "name": "Electrónicos",
      "description": "Productos electrónicos y tecnología"
    },
    "products": [
      {
        "id": 5,
        "name": "Smartphone XYZ",
        "description": "Smartphone de última generación",
        "price": 499.99,
        "stock": 30,
        "image_url": "https://ejemplo.com/smartphone.jpg",
        "sku": "ELEC-001",
        "is_active": true
      },
      {
        "id": 8,
        "name": "Tablet ABC",
        "description": "Tablet con pantalla HD",
        "price": 299.99,
        "stock": 45,
        "image_url": "https://ejemplo.com/tablet.jpg",
        "sku": "ELEC-002",
        "is_active": true
      }
    ],
    "pagination": {
      "total": 12,
      "page": 1,
      "limit": 20,
      "pages": 1
    }
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Categoría no encontrada"
}
```

### POST /api/categories

Crea una nueva categoría en el sistema.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "name": "Nueva Categoría",
  "description": "Descripción de la nueva categoría",
  "image_url": "https://ejemplo.com/categorias/nueva.jpg",
  "is_active": true
}
```

**Respuesta exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 9,
    "name": "Nueva Categoría",
    "description": "Descripción de la nueva categoría",
    "image_url": "https://ejemplo.com/categorias/nueva.jpg",
    "is_active": true,
    "created_at": "2023-06-01T14:25:00Z",
    "updated_at": "2023-06-01T14:25:00Z"
  }
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "Ya existe una categoría con ese nombre"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```

### PUT /api/categories/:id

Actualiza la información de una categoría existente.

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Request Body:**
```json
{
  "name": "Categoría Actualizada",
  "description": "Descripción actualizada de la categoría",
  "image_url": "https://ejemplo.com/categorias/actualizada.jpg",
  "is_active": true
}
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 3,
    "name": "Categoría Actualizada",
    "description": "Descripción actualizada de la categoría",
    "image_url": "https://ejemplo.com/categorias/actualizada.jpg",
    "is_active": true,
    "updated_at": "2023-06-05T09:15:00Z"
  }
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Categoría no encontrada"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```

### DELETE /api/categories/:id

Desactiva una categoría en el sistema (no la elimina físicamente).

**Permisos:** Admin, Assistant

**Headers:**
```
Authorization: Bearer [token]
```

**Respuesta exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Categoría desactivada correctamente"
}
```

**Respuesta error (404 Not Found):**
```json
{
  "success": false,
  "error": "Categoría no encontrada"
}
```

**Respuesta error (403 Forbidden):**
```json
{
  "success": false,
  "error": "No tiene permisos para realizar esta acción"
}
```

**Respuesta error (400 Bad Request):**
```json
{
  "success": false,
  "error": "No se puede eliminar la categoría porque tiene productos asociados"
}
```
