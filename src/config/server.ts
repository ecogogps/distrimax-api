import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from '../routes';
import { errorHandler, notFound } from '../middlewares/error.middleware';
import { requestLogger } from '../middlewares/request-logger.middleware';
import logger from '../utils/logger';
import { initializeFirebase } from '../../config/firebase';

// Load environment variables
dotenv.config();

// Initialize Firebase
initializeFirebase();

// Create Express application
const app: Application = express();

// Apply middlewares
app.use(cors());
// Request logging middleware (debe ir antes del parseo del body para poder loggear el raw body si es necesario)
app.use(requestLogger);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Apply API routes
app.use('/api', routes);

// Handle 404 errors
app.use(notFound);

// Global error handler
app.use(errorHandler);

// Get port from environment variables
const PORT = process.env.PORT || 3000;

// Server start function
export const start = (): void => {
  app.listen(PORT, () => {
    logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });
};

// Export app for testing purposes
export default app;
