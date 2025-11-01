import { Request, Response, NextFunction } from 'express';
import { ObjectId, UserRole } from './common';

/**
 * Express.js related type definitions and extensions
 */

// Authenticated request interface
export interface AuthenticatedRequest extends Request {
  user?: {
    id: ObjectId;
    email: string;
    role: UserRole;
  };
  requestId?: string;
}

// Request with pagination
export interface PaginatedRequest extends Request {
  pagination?: {
    page: number;
    limit: number;
    skip: number;
  };
}

// Request with user context
export interface UserContextRequest extends AuthenticatedRequest {
  userContext?: {
    userId: ObjectId;
    userEmail: string;
    userRole: UserRole;
  };
}

// Express middleware type
export type ExpressMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => void | Promise<void>;

// Express error middleware type
export type ExpressErrorMiddleware = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => void | Promise<void>;

// Route handler type
export type RouteHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => void | Promise<void>;

// Async route handler type
export type AsyncRouteHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

// Request validation type
export type RequestValidator = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

// Response handler type
export type ResponseHandler<T = unknown> = (
  res: Response,
  statusCode: number,
  message: string,
  data?: T,
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  }
) => void;

// Error response type
export interface ErrorResponse {
  success: false;
  error: {
    message: string;
    statusCode: number;
    stack?: string;
    errors?: Array<{
      field: string;
      message: string;
      value?: unknown;
    }>;
  };
}

// Success response type
export interface SuccessResponse<T = unknown> {
  success: true;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// Request logging context
export interface RequestLogContext {
  method: string;
  url: string;
  ip: string;
  userAgent?: string | undefined;
  userId?: ObjectId | undefined;
  requestId?: string | undefined;
  responseTime?: number;
  statusCode?: number;
}
