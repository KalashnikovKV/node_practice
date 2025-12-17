import express, { Express } from 'express';
import cors from 'cors';
import path from 'path';
import { engine } from 'express-handlebars';
import { appConfig } from './config/app.config';
import { setupContainer } from './container/setup';
import { logger } from './utils/logger';

setupContainer();

import { testConnection } from './database/database.client';
import apiRoutes from './routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

const app: Express = express();
const PORT = appConfig.port;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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

app.use('/api', apiRoutes);

app.use(notFoundHandler);

app.use(errorHandler);

async function startServer(): Promise<void> {
  try {
    await testConnection();
    logger.info('Database connection established');
    
    app.listen(PORT, () => {
      logger.info(`Server is running on http://localhost:${PORT}`);
      logger.info(`API available at http://localhost:${PORT}/api`);
      logger.info(`Frontend available at http://localhost:${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
}

startServer();

