import { StudentAttributes, StudentCreationAttributes } from '../models/Student';

export interface IStudentRepository {
  findAll(): Promise<StudentAttributes[]>;

  findById(id: string): Promise<StudentAttributes | null>;

  findByGroup(group: number | string): Promise<StudentAttributes[]>;

  create(data: Omit<StudentCreationAttributes, 'id' | 'createdAt' | 'updatedAt'>): Promise<StudentAttributes>;

  update(id: string, data: Partial<Omit<StudentCreationAttributes, 'id'>>): Promise<StudentAttributes | null>;

  delete(id: string): Promise<boolean>;

  count(): Promise<number>;

  findAllWithAttributes(attributes: string[]): Promise<Partial<StudentAttributes>[]>;
}

