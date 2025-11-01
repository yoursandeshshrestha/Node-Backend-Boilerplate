import { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';

export const requestIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const existing = req.headers['x-request-id'];
  const id = (typeof existing === 'string' && existing) || crypto.randomUUID();

  // Attach to request and response locals for downstream usage
  (req as unknown as { [key: string]: unknown })['requestId'] = id;
  (res.locals as unknown as { [key: string]: unknown })['requestId'] = id;
  res.setHeader('x-request-id', id);
  next();
};
