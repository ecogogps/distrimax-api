import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { ApiError } from './error.middleware';
import logger from '../utils/logger';

// Ensure upload directory exists
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const fileExt = path.extname(file.originalname);
    const fileName = `${uuidv4()}${fileExt}`;
    cb(null, fileName);
  }
});

// File filter to accept only images
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de archivo no soportado. Solo se permiten imágenes (JPEG, PNG, GIF, WEBP).'));
  }
};

// Configure upload settings
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

/**
 * Middleware to handle image uploads
 * @param fieldName The name of the field in the form that contains the image
 */
export const uploadImageMiddleware = (fieldName: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const uploadHandler = upload.single(fieldName);
    
    uploadHandler(req, res, (err) => {
      if (err) {
        logger.error(`Upload error: ${err.message}`);
        return next(new ApiError(400, err.message));
      }
      
      // If file uploaded, add the file path to the body
      if (req.file) {
        const baseUrl = process.env.API_BASE_URL || `http://${req.get('host')}`;
        const relativePath = `/uploads/${req.file.filename}`;
        req.body.image_url = `${baseUrl}${relativePath}`;
        logger.info(`File uploaded: ${req.body.image_url}`);
      }
      
      next();
    });
  };
};

/**
 * Middleware to handle multiple image uploads
 * @param fieldName The name of the field in the form that contains the images
 * @param maxCount Maximum number of files to upload
 */
export const uploadMultipleImagesMiddleware = (fieldName: string, maxCount: number = 5) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const uploadHandler = upload.array(fieldName, maxCount);
    
    uploadHandler(req, res, (err) => {
      if (err) {
        logger.error(`Upload error: ${err.message}`);
        return next(new ApiError(400, err.message));
      }
      
      // If files uploaded, add the file paths to the body
      if (req.files && Array.isArray(req.files)) {
        const baseUrl = process.env.API_BASE_URL || `http://${req.get('host')}`;
        
        const imageUrls = (req.files as Express.Multer.File[]).map(file => {
          const relativePath = `/uploads/${file.filename}`;
          return `${baseUrl}${relativePath}`;
        });
        
        req.body.image_urls = imageUrls;
        logger.info(`Files uploaded: ${imageUrls.length}`);
      }
      
      next();
    });
  };
};
