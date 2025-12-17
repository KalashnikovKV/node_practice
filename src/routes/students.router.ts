import { Router } from 'express';
import { validate, validateParams } from '../middleware/validation.middleware';
import { 
  createStudentSchema, 
  updateStudentSchema, 
  replaceStudentsSchema, 
  idSchema 
} from '../utils/validator';
import { studentsController } from '../controllers/students.controller';

const router = Router();

router.get('/', studentsController.getAll);

router.get('/average-age', studentsController.getAverageAge);

router.get('/group/:group', studentsController.getByGroup);

router.get('/:id', validateParams(idSchema), studentsController.getById);

router.post('/', validate(createStudentSchema), studentsController.create);

router.put('/', validate(replaceStudentsSchema), studentsController.replaceAll);

router.patch('/:id', validateParams(idSchema), validate(updateStudentSchema), studentsController.update);

router.delete('/:id', validateParams(idSchema), studentsController.delete);

export default router;

