import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many authentication attempts from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  handler: (_req: Request, res: Response) => {
    res.status(429).json({
      error: 'TooManyRequestsError',
      message: 'Too many authentication attempts from this IP, please try again later.'
    });
  }
});

