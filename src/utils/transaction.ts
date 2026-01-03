import { Transaction } from 'sequelize';
import { sequelize } from '../database/database.client';
import { logger } from './logger';

export async function withTransaction<T>(
  callback: (transaction: Transaction) => Promise<T>
): Promise<T> {
  const transaction = await sequelize.transaction();
  try {
    const result = await callback(transaction);
    await transaction.commit();
    return result;
  } catch (error) {
    logger.error('Transaction failed, rolling back', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : 'Unknown'
    });
    await transaction.rollback();
    throw error;
  }
}

