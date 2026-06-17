import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

/**
 * Middleware to log all incoming requests and outgoing responses
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  // Generate a unique request ID
  const requestId = Math.random().toString(36).substring(2, 15);
  
  // Store the start time
  const startTime = Date.now();
  
  // Log the request
  logger.info(`[${requestId}] REQUEST ${req.method} ${req.originalUrl}`);
  logger.debug(`[${requestId}] Headers: ${JSON.stringify(req.headers)}`);
  
  if (req.body && Object.keys(req.body).length > 0) {
    // Don't log sensitive information like passwords
    const sanitizedBody = { ...req.body };
    if (sanitizedBody.password) sanitizedBody.password = '******';
    if (sanitizedBody.current_password) sanitizedBody.current_password = '******';
    if (sanitizedBody.new_password) sanitizedBody.new_password = '******';
    
    logger.debug(`[${requestId}] Body: ${JSON.stringify(sanitizedBody)}`);
  }
  
  // Capture and log the response
  const originalSend = res.send;
  res.send = function(body): Response {
    const responseTime = Date.now() - startTime;
    
    logger.info(`[${requestId}] RESPONSE ${res.statusCode} [${responseTime}ms]`);
    
    // Log response body if not too large and not a binary stream
    if (body && typeof body === 'string' && body.length < 1000) {
      try {
        // Try to parse as JSON to make it prettier in logs
        const parsed = JSON.parse(body);
        logger.debug(`[${requestId}] Response body: ${JSON.stringify(parsed)}`);
      } catch (e) {
        // Not JSON, log as is
        logger.debug(`[${requestId}] Response body: ${body}`);
      }
    }
    
    return originalSend.call(this, body);
  };
  
  next();
};
