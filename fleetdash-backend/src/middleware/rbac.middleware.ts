import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';
import { UserRole } from '../database/models/User.model';

/**
 * Role-Based Access Control (RBAC) middleware factory.
 * Must be used AFTER the `authenticate` middleware so that req.user is populated.
 *
 * @param roles - One or more roles that are permitted to access the route
 *
 * @example
 * // Only Super Admin and Fleet Manager can access this route
 * router.get('/fleet/stats', authenticate, authorize('Super Admin', 'Fleet Manager'), handler);
 */
export const authorize = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Not authenticated', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Required roles: ${roles.join(', ')}`,
          403
        )
      );
    }

    next();
  };
};
