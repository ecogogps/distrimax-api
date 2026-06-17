# API de Carga de Imágenes

Esta API permite la gestión de imágenes para la aplicación, incluyendo carga de imágenes individuales o múltiples, listado y eliminación.

## Rutas de la API

Base URL: `/api/uploads`

### Autenticación

Todas las operaciones de la API requieren autenticación mediante JWT.
Incluir el token en el header de la petición:

```
Authorization: Bearer <token>
```

## Endpoints

### Subir una imagen

**Endpoint**: `POST /api/uploads/image`

**Permisos**: Usuario autenticado

**Formato de datos**: `multipart/form-data`

**Campos del formulario**:
- `image`: Archivo de imagen (jpg, png, gif, webp)

**Ejemplo de petición**:
```bash
curl -X POST \
  http://localhost:3000/api/uploads/image \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: multipart/form-data' \
  -F 'image=@/ruta/a/la/imagen.jpg'
```

**Respuesta exitosa** (Código: 201):
```json
{
  "success": true,
  "data": {
    "url": "http://localhost:3000/uploads/a1b2c3d4e5f6.jpg",
    "filename": "a1b2c3d4e5f6.jpg",
    "originalname": "imagen.jpg",
    "size": 12345,
    "mimetype": "image/jpeg"
  }
}
```

**Respuesta de error** (Código: 400):
```json
{
  "success": false,
  "error": "No se ha proporcionado una imagen"
}
```

### Subir múltiples imágenes

**Endpoint**: `POST /api/uploads/images`

**Permisos**: Usuario autenticado

**Formato de datos**: `multipart/form-data`

**Campos del formulario**:
- `images`: Archivos de imagen (jpg, png, gif, webp) - máximo 10 imágenes

**Ejemplo de petición**:
```bash
curl -X POST \
  http://localhost:3000/api/uploads/images \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: multipart/form-data' \
  -F 'images=@/ruta/a/la/imagen1.jpg' \
  -F 'images=@/ruta/a/la/imagen2.jpg'
```

**Respuesta exitosa** (Código: 201):
```json
{
  "success": true,
  "data": [
    {
      "url": "http://localhost:3000/uploads/a1b2c3d4e5f6.jpg",
      "filename": "a1b2c3d4e5f6.jpg",
      "originalname": "imagen1.jpg",
      "size": 12345,
      "mimetype": "image/jpeg"
    },
    {
      "url": "http://localhost:3000/uploads/g7h8i9j0k1l2.jpg",
      "filename": "g7h8i9j0k1l2.jpg",
      "originalname": "imagen2.jpg",
      "size": 67890,
      "mimetype": "image/jpeg"
    }
  ]
}
```

### Listar todas las imágenes

**Endpoint**: `GET /api/uploads`

**Permisos**: Administrador o Asistente

**Parámetros de consulta**:
- `page`: Número de página (por defecto: 1)
- `limit`: Número de elementos por página (por defecto: 20)

**Ejemplo de petición**:
```bash
curl -X GET \
  'http://localhost:3000/api/uploads?page=1&limit=10' \
  -H 'Authorization: Bearer <token>'
```

**Respuesta exitosa** (Código: 200):
```json
{
  "success": true,
  "data": {
    "images": [
      {
        "filename": "a1b2c3d4e5f6.jpg",
        "url": "http://localhost:3000/uploads/a1b2c3d4e5f6.jpg",
        "size": 12345,
        "created": "2023-04-01T15:30:45.123Z"
      },
      ...
    ],
    "pagination": {
      "total": 50,
      "page": 1,
      "limit": 10,
      "pages": 5
    }
  }
}
```

### Eliminar una imagen

**Endpoint**: `DELETE /api/uploads/:filename`

**Permisos**: Administrador o Asistente

**Parámetros de ruta**:
- `filename`: Nombre del archivo a eliminar

**Ejemplo de petición**:
```bash
curl -X DELETE \
  http://localhost:3000/api/uploads/a1b2c3d4e5f6.jpg \
  -H 'Authorization: Bearer <token>'
```

**Respuesta exitosa** (Código: 200):
```json
{
  "success": true,
  "message": "Imagen eliminada correctamente"
}
```

**Respuesta de error** (Código: 404):
```json
{
  "success": false,
  "error": "Imagen no encontrada"
}
```

## Integración con el Frontend

### Subir una imagen

```typescript
// React/TypeScript ejemplo
import axios from 'axios';

const uploadImage = async (file: File) => {
  const formData = new FormData();
  formData.append('image', file);
  
  try {
    const response = await axios.post('/api/uploads/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    return response.data.data.url;
  } catch (error) {
    console.error('Error al subir la imagen:', error);
    throw error;
  }
};
```

### Subir múltiples imágenes

```typescript
// React/TypeScript ejemplo
import axios from 'axios';

const uploadMultipleImages = async (files: File[]) => {
  const formData = new FormData();
  
  files.forEach(file => {
    formData.append('images', file);
  });
  
  try {
    const response = await axios.post('/api/uploads/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    return response.data.data.map((image: any) => image.url);
  } catch (error) {
    console.error('Error al subir las imágenes:', error);
    throw error;
  }
};
```

### Implementación de un componente de carga de imágenes

```tsx
// React/TypeScript ejemplo
import React, { useState } from 'react';
import axios from 'axios';

interface ImageUploaderProps {
  onUploadComplete: (imageUrl: string) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onUploadComplete }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Tipo de archivo no válido. Solo se permiten imágenes JPEG, PNG, GIF o WEBP.');
      return;
    }
    
    // Validar tamaño (máx 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen es demasiado grande. El tamaño máximo es 5MB.');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      const response = await axios.post('/api/uploads/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      onUploadComplete(response.data.data.url);
      setLoading(false);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Error al subir la imagen');
      setLoading(false);
    }
  };
  
  return (
    <div>
      <input 
        type="file" 
        onChange={handleFileChange} 
        accept="image/jpeg,image/png,image/gif,image/webp" 
        disabled={loading} 
      />
      {loading && <p>Subiendo...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
};

export default ImageUploader;
```

## Consideraciones de seguridad

1. **Tipos de archivo**: La API solo permite subir archivos de imagen (JPEG, PNG, GIF, WEBP).
2. **Tamaño de archivo**: El tamaño máximo por archivo es de 5MB.
3. **Transformación de nombres**: Los nombres de archivo originales se transforman en identificadores únicos para evitar conflictos.
4. **Autenticación**: Todas las operaciones requieren autenticación.
5. **Autorización**: Las operaciones de listado y eliminación solo pueden ser realizadas por administradores o asistentes.

## Recomendaciones para el Frontend

1. **Validación previa**: Validar el tipo y tamaño de archivo antes de enviarlo al servidor para mejorar la experiencia del usuario.
2. **Optimización de imágenes**: Considerar comprimir las imágenes en el cliente antes de subirlas para reducir el tamaño de carga.
3. **Mostrar progreso**: Implementar una barra de progreso para cargas de archivos grandes.
4. **Vista previa**: Proporcionar una vista previa de la imagen antes de subirla.
5. **Manejo de errores**: Implementar un manejo adecuado de errores y mostrar mensajes claros al usuario.
