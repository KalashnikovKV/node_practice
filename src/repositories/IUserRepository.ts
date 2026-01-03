import { Transaction } from 'sequelize';
import { UserAttributes, UserCreationAttributes, UserWithoutPassword } from '../models/User';

export interface IUserRepository {
  findByEmail(email: string, transaction?: Transaction): Promise<UserAttributes | null>;
  findById(id: string, transaction?: Transaction): Promise<UserAttributes | null>;
  findByIdWithoutPassword(id: string, transaction?: Transaction): Promise<UserWithoutPassword | null>;
  create(data: Omit<UserCreationAttributes, 'createdAt' | 'updatedAt'>, transaction?: Transaction): Promise<UserAttributes>;
}

