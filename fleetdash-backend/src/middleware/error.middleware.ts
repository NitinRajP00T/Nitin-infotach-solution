import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import { sendError } from '../utils/response';

// ─────────────────────────────────────────────────────────────
// Custom Application Error Class
// ─────────────────────────────────────────────────────────────

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

// ─────────────────────────────────────────────────────────────
// Global Error Handler Middleware
// ─────────────────────────────────────────────────────────────

export const errorMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  // 1. Custom operational errors (AppError instances)
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode);
    return;
  }

  // 2. Zod validation errors
  if (err instanceof ZodError) {
    const messages = err.issues
      .map((e) => `${e.path.join('.')}: ${e.message}`)
      .join(', ');
    sendError(res, `Validation failed: ${messages}`, 400, 'VALIDATION_ERROR');
    return;
  }

  // 3. Mongoose duplicate key error (E11000)
  if (err instanceof mongoose.mongo.MongoServerError && err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? 'field';
    sendError(res, `${field} already exists`, 409, 'DUPLICATE_KEY');
    return;
  }

  // 4. JWT errors — handled upstream in auth middleware, but catch any leaks
  if (err.name === 'JsonWebTokenError') {
    sendError(res, 'Invalid token', 401, 'INVALID_TOKEN');
    return;
  }

  if (err.name === 'TokenExpiredError') {
    sendError(res, 'Token has expired', 401, 'TOKEN_EXPIRED');
    return;
  }

  // 5. Mongoose CastError (invalid ObjectId format)
  if (err.name === 'CastError') {
    sendError(res, 'Invalid resource ID format', 400, 'INVALID_ID');
    return;
  }

  // 6. Generic / unhandled server errors — don't leak internals
  console.error('❌  Unhandled Error:', err);
  sendError(res, 'Internal server error', 500, 'INTERNAL_ERROR');
};
