import { Router, Request, Response } from 'express';
import { testConnection } from '../database/database.client';
import { appConfig } from '../config/app.config';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    await testConnection();
    
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: appConfig.env,
      database: 'connected',
      jwt: {
        configured: !!appConfig.jwt.secret,
        expiresIn: appConfig.jwt.expiresIn
      }
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: appConfig.env,
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;

