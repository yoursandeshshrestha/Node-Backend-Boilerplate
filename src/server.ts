import { Application } from 'express';
import http from 'node:http';
import config from '@/config/environment';
import { logger } from '@/utils/logger';
import database from '@/config/database';
import createApp from './app';

let server: http.Server | null = null;

export const initializeDatabase = async (): Promise<void> => {
  try {
    await database.connect();
    logger.info('Database initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize database:', error);
    throw error;
  }
};

export const startServer = async (app: Application): Promise<void> => {
  try {
    // Start the server
    server = app.listen(config.PORT, config.HOST, () => {
      logger.info(
        `Server running on http://${config.HOST}:${config.PORT} in ${config.NODE_ENV} mode`
      );
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

export const setupProcessHandlers = (): void => {
  // Graceful shutdown
  const shutdown = (signal: string) => {
    return async () => {
      logger.info(`${signal} received, starting graceful shutdown`);
      const currentServer = server;

      try {
        // Close database connection
        await database.disconnect();
        logger.info('Database disconnected');
      } catch (error) {
        logger.error('Error during database disconnect:', error);
      }

      if (!currentServer) {
        process.exit(0);
      }

      // Stop accepting new connections
      currentServer.close(err => {
        if (err) {
          logger.error('Error during server close:', err);
          process.exit(1);
        }
        logger.info('HTTP server closed gracefully');
        process.exit(0);
      });

      // Force exit after timeout
      setTimeout(() => {
        logger.warn('Forcing shutdown after timeout');
        process.exit(1);
      }, 10000).unref();
    };
  };

  process.on('SIGTERM', shutdown('SIGTERM'));
  process.on('SIGINT', shutdown('SIGINT'));

  // Handle uncaught exceptions
  process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
  });

  // Handle unhandled promise rejections
  process.on(
    'unhandledRejection',
    (reason: unknown, promise: Promise<unknown>) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      process.exit(1);
    }
  );
};

// Main execution
const main = async (): Promise<void> => {
  setupProcessHandlers();

  // Initialize database connection
  await initializeDatabase();

  const app = createApp();
  await startServer(app);
};

// Start the application
main().catch(error => {
  logger.error('Failed to start application:', error);
  process.exit(1);
});
