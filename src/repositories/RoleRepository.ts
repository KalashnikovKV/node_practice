import { Transaction } from 'sequelize';
import { Role, RoleAttributes } from '../models/Role';
import { IRoleRepository } from './IRoleRepository';

export class RoleRepository implements IRoleRepository {
  async findByName(name: string, transaction?: Transaction): Promise<RoleAttributes | null> {
    if (!name || name.trim() === '') {
      return null;
    }
    const normalizedName = name.toLowerCase().trim();
    const role = await Role.findOne({
      where: { name: normalizedName },
      transaction
    });
    return role ? this.toAttributes(role) : null;
  }

  async findById(id: string, transaction?: Transaction): Promise<RoleAttributes | null> {
    if (!id || id.trim() === '') {
      return null;
    }
    const role = await Role.findByPk(id, { transaction });
    return role ? this.toAttributes(role) : null;
  }

  private toAttributes(role: Role): RoleAttributes {
    return {
      id: role.id,
      name: role.name,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt
    };
  }
}

