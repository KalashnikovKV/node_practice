import { IStudentRepository } from '../repositories/IStudentRepository';
import { StudentAttributes } from '../models/Student';

export class StudentService {
  private repository: IStudentRepository;

  constructor(repository: IStudentRepository) {
    this.repository = repository;
  }

  async getAllStudents(): Promise<StudentAttributes[]> {
    return await this.repository.findAll();
  }

  async getStudentById(id: string): Promise<StudentAttributes | null> {
    return await this.repository.findById(id);
  }

  async getStudentsByGroup(group: number | string): Promise<StudentAttributes[]> {
    return await this.repository.findByGroup(group);
  }

  async createStudent(data: Omit<StudentAttributes, 'id' | 'createdAt' | 'updatedAt'>): Promise<StudentAttributes> {
    const newId = await this.generateNextId();
    return await this.repository.create({
      ...data,
      id: newId
    } as any);
  }

  private async generateNextId(): Promise<string> {
    const allStudents = await this.repository.findAll();
    
    if (allStudents.length === 0) {
      return '1';
    }

    try {
      const ids = allStudents
        .map(s => parseInt(s.id, 10))
        .filter(id => !isNaN(id));
      
      if (ids.length > 0) {
        const maxId = Math.max(...ids);
        return String(maxId + 1);
      }
    } catch {
    }

    const count = await this.repository.count();
    return String(count + 1);
  }

  async updateStudent(id: string, data: Partial<Omit<StudentAttributes, 'id' | 'createdAt' | 'updatedAt'>>): Promise<StudentAttributes | null> {
    return await this.repository.update(id, data);
  }

  async deleteStudent(id: string): Promise<boolean> {
    return await this.repository.delete(id);
  }

  async calculateAverageAge(): Promise<number> {
    const students = await this.repository.findAllWithAttributes(['age']);

    if (students.length === 0) {
      return 0;
    }

    const sum = students.reduce((acc, student) => {
      const age = (student as any).age;
      return acc + (typeof age === 'number' ? age : 0);
    }, 0);
    
    return sum / students.length;
  }

  async replaceAllStudents(students: Omit<StudentAttributes, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<StudentAttributes[]> {
    const allStudents = await this.repository.findAll();
    for (const student of allStudents) {
      await this.repository.delete(student.id);
    }

    const createdStudents: StudentAttributes[] = [];
    for (const studentData of students) {
      const student = await this.createStudent(studentData);
      createdStudents.push(student);
    }

    return createdStudents;
  }
}
