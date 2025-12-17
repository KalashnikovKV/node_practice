import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { NotFoundError } from '../errors/AppError';
import { getService, SERVICE_IDS } from '../container/setup';
import { StudentService } from '../services/StudentService';

function getStudentService(): StudentService {
  return getService<StudentService>(SERVICE_IDS.StudentService);
}

export const studentsController = {
  getAll: asyncHandler(async (_req: Request, res: Response) => {
    const students = await getStudentService().getAllStudents();
    res.json(students);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const student = await getStudentService().getStudentById(id);

    if (!student) {
      throw new NotFoundError('Student', id);
    }

    res.json(student);
  }),

  getByGroup: asyncHandler(async (req: Request, res: Response) => {
    const { group } = req.params;
    const students = await getStudentService().getStudentsByGroup(group);
    res.json(students);
  }),

  getAverageAge: asyncHandler(async (_req: Request, res: Response) => {
    const averageAge = await getStudentService().calculateAverageAge();
    res.json({ averageAge });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const student = await getStudentService().createStudent(req.body);
    res.status(201).json(student);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const student = await getStudentService().updateStudent(id, req.body);

    if (!student) {
      throw new NotFoundError('Student', id);
    }

    res.json(student);
  }),

  delete: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const deleted = await getStudentService().deleteStudent(id);

    if (!deleted) {
      throw new NotFoundError('Student', id);
    }

    res.status(204).send();
  }),

  replaceAll: asyncHandler(async (req: Request, res: Response) => {
    const students = await getStudentService().replaceAllStudents(req.body);
    res.json(students);
  })
};

