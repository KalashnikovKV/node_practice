import { Router } from 'express';
import { backupController } from '../controllers/backup.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireMinRole } from '../middleware/role.middleware';
import { UserRole } from '../types/UserRole';

const router = Router();

router.use(authenticate);
router.use(requireMinRole(UserRole.TEACHER));

router.post('/create', backupController.create);

router.post('/start', backupController.start);

router.post('/stop', backupController.stop);

router.get('/status', backupController.getStatus);

router.get('/list', backupController.getList);

router.get('/content/:fileName', backupController.getContent);

router.delete('/:fileName', backupController.delete);

export default router;

