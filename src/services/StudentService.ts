import { Transaction } from 'sequelize';
import { IStudentRepository } from '../repositories/IStudentRepository';
import { StudentAttributes } from '../models/Student';
import { IUserRepository } from '../repositories/IUserRepository';
import { NotFoundError } from '../errors/AppError';
import { randomUUID } from 'crypto';
import { withTransaction } from '../utils/transaction';

export class StudentService {
  private repository: IStudentRepository;
  private userRepository: IUserRepository;

  constructor(repository: IStudentRepository, userRepository: IUserRepository) {
    this.repository = repository;
    this.userRepository = userRepository;
  }

  async getAllStudents(userId?: string): Promise<StudentAttributes[]> {
    if (userId !== undefined) {
      this.validateUuid(userId, 'User');
    }
    return await this.repository.findAll(userId);
  }

  async getStudentById(id: string, userId?: string): Promise<StudentAttributes | null> {
    this.validateUuid(id, 'Student');
    if (userId !== undefined) {
      this.validateUuid(userId, 'User');
    }
    return await this.repository.findById(id, userId);
  }

  async getStudentsByGroup(group: number | string, userId?: string): Promise<StudentAttributes[]> {
    if (userId !== undefined) {
      this.validateUuid(userId, 'User');
    }
    return await this.repository.findByGroup(group, userId);
  }

  private validateUuid(id: string, resourceName: string): void {
    if (!id || id.trim() === '') {
      throw new NotFoundError(resourceName, id || '');
    }
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      throw new NotFoundError(resourceName, id);
    }
  }

  private async validateUserExists(userId: string, transaction?: Transaction): Promise<void> {
    this.validateUuid(userId, 'User');
    const user = await this.userRepository.findByIdWithoutPassword(userId, transaction);
    if (!user) {
      throw new NotFoundError('User', userId);
    }
  }

  async createStudent(data: Omit<StudentAttributes, 'id' | 'createdAt' | 'updatedAt'>): Promise<StudentAttributes> {
    return await withTransaction(async (transaction) => {
      await this.validateUserExists(data.userId, transaction);

      const newId = randomUUID();
      return await this.repository.create({
        ...data,
        id: newId
      }, transaction);
    });
  }

  async updateStudent(id: string, data: Partial<Omit<StudentAttributes, 'id' | 'createdAt' | 'updatedAt'>>): Promise<StudentAttributes | null> {
    this.validateUuid(id, 'Student');
    return await withTransaction(async (transaction) => {
      if (data.userId) {
        await this.validateUserExists(data.userId, transaction);
      }
      return await this.repository.update(id, data, transaction);
    });
  }

  async deleteStudent(id: string): Promise<boolean> {
    this.validateUuid(id, 'Student');
    return await withTransaction(async (transaction) => {
      return await this.repository.delete(id, transaction);
    });
  }

  async calculateAverageAge(): Promise<number> {
    const students = await this.repository.findAllWithAttributes(['age']);

    if (students.length === 0) {
      return 0;
    }

    const sum = students.reduce((acc, student) => {
      const age = 'age' in student && typeof student.age === 'number' ? student.age : 0;
      return acc + age;
    }, 0);
    
    return sum / students.length;
  }

  async replaceAllStudents(students: Omit<StudentAttributes, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<StudentAttributes[]> {
    if (students.length === 0) {
      return [];
    }

    return await withTransaction(async (transaction) => {
      const userIds = [...new Set(students.map(s => s.userId))];
      for (const userId of userIds) {
        await this.validateUserExists(userId, transaction);
      }

      await this.repository.deleteAll(transaction);

      const studentsToCreate = students.map(studentData => ({
        ...studentData,
        id: randomUUID()
      }));

      return await this.repository.bulkCreate(studentsToCreate, transaction);
    });
  }
}
