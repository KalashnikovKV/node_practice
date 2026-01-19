import { sequelize } from './database.client';
import { Role } from '../models/Role';
import { logger } from '../utils/logger';
import { logError } from '../utils/errorLogger';
import { randomUUID } from 'crypto';
import { UserRole } from '../types/UserRole';

async function seed(): Promise<void> {
  try {
    logger.info('Starting database seed...');
    
    await sequelize.authenticate();
    logger.info('Database connection established');

    await import('../models/Role');

    const roles = [
      { id: randomUUID(), name: UserRole.STUDENT },
      { id: randomUUID(), name: UserRole.TEACHER },
      { id: randomUUID(), name: UserRole.ADMIN }
    ];

    for (const roleData of roles) {
      const [role, created] = await Role.findOrCreate({
        where: { name: roleData.name },
        defaults: { id: roleData.id, name: roleData.name }
      });

      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!created && !uuidRegex.test(role.id)) {
        await role.update({ id: roleData.id });
        logger.info(`Updated role ID for: ${role.name}`);
      }

      if (created) {
        logger.info(`Created role: ${role.name}`);
      } else {
        logger.info(`Role already exists: ${role.name}`);
      }
    }

    logger.info('Seed completed successfully');
  } catch (error) {
    logError('Seed failed', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

seed();

