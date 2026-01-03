import { Transaction } from 'sequelize';
import { User, UserAttributes, UserCreationAttributes, UserWithoutPassword } from '../models/User';
import { IUserRepository } from './IUserRepository';

export class UserRepository implements IUserRepository {
  async findByEmail(email: string, transaction?: Transaction): Promise<UserAttributes | null> {
    if (!email || email.trim() === '') {
      return null;
    }
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({
      where: { email: normalizedEmail },
      transaction
    });
    return user ? this.toAttributes(user) : null;
  }

  async findById(id: string, transaction?: Transaction): Promise<UserAttributes | null> {
    if (!id || id.trim() === '') {
      return null;
    }
    const user = await User.findByPk(id, { transaction });
    return user ? this.toAttributes(user) : null;
  }

  async findByIdWithoutPassword(id: string, transaction?: Transaction): Promise<UserWithoutPassword | null> {
    if (!id || id.trim() === '') {
      return null;
    }
    const user = await User.findByPk(id, { transaction });
    return user ? this.toAttributesWithoutPassword(user) : null;
  }

  async create(data: Omit<UserCreationAttributes, 'createdAt' | 'updatedAt'>, transaction?: Transaction): Promise<UserAttributes> {
    const user = await User.create(data, { transaction });
    return this.toAttributes(user);
  }

  private toAttributes(user: User): UserAttributes {
    const base = {
      id: user.id,
      name: user.name,
      surname: user.surname,
      email: user.email,
      roleId: user.roleId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
    return {
      ...base,
      password: user.password
    };
  }

  private toAttributesWithoutPassword(user: User): UserWithoutPassword {
    return {
      id: user.id,
      name: user.name,
      surname: user.surname,
      email: user.email,
      roleId: user.roleId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}

