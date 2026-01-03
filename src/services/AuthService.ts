import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { IUserRepository } from '../repositories/IUserRepository';
import { IRoleRepository } from '../repositories/IRoleRepository';
import { appConfig } from '../config/app.config';
import { UnauthorizedError, BadRequestError, InternalServerError } from '../errors/AppError';
import { logger } from '../utils/logger';
import { UserRole } from '../types/UserRole';
import { withTransaction } from '../utils/transaction';

export interface RegisterData {
  name: string;
  surname: string;
  email: string;
  password: string;
  roleName?: UserRole;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    name: string;
    surname: string;
    email: string;
    roleId: string;
  };
}

export interface JwtPayload {
  id: string;
  email: string;
  roleId: string;
  roleName: string;
  name: string;
  surname: string;
}

export class AuthService {
  private userRepository: IUserRepository;
  private roleRepository: IRoleRepository;

  constructor(userRepository: IUserRepository, roleRepository: IRoleRepository) {
    this.userRepository = userRepository;
    this.roleRepository = roleRepository;
  }

  private normalizeEmail(email: string): string {
    return email.toLowerCase().trim();
  }

  private normalizeName(name: string): string {
    const trimmed = name.trim();
    if (trimmed === '') {
      throw new BadRequestError('Name cannot be empty');
    }
    return trimmed;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const normalizedEmail = this.normalizeEmail(data.email);
    const normalizedName = this.normalizeName(data.name);
    const normalizedSurname = this.normalizeName(data.surname);
    const roleName = data.roleName || UserRole.STUDENT;

    const hashedPassword = await bcrypt.hash(data.password, appConfig.bcrypt.rounds);

    return await withTransaction(async (transaction) => {
      const role = await this.roleRepository.findByName(roleName, transaction);
      if (!role) {
        throw new BadRequestError(`Role '${roleName}' does not exist`);
      }

      const existingUser = await this.userRepository.findByEmail(normalizedEmail, transaction);
      if (existingUser) {
        logger.warn('Registration attempt with existing email', { email: normalizedEmail });
        throw new BadRequestError('User with this email already exists');
      }

      const userId = randomUUID();

      const user = await this.userRepository.create({
        id: userId,
        name: normalizedName,
        surname: normalizedSurname,
        email: normalizedEmail,
        password: hashedPassword,
        roleId: role.id
      }, transaction);

      logger.info('User registered successfully', { userId: user.id, email: normalizedEmail, role: roleName });

      return this.createAuthResponse(user, role);
    });
  }

  async login(data: LoginData): Promise<AuthResponse> {
    const normalizedEmail = this.normalizeEmail(data.email);
    const user = await this.userRepository.findByEmail(normalizedEmail);
    if (!user) {
      logger.warn('Login attempt with non-existent email', { email: normalizedEmail });
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      logger.warn('Login attempt with invalid password', { email: normalizedEmail, userId: user.id });
      throw new UnauthorizedError('Invalid email or password');
    }

    const role = await this.roleRepository.findById(user.roleId);
    if (!role) {
      logger.error('Data integrity error: User role not found after successful login', {
        userId: user.id,
        roleId: user.roleId,
        email: normalizedEmail
      });
      throw new InternalServerError('User role not found');
    }

    logger.info('User logged in successfully', { userId: user.id, email: normalizedEmail });

    return this.createAuthResponse(user, role);
  }

  private createAuthResponse(user: { id: string; name: string; surname: string; email: string; roleId: string }, role: { id: string; name: string }): AuthResponse {
    const token = this.generateToken({
      id: user.id,
      email: user.email,
      roleId: user.roleId,
      roleName: role.name.toLowerCase(),
      name: user.name,
      surname: user.surname
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        surname: user.surname,
        email: user.email,
        roleId: user.roleId
      }
    };
  }

  private ensureJwtSecret(): string {
    if (!appConfig.jwt.secret) {
      throw new InternalServerError('JWT secret is not configured');
    }
    return appConfig.jwt.secret;
  }

  private validateUuid(id: string, fieldName: string): void {
    if (typeof id !== 'string' || !id.trim()) {
      throw new UnauthorizedError(`Invalid token: ${fieldName} must be a non-empty string`);
    }
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      throw new UnauthorizedError(`Invalid token: ${fieldName} must be a valid UUID`);
    }
  }

  private validateEmail(email: string): void {
    if (typeof email !== 'string' || !email.trim()) {
      throw new UnauthorizedError('Invalid token: email must be a non-empty string');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new UnauthorizedError('Invalid token: email must be a valid email address');
    }
  }

  private validateStringField(value: unknown, fieldName: string): string {
    if (typeof value !== 'string' || !value.trim()) {
      throw new UnauthorizedError(`Invalid token: ${fieldName} must be a non-empty string`);
    }
    return value;
  }

  private validateRoleName(roleName: string): void {
    const normalizedRoleName = roleName.toLowerCase();
    if (!Object.values(UserRole).includes(normalizedRoleName as UserRole)) {
      throw new UnauthorizedError(`Invalid token: roleName must be one of: ${Object.values(UserRole).join(', ')}`);
    }
  }

  verifyToken(token: string): JwtPayload {
    const secret = this.ensureJwtSecret();
    try {
      const decoded = jwt.verify(token, secret) as JwtPayload;
      
      if (!decoded.id || !decoded.email || !decoded.roleId || !decoded.roleName || !decoded.name || !decoded.surname) {
        throw new UnauthorizedError('Invalid token: missing required fields');
      }

      this.validateUuid(decoded.id, 'id');
      this.validateUuid(decoded.roleId, 'roleId');
      this.validateEmail(decoded.email);
      const roleName = this.validateStringField(decoded.roleName, 'roleName');
      this.validateRoleName(roleName);
      this.validateStringField(decoded.name, 'name');
      this.validateStringField(decoded.surname, 'surname');
      
      return decoded;
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      throw new UnauthorizedError('Invalid or expired token');
    }
  }

  private generateToken(payload: JwtPayload): string {
    const secret = this.ensureJwtSecret();
    return jwt.sign(payload, secret, {
      expiresIn: appConfig.jwt.expiresIn
    } as jwt.SignOptions);
  }
}

