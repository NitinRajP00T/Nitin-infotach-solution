import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { AppError } from './error.middleware';
import { UserRole } from '../database/models/User.model';

// ─────────────────────────────────────────────────────────────
// Extend Express Request to carry authenticated user info
// ─────────────────────────────────────────────────────────────

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: UserRole;
        email: string;
      };
    }
  }
}

// ─────────────────────────────────────────────────────────────
// Authentication Middleware
// ─────────────────────────────────────────────────────────────

/**
 * Verifies the Bearer JWT access token from the Authorization header.
 * On success, attaches decoded user info to req.user.
 * Throws 401 if token is missing, malformed, or expired.
 */
export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Access token is required', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyAccessToken(token);

    req.user = {
      userId: decoded.userId,
      role: decoded.role as UserRole,
      email: decoded.email,
    };

    next();
  } catch (err: unknown) {
    if (err instanceof Error) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError('Access token has expired', 401));
      }
      if (err.name === 'JsonWebTokenError') {
        return next(new AppError('Invalid access token', 401));
      }
    }
    next(new AppError('Authentication failed', 401));
  }
};
