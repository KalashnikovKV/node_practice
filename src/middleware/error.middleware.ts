import { Request, Response, NextFunction } from 'express';
import { ValidationError as SequelizeValidationError } from 'sequelize';
import { AppError, ValidationError } from '../errors/AppError';
import { logger } from '../utils/logger';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  logger.error('Error occurred', {
    error: err.message,
    stack: err.stack,
    name: err.name
  });

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.name,
      message: err.message,
      ...(err instanceof ValidationError && err.details ? { details: err.details } : {})
    });
    return;
  }

  if (err instanceof SequelizeValidationError) {
    res.status(400).json({
      error: 'Database validation error',
      details: err.errors.map((e) => ({
        field: e.path || 'unknown',
        message: e.message
      }))
    });
    return;
  }

  if (err.name === 'SequelizeConnectionError' || err.name === 'SequelizeDatabaseError') {
    res.status(500).json({
      error: 'Database error',
      message: 'An error occurred while connecting to the database'
    });
    return;
  }

  const isDevelopment = process.env.NODE_ENV === 'development';
  res.status(500).json({
    error: 'Internal server error',
    message: isDevelopment ? err.message : 'Something went wrong',
    ...(isDevelopment ? { stack: err.stack } : {})
  });
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.method} ${req.path} not found`
  });
}
