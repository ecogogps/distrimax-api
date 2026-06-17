import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

// Custom API error class
export class ApiError extends Error {
  statusCode: number;
  
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

// Global error handler middleware
export const errorHandler = (
  error: Error | ApiError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = 'statusCode' in error ? error.statusCode : 500;
  const message = error.message || 'Internal server error';
  
  // Log the error with more details
  logger.error(`Error ${statusCode} - ${message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  logger.error(`Request body: ${JSON.stringify(req.body || {})}`);
  logger.error(`Request params: ${JSON.stringify(req.params || {})}`);
  logger.error(`Request query: ${JSON.stringify(req.query || {})}`);
  logger.error(`Error stack: ${error.stack || 'No stack trace'}`);
  
  // Send response to client
  res.status(statusCode).json({
    success: false,
    error: message,
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
  });
};

// 404 Not found middleware
export const notFound = (req: Request, res: Response, next: NextFunction): void => {
  const error = new ApiError(404, `Resource not found - ${req.originalUrl}`);
  next(error);
};
