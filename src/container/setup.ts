import { container, SERVICE_IDS } from './Container';
import { StudentRepository } from '../repositories/StudentRepository';
import { IStudentRepository } from '../repositories/IStudentRepository';
import { StudentService } from '../services/StudentService';
import { BackupService } from '../services/BackupService';
import { UserRepository } from '../repositories/UserRepository';
import { IUserRepository } from '../repositories/IUserRepository';
import { RoleRepository } from '../repositories/RoleRepository';
import { IRoleRepository } from '../repositories/IRoleRepository';
import { AuthService } from '../services/AuthService';
import { logger } from '../utils/logger';

export function setupContainer(): void {
  container.registerInstance(SERVICE_IDS.Logger, logger);

  container.register<IStudentRepository>(SERVICE_IDS.StudentRepository, () => {
    return new StudentRepository();
  });

  container.register(SERVICE_IDS.StudentService, () => {
    const repository = container.get<IStudentRepository>(SERVICE_IDS.StudentRepository);
    const userRepository = container.get<IUserRepository>(SERVICE_IDS.UserRepository);
    return new StudentService(repository, userRepository);
  });

  container.register(SERVICE_IDS.BackupService, () => {
    const studentService = container.get<StudentService>(SERVICE_IDS.StudentService);
    return new BackupService(studentService, 'backups', 30000);
  });

  container.register<IUserRepository>(SERVICE_IDS.UserRepository, () => {
    return new UserRepository();
  });

  container.register<IRoleRepository>(SERVICE_IDS.RoleRepository, () => {
    return new RoleRepository();
  });

  container.register(SERVICE_IDS.AuthService, () => {
    const userRepository = container.get<IUserRepository>(SERVICE_IDS.UserRepository);
    const roleRepository = container.get<IRoleRepository>(SERVICE_IDS.RoleRepository);
    return new AuthService(userRepository, roleRepository);
  });
}

export function getService<T>(serviceId: symbol): T {
  return container.get<T>(serviceId);
}

export { SERVICE_IDS } from './Container';

