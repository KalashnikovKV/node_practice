import winston from 'winston';
import path from 'path';
import { appConfig } from '../config/app.config';

const logDir = path.join(process.cwd(), 'logs');

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta, null, 2)}`;
    }
    return msg;
  })
);

const transports: winston.transport[] = [];

if (appConfig.isProduction) {
  transports.push(
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      format: logFormat,
      maxsize: 5242880,
      maxFiles: 5
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      format: logFormat,
      maxsize: 5242880,
      maxFiles: 5
    })
  );
} else {
  transports.push(
    new winston.transports.Console({
      format: consoleFormat
    })
  );
}

const winstonLogger = winston.createLogger({
  level: appConfig.isDevelopment ? 'debug' : 'info',
  format: logFormat,
  defaultMeta: { service: 'students-management-api' },
  transports,
  exceptionHandlers: appConfig.isProduction
    ? [
        new winston.transports.File({
          filename: path.join(logDir, 'exceptions.log')
        })
      ]
    : [new winston.transports.Console({ format: consoleFormat })],
  rejectionHandlers: appConfig.isProduction
    ? [
        new winston.transports.File({
          filename: path.join(logDir, 'rejections.log')
        })
      ]
    : [new winston.transports.Console({ format: consoleFormat })]
});

class Logger {
  debug(message: string, data?: any): void {
    winstonLogger.debug(message, data);
  }

  info(message: string, data?: any): void {
    winstonLogger.info(message, data);
  }

  warn(message: string, data?: any): void {
    winstonLogger.warn(message, data);
  }

  error(message: string, data?: any): void {
    winstonLogger.error(message, data);
  }
}

export const logger = new Logger();
