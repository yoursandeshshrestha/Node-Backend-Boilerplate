/**
 * Common utility types used throughout the application
 */

// Generic API response wrapper
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  errors?: Array<{
    field: string;
    message: string;
    value?: unknown;
  }>;
}

// Pagination parameters
export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Pagination metadata
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Environment types
export type NodeEnv = 'development' | 'production' | 'test';
export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

// HTTP status codes
export type HttpStatusCode =
  | 200
  | 201
  | 204
  | 400
  | 401
  | 403
  | 404
  | 409
  | 422
  | 500
  | 502
  | 503
  | 504;

// Common error types
export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}

export interface ApiError {
  message: string;
  statusCode: number;
  stack?: string;
  errors?: ValidationError[];
}

// Database operation results
export interface DatabaseResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  affectedRows?: number;
}

// Service response wrapper
export interface ServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Request context
export interface RequestContext {
  userId?: string;
  userEmail?: string;
  requestId?: string;
  ip?: string;
  userAgent?: string;
}

// File upload types
export interface FileUpload {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
}

// Health check status
export type HealthStatus = 'OK' | 'ERROR' | 'WARNING';

// JWT payload
export interface JwtPayload {
  userId: string;
  email: string;
  role?: UserRole;
  iat?: number;
  exp?: number;
}

// User roles
export type UserRole = 'user' | 'admin' | 'moderator';

// Sort order
export type SortOrder = 'asc' | 'desc';

// Common ID type
export type ObjectId = string;

// Timestamp interface
export interface Timestamps {
  createdAt: Date;
  updatedAt: Date;
}

// Soft delete interface
export interface SoftDelete {
  deletedAt?: Date;
  isDeleted: boolean;
}
