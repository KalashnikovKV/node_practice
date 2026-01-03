import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { NotFoundError } from '../errors/AppError';
import { getService, SERVICE_IDS } from '../container/setup';
import { StudentService } from '../services/StudentService';
import { getUserIdForAccess } from '../utils/authorization';

export const studentsController = {
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserIdForAccess(req);
    const studentService = getService<StudentService>(SERVICE_IDS.StudentService);
    const students = await studentService.getAllStudents(userId);
    res.json(students);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = getUserIdForAccess(req);
    const studentService = getService<StudentService>(SERVICE_IDS.StudentService);
    const student = await studentService.getStudentById(id, userId);

    if (!student) {
      throw new NotFoundError('Student', id);
    }

    res.json(student);
  }),

  getByGroup: asyncHandler(async (req: Request, res: Response) => {
    const { group } = req.params;
    const userId = getUserIdForAccess(req);
    const studentService = getService<StudentService>(SERVICE_IDS.StudentService);
    const students = await studentService.getStudentsByGroup(group, userId);
    res.json(students);
  }),

  getAverageAge: asyncHandler(async (_req: Request, res: Response) => {
    const studentService = getService<StudentService>(SERVICE_IDS.StudentService);
    const averageAge = await studentService.calculateAverageAge();
    res.json({ averageAge });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const studentService = getService<StudentService>(SERVICE_IDS.StudentService);
    const student = await studentService.createStudent(req.body);
    res.status(201).json(student);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const studentService = getService<StudentService>(SERVICE_IDS.StudentService);
    const student = await studentService.updateStudent(id, req.body);

    if (!student) {
      throw new NotFoundError('Student', id);
    }

    res.json(student);
  }),

  delete: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const studentService = getService<StudentService>(SERVICE_IDS.StudentService);
    const deleted = await studentService.deleteStudent(id);

    if (!deleted) {
      throw new NotFoundError('Student', id);
    }

    res.status(204).send();
  }),

  replaceAll: asyncHandler(async (req: Request, res: Response) => {
    const studentService = getService<StudentService>(SERVICE_IDS.StudentService);
    const students = await studentService.replaceAllStudents(req.body);
    res.json(students);
  })
};

