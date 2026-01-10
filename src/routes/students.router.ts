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

/**
 * @swagger
 * /api/students:
 *   get:
 *     tags: [Students]
 *     summary: Get all students
 *     description: Returns list of all students. Students see only their own students, teachers and admins see all.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of students
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Student'
 */
router.get('/', studentsController.getAll);

/**
 * @swagger
 * /api/students/average-age:
 *   get:
 *     tags: [Students]
 *     summary: Get average age of students
 *     description: Calculates average age of all students in the system
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Average age
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 averageAge:
 *                   type: number
 *                   description: Average age of students
 */
router.get('/average-age', studentsController.getAverageAge);

/**
 * @swagger
 * /api/students/group/{group}:
 *   get:
 *     tags: [Students]
 *     summary: Get students by group
 *     description: Returns list of students from specified group
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group
 *         required: true
 *         schema:
 *           type: string
 *         description: Group number
 *     responses:
 *       200:
 *         description: List of students in group
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Student'
 */
router.get('/group/:group', studentsController.getByGroup);

/**
 * @swagger
 * /api/students/{id}:
 *   get:
 *     tags: [Students]
 *     summary: Get student by ID
 *     description: Returns student information by identifier
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Student identifier
 *     responses:
 *       200:
 *         description: Student information
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Student'
 *       404:
 *         description: Student not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', validateParams(idSchema), studentsController.getById);

/**
 * @swagger
 * /api/students:
 *   post:
 *     tags: [Students]
 *     summary: Create new student
 *     description: Creates a new student. Requires teacher role or higher.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, age, group, userId]
 *             properties:
 *               name:
 *                 type: string
 *               age:
 *                 type: integer
 *               group:
 *                 type: string
 *               userId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Student successfully created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Student'
 *       400:
 *         description: Validation error
 *       403:
 *         description: Insufficient permissions
 */
router.post('/', requireMinRole(UserRole.TEACHER), validate(createStudentSchema), studentsController.create);

/**
 * @swagger
 * /api/students:
 *   put:
 *     tags: [Students]
 *     summary: Replace all students
 *     description: Deletes all existing students and creates new ones. Requires teacher role or higher.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *               required: [name, age, group, userId]
 *               properties:
 *                 name:
 *                   type: string
 *                 age:
 *                   type: integer
 *                 group:
 *                   type: string
 *                 userId:
 *                   type: string
 *                   format: uuid
 *     responses:
 *       200:
 *         description: List of created students
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Student'
 *       403:
 *         description: Insufficient permissions
 */
router.put('/', requireMinRole(UserRole.TEACHER), validate(replaceStudentsSchema), studentsController.replaceAll);

/**
 * @swagger
 * /api/students/{id}:
 *   patch:
 *     tags: [Students]
 *     summary: Update student
 *     description: Updates student information. Requires teacher role or higher.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Student identifier
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               age:
 *                 type: integer
 *               group:
 *                 type: string
 *               userId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200:
 *         description: Updated student information
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Student'
 *       404:
 *         description: Student not found
 *       403:
 *         description: Insufficient permissions
 */
router.patch('/:id', requireMinRole(UserRole.TEACHER), validateParams(idSchema), validate(updateStudentSchema), studentsController.update);

/**
 * @swagger
 * /api/students/{id}:
 *   delete:
 *     tags: [Students]
 *     summary: Delete student
 *     description: Deletes student by identifier. Requires teacher role or higher.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Student identifier
 *     responses:
 *       204:
 *         description: Student successfully deleted
 *       404:
 *         description: Student not found
 *       403:
 *         description: Insufficient permissions
 */
router.delete('/:id', requireMinRole(UserRole.TEACHER), validateParams(idSchema), studentsController.delete);

export default router;

