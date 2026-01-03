import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { getService, SERVICE_IDS } from '../container/setup';
import { AuthService } from '../services/AuthService';

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const authService = getService<AuthService>(SERVICE_IDS.AuthService);
    const result = await authService.register(req.body);
    res.status(201).json(result);
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const authService = getService<AuthService>(SERVICE_IDS.AuthService);
    const result = await authService.login(req.body);
    res.json(result);
  })
};

