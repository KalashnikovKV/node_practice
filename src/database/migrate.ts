import { sequelize } from './database.client';
import { logger } from '../utils/logger';
import { logError } from '../utils/errorLogger';

async function migrate(): Promise<void> {
  try {
    logger.info('Starting database migration...');
    
    await sequelize.authenticate();
    logger.info('Database connection established');

    const fs = await import('fs');
    const path = await import('path');
    
    const migrationFilePath = path.resolve(__dirname, 'migration.sql');
    
    let migrationSql: string;
    try {
      migrationSql = fs.readFileSync(migrationFilePath, 'utf-8');
    } catch (error) {
      logError('Failed to read migration file', error);
      throw new Error(`Cannot read migration file: ${migrationFilePath}`);
    }
    
    logger.info('Executing SQL migration...');
    await sequelize.query(migrationSql);
    logger.info('SQL migration executed successfully');

    await import('../models/Role');
    await import('../models/User');
    await import('../models/Subject');
    await import('../models/Student');
    await import('../models/Grade');
    
    logger.info('Models loaded');
    
    await sequelize.sync({ force: false, alter: false });
    logger.info('Database tables synchronized');

    logger.info('Migration completed successfully');
  } catch (error) {
    logError('Migration failed', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

async function undo(): Promise<void> {
  try {
    logger.info('Starting database migration undo...');
    
    await sequelize.authenticate();
    logger.info('Database connection established');

    await sequelize.drop();
    logger.info('Tables dropped');

    logger.info('Migration undo completed successfully');
  } catch (error) {
    logError('Migration undo failed', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

const args = process.argv.slice(2);
if (args.includes('--undo')) {
  undo();
} else {
  migrate();
}

