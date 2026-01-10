import { AuthService, RegisterData, LoginData } from '../../services/AuthService';
import { IUserRepository } from '../../repositories/IUserRepository';
import { IRoleRepository } from '../../repositories/IRoleRepository';
import { BadRequestError, UnauthorizedError, InternalServerError } from '../../errors/AppError';
import { UserRole } from '../../types/UserRole';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Transaction } from 'sequelize';

jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('../../utils/transaction', () => ({
  withTransaction: jest.fn((callback: (t: Transaction) => Promise<any>) => {
    const mockTransaction = {} as Transaction;
    return callback(mockTransaction);
  })
}));

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: jest.Mocked<IUserRepository>;
  let mockRoleRepository: jest.Mocked<IRoleRepository>;

  const mockUser = {
    id: 'user-id-123',
    name: 'John',
    surname: 'Doe',
    email: 'john.doe@example.com',
    password: 'hashedPassword123',
    roleId: 'role-id-123',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockRole = {
    id: 'role-id-123',
    name: 'student',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  beforeEach(() => {
    mockUserRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      findByIdWithoutPassword: jest.fn(),
      create: jest.fn()
    } as any;

    mockRoleRepository = {
      findByName: jest.fn(),
      findById: jest.fn()
    } as any;

    authService = new AuthService(mockUserRepository, mockRoleRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerData: RegisterData = {
      name: 'John',
      surname: 'Doe',
      email: 'john.doe@example.com',
      password: 'password123',
      roleName: UserRole.STUDENT
    };

    it('should successfully register a new user', async () => {
      mockRoleRepository.findByName.mockResolvedValue(mockRole);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
      mockUserRepository.create.mockResolvedValue(mockUser);
      (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');

      const result = await authService.register(registerData);

      expect(mockRoleRepository.findByName).toHaveBeenCalledWith(UserRole.STUDENT, expect.anything());
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('john.doe@example.com', expect.anything());
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', expect.any(Number));
      expect(mockUserRepository.create).toHaveBeenCalled();
      expect(result.token).toBe('mock-jwt-token');
      expect(result.user.email).toBe('john.doe@example.com');
    });

    it('should throw an error if role does not exist', async () => {
      mockRoleRepository.findByName.mockResolvedValue(null);

      await expect(authService.register(registerData)).rejects.toThrow(BadRequestError);
      expect(mockUserRepository.findByEmail).not.toHaveBeenCalled();
    });

    it('should throw an error if user already exists', async () => {
      mockRoleRepository.findByName.mockResolvedValue(mockRole);
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(authService.register(registerData)).rejects.toThrow(BadRequestError);
      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });

    it('should use STUDENT role by default if role is not specified', async () => {
      const dataWithoutRole = { ...registerData };
      delete dataWithoutRole.roleName;

      mockRoleRepository.findByName.mockResolvedValue(mockRole);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
      mockUserRepository.create.mockResolvedValue(mockUser);
      (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');

      await authService.register(dataWithoutRole);

      expect(mockRoleRepository.findByName).toHaveBeenCalledWith(UserRole.STUDENT, expect.anything());
    });
  });

  describe('login', () => {
    const loginData: LoginData = {
      email: 'john.doe@example.com',
      password: 'password123'
    };

    it('should successfully login with correct credentials', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockRoleRepository.findById.mockResolvedValue(mockRole);
      (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');

      const result = await authService.login(loginData);

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('john.doe@example.com');
      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedPassword123');
      expect(result.token).toBe('mock-jwt-token');
      expect(result.user.email).toBe('john.doe@example.com');
    });

    it('should throw an error if user does not exist', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(authService.login(loginData)).rejects.toThrow(UnauthorizedError);
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('should throw an error if password is incorrect', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.login(loginData)).rejects.toThrow(UnauthorizedError);
      expect(mockRoleRepository.findById).not.toHaveBeenCalled();
    });

    it('should throw an error if user role is not found', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockRoleRepository.findById.mockResolvedValue(null);

      await expect(authService.login(loginData)).rejects.toThrow(InternalServerError);
    });
  });

  describe('verifyToken', () => {
    const validPayload = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      email: 'john.doe@example.com',
      roleId: '123e4567-e89b-12d3-a456-426614174001',
      roleName: 'student',
      name: 'John',
      surname: 'Doe'
    };

    it('should successfully verify a valid token', () => {
      (jwt.verify as jest.Mock).mockReturnValue(validPayload);

      const result = authService.verifyToken('valid-token');

      expect(jwt.verify).toHaveBeenCalledWith('valid-token', expect.any(String));
      expect(result).toEqual(validPayload);
    });

    it('should throw an error for invalid token', () => {
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      expect(() => authService.verifyToken('invalid-token')).toThrow(UnauthorizedError);
    });

    it('should throw an error if token does not contain required fields', () => {
      (jwt.verify as jest.Mock).mockReturnValue({ id: '123' });

      expect(() => authService.verifyToken('incomplete-token')).toThrow(UnauthorizedError);
    });
  });
});

