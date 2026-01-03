import { Request } from 'express';
import { UserRole } from '../types/UserRole';

export function getUserIdForAccess(req: Request): string | undefined {
  if (!req.user?.roleName) {
    return undefined;
  }
  const normalizedRoleName = req.user.roleName.toLowerCase();
  return normalizedRoleName === UserRole.STUDENT ? req.user.id : undefined;
}

