import { UserRepository } from '../../repositories/UserRepository';
import { User } from '../../models/User';

jest.mock('../../models/User');

describe('UserRepository', () => {
  let userRepository: UserRepository;
  let mockUserModel: jest.Mocked<typeof User>;

  const mockUserData = {
    id: 'user-id-123',
    name: 'John',
    surname: 'Doe',
    email: 'john.doe@example.com',
    password: 'hashedPassword123',
    roleId: 'role-id-123',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  beforeEach(() => {
    userRepository = new UserRepository();
    mockUserModel = User as jest.Mocked<typeof User>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      const mockUserInstance = {
        ...mockUserData,
        get: jest.fn((key: string) => mockUserData[key as keyof typeof mockUserData])
      } as any;

      mockUserModel.findOne = jest.fn().mockResolvedValue(mockUserInstance);

      const result = await userRepository.findByEmail('john.doe@example.com');

      expect(mockUserModel.findOne).toHaveBeenCalledWith({
        where: { email: 'john.doe@example.com' },
        transaction: undefined
      });
      expect(result).toBeDefined();
      expect(result?.email).toBe('john.doe@example.com');
    });

    it('should normalize email to lowercase', async () => {
      const mockUserInstance = {
        ...mockUserData,
        get: jest.fn((key: string) => mockUserData[key as keyof typeof mockUserData])
      } as any;

      mockUserModel.findOne = jest.fn().mockResolvedValue(mockUserInstance);

      await userRepository.findByEmail('JOHN.DOE@EXAMPLE.COM');

      expect(mockUserModel.findOne).toHaveBeenCalledWith({
        where: { email: 'john.doe@example.com' },
        transaction: undefined
      });
    });

    it('should return null if user is not found', async () => {
      mockUserModel.findOne = jest.fn().mockResolvedValue(null);

      const result = await userRepository.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });

    it('should return null for empty email', async () => {
      const result = await userRepository.findByEmail('');

      expect(result).toBeNull();
      expect(mockUserModel.findOne).not.toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should find user by ID', async () => {
      const mockUserInstance = {
        ...mockUserData,
        get: jest.fn((key: string) => mockUserData[key as keyof typeof mockUserData])
      } as any;

      mockUserModel.findByPk = jest.fn().mockResolvedValue(mockUserInstance);

      const result = await userRepository.findById('user-id-123');

      expect(mockUserModel.findByPk).toHaveBeenCalledWith('user-id-123', { transaction: undefined });
      expect(result).toBeDefined();
      expect(result?.id).toBe('user-id-123');
    });

    it('should return null if user is not found', async () => {
      mockUserModel.findByPk = jest.fn().mockResolvedValue(null);

      const result = await userRepository.findById('non-existent-id');

      expect(result).toBeNull();
    });
  });

  describe('findByIdWithoutPassword', () => {
    it('should return user without password', async () => {
      const mockUserInstance = {
        ...mockUserData,
        get: jest.fn((key: string) => mockUserData[key as keyof typeof mockUserData])
      } as any;

      mockUserModel.findByPk = jest.fn().mockResolvedValue(mockUserInstance);

      const result = await userRepository.findByIdWithoutPassword('user-id-123');

      expect(result).toBeDefined();
      expect(result?.id).toBe('user-id-123');
      expect('password' in (result || {})).toBe(false);
    });
  });

  describe('create', () => {
    const createData = {
      id: 'new-user-id',
      name: 'Jane',
      surname: 'Smith',
      email: 'jane.smith@example.com',
      password: 'hashedPassword',
      roleId: 'role-id-123'
    };

    it('should create a new user', async () => {
      const mockUserInstance = {
        ...createData,
        createdAt: new Date(),
        updatedAt: new Date(),
        get: jest.fn((key: string) => {
          const data = { ...createData, createdAt: new Date(), updatedAt: new Date() };
          return data[key as keyof typeof data];
        })
      } as any;

      mockUserModel.create = jest.fn().mockResolvedValue(mockUserInstance);

      const result = await userRepository.create(createData);

      expect(mockUserModel.create).toHaveBeenCalledWith(createData, { transaction: undefined });
      expect(result).toBeDefined();
      expect(result.email).toBe('jane.smith@example.com');
    });
  });
});

