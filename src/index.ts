import express, { Express } from 'express';
import cors from 'cors';
import path from 'path';
import { engine } from 'express-handlebars';
import expressStatusMonitor from 'express-status-monitor';
import swaggerUi from 'swagger-ui-express';
import { appConfig } from './config/app.config';
import { setupContainer } from './container/setup';
import { logger } from './utils/logger';
import { swaggerSpec } from './config/swagger.config';

setupContainer();

import { testConnection, sequelize } from './database/database.client';
import apiRoutes from './routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { logError } from './utils/errorLogger';

const app: Express = express();
const PORT = appConfig.port;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(expressStatusMonitor({
  path: '/status',
  title: 'Server Status',
  theme: 'default',
  healthChecks: []
}));

app.engine('hbs', engine({
  extname: '.hbs',
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views/layouts'),
  partialsDir: path.join(__dirname, 'views/partials')
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (_req, res) => {
  res.render('index', { title: 'Students Management System' });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Students Management API Documentation'
}));

app.use('/api', apiRoutes);

app.use(notFoundHandler);

app.use(errorHandler);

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

