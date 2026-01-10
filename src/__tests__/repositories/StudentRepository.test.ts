import { StudentRepository } from '../../repositories/StudentRepository';
import { Student } from '../../models/Student';

jest.mock('../../models/Student');

describe('StudentRepository', () => {
  let studentRepository: StudentRepository;
  let mockStudentModel: jest.Mocked<typeof Student>;

  const mockStudentData = {
    id: 'student-id-123',
    name: 'Alice',
    age: 20,
    group: 'CS-101',
    userId: 'user-id-123',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  beforeEach(() => {
    studentRepository = new StudentRepository();
    mockStudentModel = Student as jest.Mocked<typeof Student>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return list of all students', async () => {
      const mockStudentInstance = {
        ...mockStudentData,
        get: jest.fn((key: string) => mockStudentData[key as keyof typeof mockStudentData])
      } as any;

      mockStudentModel.findAll = jest.fn().mockResolvedValue([mockStudentInstance]);

      const result = await studentRepository.findAll();

      expect(mockStudentModel.findAll).toHaveBeenCalled();
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Alice');
    });

    it('should filter students by userId', async () => {
      const mockStudentInstance = {
        ...mockStudentData,
        get: jest.fn((key: string) => mockStudentData[key as keyof typeof mockStudentData])
      } as any;

      mockStudentModel.findAll = jest.fn().mockResolvedValue([mockStudentInstance]);

      await studentRepository.findAll('user-id-123');

      expect(mockStudentModel.findAll).toHaveBeenCalledWith({
        where: { userId: 'user-id-123' },
        order: expect.anything(),
        transaction: undefined
      });
    });
  });

  describe('findById', () => {
    it('should find student by ID', async () => {
      const mockStudentInstance = {
        ...mockStudentData,
        get: jest.fn((key: string) => mockStudentData[key as keyof typeof mockStudentData])
      } as any;

      mockStudentModel.findOne = jest.fn().mockResolvedValue(mockStudentInstance);

      const result = await studentRepository.findById('student-id-123');

      expect(mockStudentModel.findOne).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result?.id).toBe('student-id-123');
    });

    it('should return null if student is not found', async () => {
      mockStudentModel.findOne = jest.fn().mockResolvedValue(null);

      const result = await studentRepository.findById('non-existent-id');

      expect(result).toBeNull();
    });

    it('should return null for empty ID', async () => {
      const result = await studentRepository.findById('');

      expect(result).toBeNull();
      expect(mockStudentModel.findOne).not.toHaveBeenCalled();
    });
  });

  describe('findByGroup', () => {
    it('should find students by group', async () => {
      const mockStudentInstance = {
        ...mockStudentData,
        get: jest.fn((key: string) => mockStudentData[key as keyof typeof mockStudentData])
      } as any;

      mockStudentModel.findAll = jest.fn().mockResolvedValue([mockStudentInstance]);

      const result = await studentRepository.findByGroup('CS-101');

      expect(mockStudentModel.findAll).toHaveBeenCalledWith({
        where: { group: 'CS-101' },
        order: expect.anything(),
        transaction: undefined
      });
      expect(result).toHaveLength(1);
    });
  });

  describe('create', () => {
    const createData = {
      id: 'new-student-id',
      name: 'Bob',
      age: 21,
      group: 'CS-102',
      userId: 'user-id-123'
    };

    it('should create a new student', async () => {
      const mockStudentInstance = {
        ...createData,
        createdAt: new Date(),
        updatedAt: new Date(),
        get: jest.fn((key: string) => {
          const data = { ...createData, createdAt: new Date(), updatedAt: new Date() };
          return data[key as keyof typeof data];
        })
      } as any;

      mockStudentModel.create = jest.fn().mockResolvedValue(mockStudentInstance);

      const result = await studentRepository.create(createData);

      expect(mockStudentModel.create).toHaveBeenCalledWith(createData, { transaction: undefined });
      expect(result).toBeDefined();
      expect(result.name).toBe('Bob');
    });
  });

  describe('update', () => {
    const updateData = {
      name: 'Updated Name',
      age: 22
    };

    it('should update a student', async () => {
      const updatedStudent = {
        ...mockStudentData,
        ...updateData,
        get: jest.fn((key: string) => {
          const data = { ...mockStudentData, ...updateData };
          return data[key as keyof typeof data];
        })
      } as any;

      mockStudentModel.update = jest.fn().mockResolvedValue([1, [updatedStudent]]);

      const result = await studentRepository.update('student-id-123', updateData);

      expect(mockStudentModel.update).toHaveBeenCalledWith(
        updateData,
        expect.objectContaining({
          where: { id: 'student-id-123' },
          transaction: undefined,
          returning: true
        })
      );
      expect(result).toBeDefined();
      expect(result?.name).toBe('Updated Name');
    });

    it('should return null if student is not found', async () => {
      mockStudentModel.update = jest.fn().mockResolvedValue([0, []]);

      const result = await studentRepository.update('non-existent-id', updateData);

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete a student', async () => {
      mockStudentModel.destroy = jest.fn().mockResolvedValue(1);

      const result = await studentRepository.delete('student-id-123');

      expect(mockStudentModel.destroy).toHaveBeenCalledWith({
        where: { id: 'student-id-123' },
        transaction: undefined
      });
      expect(result).toBe(true);
    });

    it('should return false if student is not found', async () => {
      mockStudentModel.destroy = jest.fn().mockResolvedValue(0);

      const result = await studentRepository.delete('non-existent-id');

      expect(result).toBe(false);
    });
  });

  describe('findAllWithAttributes', () => {
    it('should return students with specified attributes', async () => {
      const mockStudentInstance = {
        ...mockStudentData,
        get: jest.fn((key: string) => mockStudentData[key as keyof typeof mockStudentData])
      } as any;

      mockStudentModel.findAll = jest.fn().mockResolvedValue([mockStudentInstance]);

      const result = await studentRepository.findAllWithAttributes(['age']);

      expect(mockStudentModel.findAll).toHaveBeenCalledWith({
        attributes: ['age'],
        order: expect.anything(),
        transaction: undefined
      });
      expect(result).toBeDefined();
    });
  });
});

