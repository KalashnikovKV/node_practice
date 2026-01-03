import { Router } from 'express';
import { validate } from '../middleware/validation.middleware';
import { registerSchema, loginSchema } from '../utils/validator';
import { authController } from '../controllers/auth.controller';
import { authRateLimiter } from '../middleware/rateLimit.middleware';

const router = Router();

router.post('/register', authRateLimiter, validate(registerSchema), authController.register);

router.post('/login', authRateLimiter, validate(loginSchema), authController.login);

export default router;

