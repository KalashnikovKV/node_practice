import { StudentService } from '../../services/StudentService';
import { IStudentRepository } from '../../repositories/IStudentRepository';
import { IUserRepository } from '../../repositories/IUserRepository';
import { NotFoundError } from '../../errors/AppError';
import { Transaction } from 'sequelize';

jest.mock('../../utils/transaction', () => ({
  withTransaction: jest.fn((callback: (t: Transaction) => Promise<any>) => {
    const mockTransaction = {} as Transaction;
    return callback(mockTransaction);
  })
}));

describe('StudentService', () => {
  let studentService: StudentService;
  let mockStudentRepository: jest.Mocked<IStudentRepository>;
  let mockUserRepository: jest.Mocked<IUserRepository>;

  const mockStudent = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Alice',
    age: 20,
    group: 'CS-101',
    userId: '123e4567-e89b-12d3-a456-426614174001',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockUser = {
    id: '123e4567-e89b-12d3-a456-426614174001',
    name: 'John',
    surname: 'Doe',
    email: 'john@example.com',
    roleId: '123e4567-e89b-12d3-a456-426614174002',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  beforeEach(() => {
    mockStudentRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findByGroup: jest.fn(),
      create: jest.fn(),
      bulkCreate: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteAll: jest.fn(),
      count: jest.fn(),
      findAllWithAttributes: jest.fn()
    } as any;

    mockUserRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      findByIdWithoutPassword: jest.fn(),
      create: jest.fn()
    } as any;

    studentService = new StudentService(mockStudentRepository, mockUserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllStudents', () => {
    it('should return list of all students', async () => {
      mockStudentRepository.findAll.mockResolvedValue([mockStudent]);

      const result = await studentService.getAllStudents();

      expect(mockStudentRepository.findAll).toHaveBeenCalledWith(undefined);
      expect(result).toEqual([mockStudent]);
    });

    it('should return list of students for specific user', async () => {
      mockStudentRepository.findAll.mockResolvedValue([mockStudent]);

      const result = await studentService.getAllStudents(mockUser.id);

      expect(mockStudentRepository.findAll).toHaveBeenCalledWith(mockUser.id);
      expect(result).toEqual([mockStudent]);
    });

    it('should throw an error for invalid user UUID', async () => {
      await expect(studentService.getAllStudents('invalid-uuid')).rejects.toThrow(NotFoundError);
    });
  });

  describe('getStudentById', () => {
    it('should return student by ID', async () => {
      mockStudentRepository.findById.mockResolvedValue(mockStudent);

      const result = await studentService.getStudentById(mockStudent.id);

      expect(mockStudentRepository.findById).toHaveBeenCalledWith(mockStudent.id, undefined);
      expect(result).toEqual(mockStudent);
    });

    it('should return null if student is not found', async () => {
      mockStudentRepository.findById.mockResolvedValue(null);

      const result = await studentService.getStudentById('123e4567-e89b-12d3-a456-426614174999');

      expect(result).toBeNull();
    });

    it('should throw an error for invalid UUID', async () => {
      await expect(studentService.getStudentById('invalid-uuid')).rejects.toThrow(NotFoundError);
    });
  });

  describe('getStudentsByGroup', () => {
    it('should return list of students by group', async () => {
      mockStudentRepository.findByGroup.mockResolvedValue([mockStudent]);

      const result = await studentService.getStudentsByGroup('CS-101');

      expect(mockStudentRepository.findByGroup).toHaveBeenCalledWith('CS-101', undefined);
      expect(result).toEqual([mockStudent]);
    });
  });

  describe('createStudent', () => {
    const createData = {
      name: 'Bob',
      age: 21,
      group: 'CS-102',
      userId: mockUser.id
    };

    it('should successfully create a student', async () => {
      mockUserRepository.findByIdWithoutPassword.mockResolvedValue(mockUser);
      mockStudentRepository.create.mockResolvedValue({ ...mockStudent, ...createData });

      const result = await studentService.createStudent(createData);

      expect(mockUserRepository.findByIdWithoutPassword).toHaveBeenCalled();
      expect(mockStudentRepository.create).toHaveBeenCalled();
      expect(result.name).toBe('Bob');
    });

    it('should throw an error if user does not exist', async () => {
      mockUserRepository.findByIdWithoutPassword.mockResolvedValue(null);

      await expect(studentService.createStudent(createData)).rejects.toThrow(NotFoundError);
      expect(mockStudentRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('updateStudent', () => {
    const updateData = {
      name: 'Updated Name',
      age: 22
    };

    it('should successfully update a student', async () => {
      mockStudentRepository.update.mockResolvedValue({ ...mockStudent, ...updateData });

      const result = await studentService.updateStudent(mockStudent.id, updateData);

      expect(mockStudentRepository.update).toHaveBeenCalledWith(mockStudent.id, updateData, expect.anything());
      expect(result).toBeDefined();
    });

    it('should throw an error for invalid UUID', async () => {
      await expect(studentService.updateStudent('invalid-uuid', updateData)).rejects.toThrow(NotFoundError);
    });
  });

  describe('deleteStudent', () => {
    it('should successfully delete a student', async () => {
      mockStudentRepository.delete.mockResolvedValue(true);

      const result = await studentService.deleteStudent(mockStudent.id);

      expect(mockStudentRepository.delete).toHaveBeenCalledWith(mockStudent.id, expect.anything());
      expect(result).toBe(true);
    });

    it('should throw an error for invalid UUID', async () => {
      await expect(studentService.deleteStudent('invalid-uuid')).rejects.toThrow(NotFoundError);
    });
  });

  describe('calculateAverageAge', () => {
    it('should calculate average age of students', async () => {
      mockStudentRepository.findAllWithAttributes.mockResolvedValue([
        { age: 20 },
        { age: 22 },
        { age: 21 }
      ]);

      const result = await studentService.calculateAverageAge();

      expect(result).toBe(21);
    });

    it('should return 0 if there are no students', async () => {
      mockStudentRepository.findAllWithAttributes.mockResolvedValue([]);

      const result = await studentService.calculateAverageAge();

      expect(result).toBe(0);
    });
  });

  describe('replaceAllStudents', () => {
    const studentsData = [
      {
        name: 'Student 1',
        age: 20,
        group: 'CS-101',
        userId: mockUser.id
      },
      {
        name: 'Student 2',
        age: 21,
        group: 'CS-101',
        userId: mockUser.id
      }
    ];

    it('should successfully replace all students', async () => {
      mockUserRepository.findByIdWithoutPassword.mockResolvedValue(mockUser);
      mockStudentRepository.deleteAll.mockResolvedValue(0);
      mockStudentRepository.bulkCreate.mockResolvedValue([
        { ...mockStudent, ...studentsData[0] },
        { ...mockStudent, ...studentsData[1] }
      ]);

      const result = await studentService.replaceAllStudents(studentsData);

      expect(mockStudentRepository.deleteAll).toHaveBeenCalled();
      expect(mockStudentRepository.bulkCreate).toHaveBeenCalled();
      expect(result.length).toBe(2);
    });

    it('should return empty array if empty array is passed', async () => {
      const result = await studentService.replaceAllStudents([]);

      expect(result).toEqual([]);
      expect(mockStudentRepository.deleteAll).not.toHaveBeenCalled();
    });
  });
});

