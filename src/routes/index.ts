import { Router } from 'express';
import studentsRouter from './students.router';
import backupRouter from './backup.router';

const router = Router();

router.use('/students', studentsRouter);
router.use('/backup', backupRouter);

export default router;

