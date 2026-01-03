type LogLevel = 'debug' | 'info' | 'warn' | 'error';

class Logger {
  private isDevelopment: boolean;

  constructor(isDevelopment: boolean = false) {
    this.isDevelopment = isDevelopment;
  }

  private formatMessage(level: LogLevel, message: string, data?: any): string {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
    
    if (data) {
      try {
        const safeData = this.sanitizeData(data);
        return `${prefix} ${message} ${JSON.stringify(safeData, null, 2)}`;
      } catch (e) {
        return `${prefix} ${message} ${String(data)}`;
      }
    }
    
    return `${prefix} ${message}`;
  }

  private sanitizeData(data: any): any {
    if (data instanceof Error) {
      return {
        message: data.message,
        stack: data.stack,
        name: data.name
      };
    }
    
    if (typeof data === 'object' && data !== null) {
      const seen = new WeakSet();
      return JSON.parse(JSON.stringify(data, (_key, value) => {
        if (typeof value === 'object' && value !== null) {
          if (seen.has(value)) {
            return '[Circular]';
          }
          seen.add(value);
        }
        if (value instanceof Error) {
          return {
            message: value.message,
            stack: value.stack,
            name: value.name
          };
        }
        return value;
      }));
    }
    
    return data;
  }

  private log(level: LogLevel, message: string, data?: any): void {
    const formatted = this.formatMessage(level, message, data);
    
    switch (level) {
      case 'debug':
        if (this.isDevelopment) {
          console.debug(formatted);
        }
        break;
      case 'info':
        console.info(formatted);
        break;
      case 'warn':
        console.warn(formatted);
        break;
      case 'error':
        console.error(formatted);
        break;
    }
  }

  debug(message: string, data?: any): void {
    this.log('debug', message, data);
  }

  info(message: string, data?: any): void {
    this.log('info', message, data);
  }

  warn(message: string, data?: any): void {
    this.log('warn', message, data);
  }

  error(message: string, data?: any): void {
    this.log('error', message, data);
  }
}

export const logger = new Logger(process.env.NODE_ENV === 'development');

