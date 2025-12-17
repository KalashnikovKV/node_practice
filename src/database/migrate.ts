import { sequelize } from './database.client';
import { logger } from '../utils/logger';

async function migrate(): Promise<void> {
  try {
    logger.info('Starting database migration...');
    
    await sequelize.authenticate();
    logger.info('Database connection established');

    await import('../models/Student');
    
    await sequelize.sync({ force: false, alter: true });
    logger.info('Database tables synchronized');

    logger.info('Migration completed successfully');
  } catch (error) {
    logger.error('Migration failed', { error });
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
    logger.error('Migration undo failed', { error });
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

