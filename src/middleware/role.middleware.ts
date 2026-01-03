import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../errors/AppError';
import { ROLE_HIERARCHY, UserRole } from '../types/UserRole';

interface RoleCheckResult {
  userRoleName: string;
  userRoleLevel: number;
}

async function checkUserRole(req: Request): Promise<RoleCheckResult> {
  if (!req.user) {
    throw new ForbiddenError('User not authenticated');
  }

  if (!req.user.roleName) {
    throw new ForbiddenError('User role not found in token');
  }

  const userRoleName = req.user.roleName.toLowerCase();
  const userRoleLevel = ROLE_HIERARCHY[userRoleName as UserRole];

  if (userRoleLevel === undefined) {
    throw new ForbiddenError(`Invalid role: ${userRoleName}`);
  }

  return { userRoleName, userRoleLevel };
}

export const requireMinRole = (minRole: string | UserRole) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userRoleLevel } = await checkUserRole(req);
      const minRoleString = (typeof minRole === 'string' ? minRole : minRole).toLowerCase();
      const minRoleLevel = ROLE_HIERARCHY[minRoleString as UserRole];

      if (minRoleLevel === undefined) {
        throw new ForbiddenError(`Invalid minimum role: ${minRole}`);
      }

      if (userRoleLevel < minRoleLevel) {
        throw new ForbiddenError(`Access denied. Minimum required role: ${minRole}`);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

