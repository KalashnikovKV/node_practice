import { Router } from 'express';
import { validate, validateParams } from '../middleware/validation.middleware';
import { 
  createStudentSchema, 
  updateStudentSchema, 
  replaceStudentsSchema, 
  idSchema 
} from '../utils/validator';
import { studentsController } from '../controllers/students.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireMinRole } from '../middleware/role.middleware';
import { UserRole } from '../types/UserRole';

const router = Router();

router.use(authenticate);

router.get('/', studentsController.getAll);

router.get('/average-age', studentsController.getAverageAge);

router.get('/group/:group', studentsController.getByGroup);

router.get('/:id', validateParams(idSchema), studentsController.getById);

router.post('/', requireMinRole(UserRole.TEACHER), validate(createStudentSchema), studentsController.create);

router.put('/', requireMinRole(UserRole.TEACHER), validate(replaceStudentsSchema), studentsController.replaceAll);

router.patch('/:id', requireMinRole(UserRole.TEACHER), validateParams(idSchema), validate(updateStudentSchema), studentsController.update);

router.delete('/:id', requireMinRole(UserRole.TEACHER), validateParams(idSchema), studentsController.delete);

export default router;

