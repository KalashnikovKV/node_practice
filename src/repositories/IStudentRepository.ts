import { Transaction } from 'sequelize';
import { StudentAttributes, StudentCreationAttributes } from '../models/Student';

export interface IStudentRepository {
  findAll(userId?: string, transaction?: Transaction): Promise<StudentAttributes[]>;

  findById(id: string, userId?: string, transaction?: Transaction): Promise<StudentAttributes | null>;

  findByGroup(group: number | string, userId?: string, transaction?: Transaction): Promise<StudentAttributes[]>;

  create(data: Omit<StudentCreationAttributes, 'createdAt' | 'updatedAt'>, transaction?: Transaction): Promise<StudentAttributes>;

  bulkCreate(data: Omit<StudentCreationAttributes, 'createdAt' | 'updatedAt'>[], transaction?: Transaction): Promise<StudentAttributes[]>;

  update(id: string, data: Partial<Omit<StudentCreationAttributes, 'id'>>, transaction?: Transaction): Promise<StudentAttributes | null>;

  delete(id: string, transaction?: Transaction): Promise<boolean>;

  deleteAll(transaction?: Transaction): Promise<number>;

  count(): Promise<number>;

  findAllWithAttributes(attributes: (keyof StudentAttributes)[], transaction?: Transaction): Promise<Partial<StudentAttributes>[]>;
}

