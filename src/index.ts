import { start } from './config/server';
import { testConnection } from './config/database';
import logger from './utils/logger';

// Start the application
const startApp = async (): Promise<void> => {
  try {
    // Test database connection
    await testConnection();
    
    // Start the Express server
    start();
    
    logger.info('Distrimax API initialized successfully');
  } catch (error) {
    logger.error(`Failed to start application: ${error instanceof Error ? error.message : 'Unknown error'}`);
    process.exit(1);
  }
};

// Run the application
startApp();
