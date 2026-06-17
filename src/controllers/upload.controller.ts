import { Request, Response, NextFunction } from 'express';
import { UploadService } from '../services/upload.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';
import path from 'path';
import fs from 'fs';

/**
 * Controlador para manejo de subida de archivos
 */
export class UploadController {
  /**
   * Sube un archivo al servidor
   * Se espera que el middleware uploadImageMiddleware haya procesado el archivo previamente
   */
  static async uploadImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new ApiError(400, 'No se ha proporcionado una imagen');
      }

      const baseUrl = process.env.API_BASE_URL || `http://${req.get('host')}`;
      const relativePath = `/uploads/${req.file.filename}`;
      const imageUrl = `${baseUrl}${relativePath}`;

      res.status(201).json({
        success: true,
        data: {
          url: imageUrl,
          filename: req.file.filename,
          originalname: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype
        }
      });
      
    } catch (error) {
      next(error);
    }
  }

  /**
   * Sube múltiples imágenes al servidor
   */
  static async uploadMultipleImages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        throw new ApiError(400, 'No se han proporcionado imágenes');
      }

      const baseUrl = process.env.API_BASE_URL || `http://${req.get('host')}`;
      const images = (req.files as Express.Multer.File[]).map(file => {
        const relativePath = `/uploads/${file.filename}`;
        return {
          url: `${baseUrl}${relativePath}`,
          filename: file.filename,
          originalname: file.originalname,
          size: file.size,
          mimetype: file.mimetype
        };
      });

      res.status(201).json({
        success: true,
        data: images
      });
      
    } catch (error) {
      next(error);
    }
  }

  /**
   * Elimina una imagen del servidor
   */
  static async deleteImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { filename } = req.params;

      if (!filename) {
        throw new ApiError(400, 'Nombre de archivo requerido');
      }

      await UploadService.deleteImage(filename);

      res.status(200).json({
        success: true,
        message: 'Imagen eliminada correctamente'
      });
      
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtiene información sobre todas las imágenes subidas
   */
  static async getAllImages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      
      const result = await UploadService.getAllImages(page, limit);
      
      res.status(200).json({
        success: true,
        data: {
          images: result.images,
          pagination: {
            total: result.total,
            page,
            limit,
            pages: Math.ceil(result.total / limit)
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }
}
