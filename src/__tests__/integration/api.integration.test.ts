import request from 'supertest';
import app from '../../app';
import { sequelize } from '../../database/database.client';
import { Student } from '../../models/Student';
import { UserRole } from '../../types/UserRole';
import { getService, SERVICE_IDS } from '../../container/setup';
import { AuthService } from '../../services/AuthService';

describe('API Integration Tests', () => {
  let authToken: string;
  let teacherToken: string;
  let adminToken: string;
  let studentUserId: string;
  let studentEmail: string;
  let teacherEmail: string;
  let adminEmail: string;
  let testUserIds: string[] = [];
  let testStudentIds: string[] = [];

  beforeAll(async () => {
    await sequelize.sync({ alter: false });

    const authService = getService<AuthService>(SERVICE_IDS.AuthService);

    const timestamp = Date.now();
    studentEmail = `student-${timestamp}@test.com`;
    teacherEmail = `teacher-${timestamp}@test.com`;
    adminEmail = `admin-${timestamp}@test.com`;
    
    try {
      const studentResult = await authService.register({
        name: 'Test',
        surname: 'Student',
        email: studentEmail,
        password: 'password123',
        roleName: UserRole.STUDENT
      });
      authToken = studentResult.token;
      studentUserId = studentResult.user.id;
      testUserIds.push(studentResult.user.id);
    } catch (error) {
      const loginResult = await authService.login({
        email: studentEmail,
        password: 'password123'
      });
      authToken = loginResult.token;
      studentUserId = loginResult.user.id;
      testUserIds.push(loginResult.user.id);
    }

    try {
      const teacherResult = await authService.register({
        name: 'Test',
        surname: 'Teacher',
        email: teacherEmail,
        password: 'password123',
        roleName: UserRole.TEACHER
      });
      teacherToken = teacherResult.token;
      testUserIds.push(teacherResult.user.id);
    } catch (error) {
      const loginResult = await authService.login({
        email: teacherEmail,
        password: 'password123'
      });
      teacherToken = loginResult.token;
      testUserIds.push(loginResult.user.id);
    }

    try {
      const adminResult = await authService.register({
        name: 'Test',
        surname: 'Admin',
        email: adminEmail,
        password: 'password123',
        roleName: UserRole.ADMIN
      });
      adminToken = adminResult.token;
      testUserIds.push(adminResult.user.id);
    } catch (error) {
      const loginResult = await authService.login({
        email: adminEmail,
        password: 'password123'
      });
      adminToken = loginResult.token;
      testUserIds.push(loginResult.user.id);
    }
  });

  afterAll(async () => {
    try {
      if (testStudentIds.length > 0) {
        await Student.destroy({ where: { id: testStudentIds } });
      }
    } catch (error) {
    }
  });

  describe('Health Endpoint', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe('healthy');
      expect(response.body).toHaveProperty('database');
      expect(response.body.database).toBe('connected');
    });
  });

  describe('Auth Endpoints', () => {
    describe('POST /api/auth/register', () => {
      it('should register a new user', async () => {
        const uniqueEmail = `newuser-${Date.now()}@test.com`;
        const response = await request(app)
          .post('/api/auth/register')
          .send({
            name: 'New',
            surname: 'User',
            email: uniqueEmail,
            password: 'Password123!',
            roleName: UserRole.STUDENT
          })
          .expect(201);

        expect(response.body).toHaveProperty('token');
        expect(response.body).toHaveProperty('user');
        expect(response.body.user.email).toBe(uniqueEmail);
        
        testUserIds.push(response.body.user.id);
      });

      it('should return 400 for invalid data', async () => {
        await request(app)
          .post('/api/auth/register')
          .send({
            name: '',
            email: 'invalid-email',
            password: '123'
          })
          .expect(400);
      });

      it('should return 400 for duplicate email', async () => {
        const timestamp = Date.now();
        const duplicateEmail = `duplicate-${timestamp}@test.com`;
        
        await request(app)
          .post('/api/auth/register')
          .send({
            name: 'First',
            surname: 'User',
            email: duplicateEmail,
            password: 'Password123!',
            roleName: UserRole.STUDENT
          })
          .expect(201);
        
        await request(app)
          .post('/api/auth/register')
          .send({
            name: 'Duplicate',
            surname: 'User',
            email: duplicateEmail,
            password: 'Password123!',
            roleName: UserRole.STUDENT
          })
          .expect(400);
      });
    });

    describe('POST /api/auth/login', () => {
      it('should login with valid credentials', async () => {
        const response = await request(app)
          .post('/api/auth/login')
          .send({
            email: studentEmail,
            password: 'password123'
          })
          .expect(200);

        expect(response.body).toHaveProperty('token');
        expect(response.body).toHaveProperty('user');
        expect(response.body.user.email).toBe(studentEmail);
      });

      it('should return 401 for invalid credentials', async () => {
        await request(app)
          .post('/api/auth/login')
          .send({
            email: studentEmail,
            password: 'wrongpassword'
          })
          .expect(401);
      });

      it('should return 401 for non-existent user', async () => {
        await request(app)
          .post('/api/auth/login')
          .send({
            email: 'nonexistent@test.com',
            password: 'password123'
          })
          .expect(401);
      });
    });
  });

  describe('Students Endpoints', () => {
    let createdStudentId: string;

    describe('GET /api/students', () => {
      it('should return empty array for student with no students', async () => {
        const response = await request(app)
          .get('/api/students')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(Array.isArray(response.body)).toBe(true);
      });

      it('should return students for teacher', async () => {
        const createResponse = await request(app)
          .post('/api/students')
          .set('Authorization', `Bearer ${teacherToken}`)
          .send({
            name: 'Test Student',
            age: 20,
            group: 'Group A',
            userId: studentUserId
          })
          .expect(201);

        createdStudentId = createResponse.body.id;
        testStudentIds.push(createdStudentId);

        const response = await request(app)
          .get('/api/students')
          .set('Authorization', `Bearer ${teacherToken}`)
          .expect(200);

        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThan(0);
      });
    });

    describe('POST /api/students', () => {
      it('should create a student with teacher role', async () => {
        const response = await request(app)
          .post('/api/students')
          .set('Authorization', `Bearer ${teacherToken}`)
          .send({
            name: 'New Student',
            age: 21,
            group: 'Group B',
            userId: studentUserId
          })
          .expect(201);

        expect(response.body).toHaveProperty('id');
        expect(response.body.name).toBe('New Student');
        expect(response.body.age).toBe(21);
        expect(response.body.group).toBe('Group B');
        
        testStudentIds.push(response.body.id);
      });

      it('should return 403 for student role', async () => {
        await request(app)
          .post('/api/students')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            name: 'New Student',
            age: 21,
            group: 'Group B',
            userId: studentUserId
          })
          .expect(403);
      });

      it('should return 401 without token', async () => {
        await request(app)
          .post('/api/students')
          .send({
            name: 'New Student',
            age: 21,
            group: 'Group B',
            userId: studentUserId
          })
          .expect(401);
      });
    });

    describe('GET /api/students/:id', () => {
      it('should get student by id', async () => {
        if (!createdStudentId) {
          const createResponse = await request(app)
            .post('/api/students')
            .set('Authorization', `Bearer ${teacherToken}`)
            .send({
              name: 'Test Student',
              age: 20,
              group: 'Group A',
              userId: studentUserId
            })
            .expect(201);
          createdStudentId = createResponse.body.id;
          testStudentIds.push(createdStudentId);
        }

        const response = await request(app)
          .get(`/api/students/${createdStudentId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toHaveProperty('id');
        expect(response.body.id).toBe(createdStudentId);
      });

      it('should return 404 for non-existent student', async () => {
        await request(app)
          .get('/api/students/00000000-0000-0000-0000-000000000000')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(404);
      });
    });

    describe('PATCH /api/students/:id', () => {
      it('should update student with teacher role', async () => {
        if (!createdStudentId) {
          const createResponse = await request(app)
            .post('/api/students')
            .set('Authorization', `Bearer ${teacherToken}`)
            .send({
              name: 'Test Student',
              age: 20,
              group: 'Group A',
              userId: studentUserId
            })
            .expect(201);
          createdStudentId = createResponse.body.id;
          testStudentIds.push(createdStudentId);
        }

        const response = await request(app)
          .patch(`/api/students/${createdStudentId}`)
          .set('Authorization', `Bearer ${teacherToken}`)
          .send({
            name: 'Updated Student',
            age: 22
          })
          .expect(200);

        expect(response.body.name).toBe('Updated Student');
        expect(response.body.age).toBe(22);
      });

      it('should return 403 for student role', async () => {
        if (!createdStudentId) return;
        await request(app)
          .patch(`/api/students/${createdStudentId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            name: 'Updated Student'
          })
          .expect(403);
      });
    });

    describe('DELETE /api/students/:id', () => {
      it('should delete student with teacher role', async () => {
        const createResponse = await request(app)
          .post('/api/students')
          .set('Authorization', `Bearer ${teacherToken}`)
          .send({
            name: 'To Delete',
            age: 20,
            group: 'Group C',
            userId: studentUserId
          })
          .expect(201);

        const studentIdToDelete = createResponse.body.id;
        testStudentIds.push(studentIdToDelete);

        await request(app)
          .delete(`/api/students/${studentIdToDelete}`)
          .set('Authorization', `Bearer ${teacherToken}`)
          .expect(204);
      });

      it('should return 403 for student role', async () => {
        if (!createdStudentId) return;
        await request(app)
          .delete(`/api/students/${createdStudentId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(403);
      });
    });

    describe('GET /api/students/average-age', () => {
      it('should return average age', async () => {
        const response = await request(app)
          .get('/api/students/average-age')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toHaveProperty('averageAge');
        expect(typeof response.body.averageAge).toBe('number');
      });
    });
  });

  describe('Monitoring Endpoint', () => {
    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/status')
        .expect(401);
    });

    it('should return 403 for student role', async () => {
      await request(app)
        .get('/status')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);
    });

    it('should allow access for teacher role', async () => {
      await request(app)
        .get('/status')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);
    });

    it('should allow access for admin role', async () => {
      await request(app)
        .get('/status')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });
  });

  describe('Backup Endpoints', () => {
    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/backup/status')
        .expect(401);
    });

    it('should return 403 for student role', async () => {
      await request(app)
        .get('/api/backup/status')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);
    });

    it('should allow access for teacher role', async () => {
      const response = await request(app)
        .get('/api/backup/status')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('status');
    });

    it('should create backup with teacher role', async () => {
      await request(app)
        .post('/api/backup/create')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);
    });
  });
});

