import { Sequelize } from 'sequelize';
import { appConfig } from '../config/app.config';
import { logger } from '../utils/logger';
import { logError } from '../utils/errorLogger';

const databaseUrl = appConfig.database.url;

if (!databaseUrl) {
  throw new Error('DATABASE_URL environment variable is not set');
}

export const sequelize = new Sequelize(databaseUrl, {
  dialect: 'postgres',
  logging: appConfig.isDevelopment ? (msg: string) => logger.debug(msg) : false,
  dialectOptions: {
    connectTimeout: 30000,
    ssl: databaseUrl.includes('pooler.supabase.com') ? {
      require: true,
      rejectUnauthorized: false
    } : false,
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  retry: {
    max: 3
  }
});

export async function testConnection(): Promise<void> {
  try {
    await sequelize.authenticate();
    logger.info('Database connection has been established successfully.');
  } catch (error) {
    logError('Unable to connect to the database', error);
    throw error;
  }
}

