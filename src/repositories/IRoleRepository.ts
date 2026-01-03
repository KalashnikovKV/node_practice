import { Transaction } from 'sequelize';
import { RoleAttributes } from '../models/Role';

export interface IRoleRepository {
  findByName(name: string, transaction?: Transaction): Promise<RoleAttributes | null>;
  findById(id: string, transaction?: Transaction): Promise<RoleAttributes | null>;
}

