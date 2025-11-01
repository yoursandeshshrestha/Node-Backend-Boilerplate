/**
 * Main type definitions export file
 * Re-exports all types for easy importing
 */

// Common types
export * from './common';

// Health check types
export * from './health';

// Express types
export * from './express';

// User types
export * from './user';

// Re-export specific commonly used types for convenience
export type {
  ApiResponse,
  PaginationParams,
  PaginationMeta,
  NodeEnv,
  LogLevel,
  HttpStatusCode,
  ValidationError,
  ApiError,
  DatabaseResult,
  ServiceResponse,
  RequestContext,
  FileUpload,
  HealthStatus,
  JwtPayload,
  UserRole,
  SortOrder,
  ObjectId,
  Timestamps,
  SoftDelete,
} from './common';

export type {
  HealthCheckResult,
  ServiceHealth,
  BasicHealthResponse,
  DetailedHealthResponse,
  HealthCheckConfig,
  ServiceDependency,
  HealthMetrics,
} from './health';

export type {
  AuthenticatedRequest,
  PaginatedRequest,
  UserContextRequest,
  ExpressMiddleware,
  ExpressErrorMiddleware,
  RouteHandler,
  AsyncRouteHandler,
  RequestValidator,
  ResponseHandler,
  ErrorResponse,
  SuccessResponse,
  RequestLogContext,
} from './express';

export type {
  User,
  CreateUserDto,
  UpdateUserDto,
  UserListResponse,
} from './user';
