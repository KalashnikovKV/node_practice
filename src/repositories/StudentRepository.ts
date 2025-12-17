import { Student, StudentAttributes, StudentCreationAttributes } from '../models/Student';
import { IStudentRepository } from './IStudentRepository';
import { Order } from 'sequelize';

export class StudentRepository implements IStudentRepository {
  private readonly defaultOrder: Order = [['createdAt', 'DESC']];

  async findAll(): Promise<StudentAttributes[]> {
    const students = await Student.findAll({
      order: this.defaultOrder
    });
    return students.map(s => this.toAttributes(s));
  }

  async findById(id: string): Promise<StudentAttributes | null> {
    const student = await Student.findByPk(id);
    return student ? this.toAttributes(student) : null;
  }

  async findByGroup(group: number | string): Promise<StudentAttributes[]> {
    const students = await Student.findAll({
      where: {
        group: String(group)
      },
      order: this.defaultOrder
    });
    return students.map(s => this.toAttributes(s));
  }

  async create(data: Omit<StudentCreationAttributes, 'id' | 'createdAt' | 'updatedAt'>): Promise<StudentAttributes> {
    const student = await Student.create(data);
    return this.toAttributes(student);
  }

  async update(id: string, data: Partial<Omit<StudentCreationAttributes, 'id'>>): Promise<StudentAttributes | null> {
    const student = await Student.findByPk(id);
    if (!student) {
      return null;
    }

    await student.update(data);
    return this.toAttributes(student);
  }

  async delete(id: string): Promise<boolean> {
    const student = await Student.findByPk(id);
    if (!student) {
      return false;
    }

    await student.destroy();
    return true;
  }

  async count(): Promise<number> {
    return await Student.count();
  }

  async findAllWithAttributes(attributes: string[]): Promise<Partial<StudentAttributes>[]> {
    const students = await Student.findAll({
      attributes: attributes as any,
      order: this.defaultOrder
    });
    return students.map(s => {
      const result: any = {};
      attributes.forEach(attr => {
        result[attr] = (s as any)[attr];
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
      createdAt: student.createdAt,
      updatedAt: student.updatedAt
    };
  }
}

