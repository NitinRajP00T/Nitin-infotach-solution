import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Wraps an async Express route handler to automatically catch errors
 * and forward them to the next() error middleware — eliminates the need
 * for try/catch blocks in every controller.
 *
 * @example
 * router.get('/profile', asyncHandler(async (req, res) => {
 *   const user = await UserService.getProfile(req.user.userId);
 *   res.json(user);
 * }));
 */
const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void | Response>
): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default asyncHandler;
