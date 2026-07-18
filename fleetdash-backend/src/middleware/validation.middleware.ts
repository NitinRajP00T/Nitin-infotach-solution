import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { sendError } from '../utils/response';

type ValidationTarget = 'body' | 'params' | 'query';

/**
 * Express middleware factory that validates a request field against a Zod schema.
 * On failure it responds with a 400 listing all validation field errors.
 *
 * @param schema  - Zod schema to validate against
 * @param target  - Which part of the request to validate (default: 'body')
 *
 * @example
 * router.post('/register', validate(registerSchema), authController.register);
 * router.get('/users/:id', validate(idParamSchema, 'params'), ...);
 */
const validate = (schema: ZodSchema, target: ValidationTarget = 'body') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[target]);

      // Replace the request field with the coerced / transformed result
      // so controllers always receive clean, typed data
      if (target === 'body') req.body = parsed;
      else if (target === 'params') req.params = parsed as typeof req.params;
      else if (target === 'query') req.query = parsed as typeof req.query;

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const errors = err.issues.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));

        sendError(
          res,
          'Validation failed',
          400,
          JSON.stringify(errors)
        );
        return;
      }
      next(err);
    }
  };
};

export default validate;
