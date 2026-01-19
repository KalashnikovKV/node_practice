import express, { Express } from 'express';
import cors from 'cors';
import compression from 'compression';
import path from 'path';
import { engine } from 'express-handlebars';
import swaggerUi from 'swagger-ui-express';
import { appConfig } from './config/app.config';
import { setupContainer } from './container/setup';
import { swaggerSpec } from './config/swagger.config';

setupContainer();

import apiRoutes from './routes';
import { authenticate } from './middleware/auth.middleware';
import { requireMinRole } from './middleware/role.middleware';
import { UserRole } from './types/UserRole';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

const app: Express = express();

app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (!appConfig.isTest) {
  const expressStatusMonitor = require('express-status-monitor');
  app.use('/status', authenticate);
  app.use('/status', requireMinRole(UserRole.TEACHER));
  app.use(expressStatusMonitor({
    path: '/status',
    title: 'Server Status',
    theme: 'default',
    healthChecks: []
  }));
} else {
  app.use('/status', authenticate);
  app.use('/status', requireMinRole(UserRole.TEACHER));
  app.get('/status', (_req, res) => {
    res.json({ message: 'Status monitoring is disabled in test environment' });
  });
}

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

export default app;

