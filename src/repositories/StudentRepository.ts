import { Transaction, Order, WhereOptions } from 'sequelize';
import { Student, StudentAttributes, StudentCreationAttributes } from '../models/Student';
import { IStudentRepository } from './IStudentRepository';

export class StudentRepository implements IStudentRepository {
  private readonly defaultOrder: Order = [['createdAt', 'DESC']];

  async findAll(userId?: string, transaction?: Transaction): Promise<StudentAttributes[]> {
    const where: WhereOptions<StudentAttributes> = {};
    if (userId) {
      where.userId = userId;
    }

    const students = await Student.findAll({
      where,
      order: this.defaultOrder,
      transaction
    });
    return students.map(s => this.toAttributes(s));
  }

  async findById(id: string, userId?: string, transaction?: Transaction): Promise<StudentAttributes | null> {
    if (!id || id.trim() === '') {
      return null;
    }
    const where: WhereOptions<StudentAttributes> = { id };
    if (userId) {
      where.userId = userId;
    }

    const student = await Student.findOne({
      where,
      transaction
    });
    return student ? this.toAttributes(student) : null;
  }

  async findByGroup(group: number | string, userId?: string, transaction?: Transaction): Promise<StudentAttributes[]> {
    const where: WhereOptions<StudentAttributes> = {
      group: String(group)
    };
    if (userId) {
      where.userId = userId;
    }

    const students = await Student.findAll({
      where,
      order: this.defaultOrder,
      transaction
    });
    return students.map(s => this.toAttributes(s));
  }

  async create(data: Omit<StudentCreationAttributes, 'createdAt' | 'updatedAt'>, transaction?: Transaction): Promise<StudentAttributes> {
    const student = await Student.create(data, { transaction });
    return this.toAttributes(student);
  }

  async bulkCreate(data: Omit<StudentCreationAttributes, 'createdAt' | 'updatedAt'>[], transaction?: Transaction): Promise<StudentAttributes[]> {
    const students = await Student.bulkCreate(data, { transaction, returning: true });
    return students.map(s => this.toAttributes(s));
  }

  async update(id: string, data: Partial<Omit<StudentCreationAttributes, 'id'>>, transaction?: Transaction): Promise<StudentAttributes | null> {
    if (!id || id.trim() === '') {
      return null;
    }
    const [affectedCount, updatedStudents] = await Student.update(data, {
      where: { id },
      transaction,
      returning: true
    });

    if (affectedCount === 0 || !updatedStudents || updatedStudents.length === 0) {
      return null;
    }

    return this.toAttributes(updatedStudents[0]);
  }

  async delete(id: string, transaction?: Transaction): Promise<boolean> {
    if (!id || id.trim() === '') {
      return false;
    }
    const deletedCount = await Student.destroy({
      where: { id },
      transaction
    });

    return deletedCount > 0;
  }

  async deleteAll(transaction?: Transaction): Promise<number> {
    return await Student.destroy({
      where: {},
      transaction
    });
  }

  async count(): Promise<number> {
    return await Student.count();
  }

  async findAllWithAttributes(attributes: (keyof StudentAttributes)[], transaction?: Transaction): Promise<Partial<StudentAttributes>[]> {
    const students = await Student.findAll({
      attributes: attributes as (keyof StudentAttributes)[],
      order: this.defaultOrder,
      transaction
    });
    return students.map(s => {
      const result: Partial<StudentAttributes> = {};
      attributes.forEach(attr => {
        if (attr in s) {
          const value = s.get(attr);
          if (value !== undefined) {
            (result as Record<string, unknown>)[attr] = value;
          }
        }
      });
      return result;
    });
  }

  private toAttributes(student: Student): StudentAttributes {
    return {
      id: student.id,
      name: student.name,
      age: student.age,
      group: student.group,
      userId: student.userId,
      createdAt: student.createdAt,
      updatedAt: student.updatedAt
    };
  }
}

