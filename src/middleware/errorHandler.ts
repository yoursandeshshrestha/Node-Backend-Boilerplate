import { Request, Response, NextFunction } from 'express';
import { logger } from '@/utils/logger';
import { AppError } from '@/utils/AppError';
import {
  ErrorResponse,
  ExpressErrorMiddleware,
  RequestLogContext,
  AuthenticatedRequest,
} from '@/types';

export const errorHandler: ExpressErrorMiddleware = (
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode: number = 500;
  let message: string = 'Internal Server Error';

  // Handle custom AppError
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  }
  // Handle validation errors
  else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
  }
  // Handle JWT errors
  else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }
  // Handle MongoDB duplicate key error
  else if (
    error.name === 'MongoError' &&
    (error as unknown as { code: number }).code === 11000
  ) {
    statusCode = 400;
    message = 'Duplicate field value';
  }
  // Handle MongoDB cast error
  else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  }

  // Create request context for logging
  const logContext: RequestLogContext = {
    method: req.method,
    url: req.url,
    ip: req.ip || 'unknown',
    userAgent: req.get('User-Agent') || undefined,
    userId: (req as AuthenticatedRequest).user?.id,
    requestId: (req as AuthenticatedRequest).requestId,
  };

  // Log error
  logger.error(`Error occurred : ${error.message}`, {
    ...logContext,
    stack: error.stack,
  });

  // Send error response
  const errorResponse: ErrorResponse = {
    success: false,
    error: {
      message,
      statusCode,
    },
  };

  res.status(statusCode).json(errorResponse);
};
