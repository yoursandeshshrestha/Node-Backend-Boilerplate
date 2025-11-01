import { Request, Response } from 'express';
import { logger } from '@/utils/logger';
import { responseHandler, createdResponse } from '@/middleware/responseHandler';
import { UserService } from '@/services/userService';
import { AppError } from '@/utils/AppError';
import {
  AsyncRouteHandler,
  CreateUserDto,
  UpdateUserDto,
  PaginationParams,
} from '@/types';

/**
 * User Controller - Handles HTTP requests and responses for user operations
 */
export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = UserService.getInstance();
  }

  /**
   * Get all users
   * GET /api/v1/users
   */
  public getAllUsers: AsyncRouteHandler = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const page = parseInt(req.query['page'] as string) || 1;
      const limit = parseInt(req.query['limit'] as string) || 10;

      const params: PaginationParams = {
        page,
        limit,
        search: (req.query['search'] as string) || '',
        sortBy: (req.query['sortBy'] as string) || 'createdAt',
        sortOrder: (req.query['sortOrder'] as 'asc' | 'desc') || 'desc',
      };

      const result = await this.userService.getAllUsers(params);

      if (!result.success || !result.data) {
        responseHandler(res, 500, result.error || 'Failed to retrieve users');
        return;
      }

      const totalPages = Math.ceil(result.data.total / limit);

      responseHandler(
        res,
        200,
        result.message || 'Users retrieved successfully',
        result.data.users,
        {
          page,
          limit,
          total: result.data.total,
          totalPages,
        }
      );
    } catch (error) {
      logger.error('Error in getAllUsers controller:', error);
      responseHandler(res, 500, 'Internal server error');
    }
  };

  /**
   * Get user by ID
   * GET /api/v1/users/:id
   */
  public getUserById: AsyncRouteHandler = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const id = req.params['id'];

      if (!id) {
        responseHandler(res, 400, 'User ID is required');
        return;
      }

      const result = await this.userService.getUserById(id);

      if (!result.success || !result.data) {
        throw new AppError(result.error || 'User not found', 404);
      }

      responseHandler(
        res,
        200,
        result.message || 'User retrieved successfully',
        result.data
      );
    } catch (error) {
      logger.error(`Error in getUserById controller:`, error);

      if (error instanceof AppError) {
        responseHandler(res, error.statusCode, error.message);
        return;
      }

      responseHandler(res, 500, 'Internal server error');
    }
  };

  /**
   * Create new user
   * POST /api/v1/users
   */
  public createUser: AsyncRouteHandler = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const userData: CreateUserDto = req.body;

      const result = await this.userService.createUser(userData);

      if (!result.success || !result.data) {
        throw new AppError(result.error || 'Failed to create user', 400);
      }

      createdResponse(
        res,
        result.message || 'User created successfully',
        result.data
      );
    } catch (error) {
      logger.error('Error in createUser controller:', error);

      if (error instanceof AppError) {
        responseHandler(res, error.statusCode, error.message);
        return;
      }

      responseHandler(res, 500, 'Internal server error');
    }
  };

  /**
   * Update user by ID
   * PUT /api/v1/users/:id
   */
  public updateUser: AsyncRouteHandler = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const id = req.params['id'];

      if (!id) {
        responseHandler(res, 400, 'User ID is required');
        return;
      }

      const updateData: UpdateUserDto = req.body;

      const result = await this.userService.updateUser(id, updateData);

      if (!result.success || !result.data) {
        throw new AppError(result.error || 'Failed to update user', 400);
      }

      responseHandler(
        res,
        200,
        result.message || 'User updated successfully',
        result.data
      );
    } catch (error) {
      logger.error(`Error in updateUser controller:`, error);

      if (error instanceof AppError) {
        responseHandler(res, error.statusCode, error.message);
        return;
      }

      responseHandler(res, 500, 'Internal server error');
    }
  };

  /**
   * Delete user by ID
   * DELETE /api/v1/users/:id
   */
  public deleteUser: AsyncRouteHandler = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const id = req.params['id'];

      if (!id) {
        responseHandler(res, 400, 'User ID is required');
        return;
      }

      const result = await this.userService.deleteUser(id);

      if (!result.success) {
        throw new AppError(result.error || 'Failed to delete user', 400);
      }

      responseHandler(res, 200, result.message || 'User deleted successfully');
    } catch (error) {
      logger.error(`Error in deleteUser controller:`, error);

      if (error instanceof AppError) {
        responseHandler(res, error.statusCode, error.message);
        return;
      }

      responseHandler(res, 500, 'Internal server error');
    }
  };
}
