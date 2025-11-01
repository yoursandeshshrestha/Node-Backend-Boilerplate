import rateLimit from 'express-rate-limit';
import type { Request, Response, NextFunction } from 'express';
import config from './environment';
import { errorResponse } from '@/middleware/responseHandler';

export const rateLimitConfig = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX_REQUESTS,
  handler: (_req: Request, res: Response, _next: NextFunction) => {
    errorResponse(
      res,
      429,
      'Too many requests from this IP, please try again later.'
    );
  },
  standardHeaders: true,
  legacyHeaders: false,
});
