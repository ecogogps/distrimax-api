import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

const readdir = promisify(fs.readdir);
const stat = promisify(fs.stat);
const unlink = promisify(fs.unlink);

export interface ImageInfo {
  filename: string;
  url: string;
  size: number;
  created: Date;
}

export class UploadService {
  /**
   * Elimina una imagen del servidor
   */
  static async deleteImage(filename: string): Promise<void> {
    try {
      const uploadDir = path.join(process.cwd(), 'uploads');
      const filePath = path.join(uploadDir, filename);

      // Verificar que el archivo exista
      if (!fs.existsSync(filePath)) {
        throw new ApiError(404, 'Imagen no encontrada');
      }

      // Verificar que el nombre del archivo sea seguro (evita path traversal)
      const normalizedPath = path.normalize(filePath);
      if (!normalizedPath.startsWith(uploadDir)) {
        throw new ApiError(400, 'Nombre de archivo inválido');
      }

      // Eliminar el archivo
      await unlink(filePath);
      
      logger.info(`Imagen eliminada: ${filename}`);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error eliminando imagen: ${error instanceof Error ? error.message : 'Error desconocido'}`);
      throw new ApiError(500, 'Error al eliminar la imagen');
    }
  }

  /**
   * Obtiene información sobre todas las imágenes subidas
   */
  static async getAllImages(page: number = 1, limit: number = 20): Promise<{ images: ImageInfo[], total: number }> {
    try {
      const uploadDir = path.join(process.cwd(), 'uploads');
      const baseUrl = process.env.API_BASE_URL || 'http://localhost:3000';

      // Verificar que el directorio exista
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
        return { images: [], total: 0 };
      }

      // Leer todos los archivos en el directorio
      const files = await readdir(uploadDir);

      // Obtener información detallada de cada archivo
      const imagesPromises = files.map(async (filename) => {
        const filePath = path.join(uploadDir, filename);
        const fileStats = await stat(filePath);
        
        return {
          filename,
          url: `${baseUrl}/uploads/${filename}`,
          size: fileStats.size,
          created: fileStats.birthtime
        };
      });

      const allImages = await Promise.all(imagesPromises);
      
      // Ordenar por fecha de creación (más reciente primero)
      allImages.sort((a, b) => b.created.getTime() - a.created.getTime());
      
      // Calcular paginación
      const total = allImages.length;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedImages = allImages.slice(startIndex, endIndex);
      
      return {
        images: paginatedImages,
        total
      };
    } catch (error) {
      logger.error(`Error obteniendo imágenes: ${error instanceof Error ? error.message : 'Error desconocido'}`);
      throw new ApiError(500, 'Error al obtener las imágenes');
    }
  }
}
