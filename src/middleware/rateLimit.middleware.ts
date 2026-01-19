import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import { appConfig } from '../config/app.config';

const isDevelopment = appConfig.isDevelopment;
const windowMs = isDevelopment ? 15 * 60 * 1000 : 15 * 60 * 1000;
const maxAttempts = isDevelopment ? 50 : 5;

export const authRateLimiter = rateLimit({
  windowMs,
  max: maxAttempts,
  message: 'Too many authentication attempts from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (_req: Request, res: Response) => {
    res.status(429).json({
      error: 'TooManyRequestsError',
      message: 'Too many authentication attempts from this IP, please try again later.'
    });
  }
});

