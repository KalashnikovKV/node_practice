import { Router } from 'express';
import studentsRouter from './students.router';
import backupRouter from './backup.router';
import authRouter from './auth.router';
import healthRouter from './health.router';

const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/students', studentsRouter);
router.use('/backup', backupRouter);

export default router;

