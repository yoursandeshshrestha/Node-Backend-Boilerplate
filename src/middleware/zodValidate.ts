import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';
import { errorResponse } from '@/middleware/responseHandler';
import { logger } from '@/utils/logger';

type Schemas = {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
  headers?: ZodSchema;
};

export const zodValidate = (schemas: Schemas) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        const parsed = schemas.body.safeParse(req.body);
        if (!parsed.success) {
          errorResponse(
            res,
            400,
            'Invalid request body',
            parsed.error.issues.map(issue => ({
              field: issue.path.join('.'),
              message: issue.message,
            }))
          );
          return;
        }
        req.body = parsed.data as unknown;
      }

      if (schemas.query) {
        const parsed = schemas.query.safeParse(req.query);
        if (!parsed.success) {
          errorResponse(
            res,
            400,
            'Invalid query parameters',
            parsed.error.issues.map(issue => ({
              field: issue.path.join('.'),
              message: issue.message,
            }))
          );
          return;
        }
        req.query = parsed.data as unknown as Request['query'];
      }

      if (schemas.params) {
        const parsed = schemas.params.safeParse(req.params);
        if (!parsed.success) {
          errorResponse(
            res,
            400,
            'Invalid route parameters',
            parsed.error.issues.map(issue => ({
              field: issue.path.join('.'),
              message: issue.message,
            }))
          );
          return;
        }
        req.params = parsed.data as unknown as Request['params'];
      }

      if (schemas.headers) {
        const parsed = schemas.headers.safeParse(req.headers);
        if (!parsed.success) {
          errorResponse(
            res,
            400,
            'Invalid headers',
            parsed.error.issues.map(issue => ({
              field: issue.path.join('.'),
              message: issue.message,
            }))
          );
          return;
        }
        // Do not reassign req.headers; just ensure validity
      }

      next();
    } catch (err) {
      logger.error('zodValidate middleware error:', err);
      next(err);
    }
  };
};

export const zStringParam = () => z.object({ id: z.string().min(1) });
