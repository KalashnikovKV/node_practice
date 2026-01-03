import { logger } from './logger';

export function logError(message: string, error: unknown): void {
  if (error instanceof Error) {
    logger.error(message, {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
  } else {
    logger.error(message, { error: String(error) });
  }
}

