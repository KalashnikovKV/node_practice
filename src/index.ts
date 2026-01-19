import app from './app';
import { appConfig } from './config/app.config';
import { testConnection, sequelize } from './database/database.client';
import { logger } from './utils/logger';
import { logError } from './utils/errorLogger';

const PORT = appConfig.port;

async function startServer(): Promise<void> {
  try {
    if (!appConfig.jwt.secret) {
      logger.warn('JWT_SECRET is not configured. Authentication endpoints will not work.');
    } else if (appConfig.jwt.secret.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters long');
    }

    await testConnection();
    logger.info('Database connection established');
    
    const server = app.listen(PORT, () => {
      logger.info(`Server is running on http://localhost:${PORT}`);
      logger.info(`API available at http://localhost:${PORT}/api`);
      logger.info(`Frontend available at http://localhost:${PORT}`);
    });

    const shutdown = async (signal: string) => {
      logger.info(`${signal} received. Starting graceful shutdown...`);
      server.close(async () => {
        logger.info('HTTP server closed');
        try {
          await sequelize.close();
          logger.info('Database connection closed');
          process.exit(0);
        } catch (error) {
          logError('Error during shutdown', error);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    logError('Failed to start server', error);
    process.exit(1);
  }
}

startServer();
