import { container, SERVICE_IDS } from './Container';
import { StudentRepository } from '../repositories/StudentRepository';
import { IStudentRepository } from '../repositories/IStudentRepository';
import { StudentService } from '../services/StudentService';
import { BackupService } from '../services/BackupService';
import { logger } from '../utils/logger';

export function setupContainer(): void {
  container.registerInstance(SERVICE_IDS.Logger, logger);

  container.register<IStudentRepository>(SERVICE_IDS.StudentRepository, () => {
    return new StudentRepository();
  });

  container.register(SERVICE_IDS.StudentService, () => {
    const repository = container.get<IStudentRepository>(SERVICE_IDS.StudentRepository);
    return new StudentService(repository);
  });

  container.register(SERVICE_IDS.BackupService, () => {
    const studentService = container.get<StudentService>(SERVICE_IDS.StudentService);
    return new BackupService(studentService, 'backups', 30000);
  });
}

export function getService<T>(serviceId: symbol): T {
  return container.get<T>(serviceId);
}

export { SERVICE_IDS } from './Container';

