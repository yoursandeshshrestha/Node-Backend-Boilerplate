import { Response } from 'express';
import { ApiResponse, ValidationError, ErrorResponse } from '@/types';

export const responseHandler = <T>(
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
): void => {
  const response: ApiResponse<T> = {
    success: statusCode >= 200 && statusCode < 300,
    message,
    ...(data !== undefined && { data }),
    ...(meta && { meta }),
  };

  res.status(statusCode).json(response);
};

export const successResponse = <T>(
  res: Response,
  message: string,
  data?: T,
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  }
): void => {
  responseHandler(res, 200, message, data, meta);
};

export const createdResponse = <T>(
  res: Response,
  message: string,
  data?: T
): void => {
  responseHandler(res, 201, message, data);
};

export const errorResponse = (
  res: Response,
  statusCode: number,
  message: string,
  errors?: ValidationError[]
): void => {
  const response: ErrorResponse = {
    success: false,
    error: {
      message,
      statusCode,
      ...(errors && { errors }),
    },
  };

  res.status(statusCode).json(response);
};
