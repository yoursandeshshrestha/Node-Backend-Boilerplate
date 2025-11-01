import { logger } from '@/utils/logger';
import { AppError } from '@/utils/AppError';
import {
  User,
  CreateUserDto,
  UpdateUserDto,
  UserListResponse,
  ServiceResponse,
  PaginationParams,
} from '@/types';

/**
 * User Service - Handles business logic for user operations
 */
export class UserService {
  private static instance: UserService;
  private users: Map<string, User> = new Map();

  private constructor() {
    // Initialize with some mock data
    this.initializeMockData();
  }

  public static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  /**
   * Initialize mock data for demonstration
   */
  private initializeMockData(): void {
    const mockUsers: User[] = [
      {
        id: '1',
        email: 'john@example.com',
        name: 'John Doe',
        role: 'user',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
      {
        id: '2',
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'admin',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
    ];

    mockUsers.forEach(user => this.users.set(user.id, user));
    logger.info(`Initialized ${mockUsers.length} mock users`);
  }

  /**
   * Get all users with pagination
   */
  public async getAllUsers(
    params: PaginationParams
  ): Promise<ServiceResponse<UserListResponse>> {
    try {
      const { page = 1, limit = 10, search = '' } = params;

      let usersList = Array.from(this.users.values());

      // Filter by search term
      if (search) {
        const searchLower = search.toLowerCase();
        usersList = usersList.filter(
          user =>
            user.name.toLowerCase().includes(searchLower) ||
            user.email.toLowerCase().includes(searchLower)
        );
      }

      // Apply pagination
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedUsers = usersList.slice(startIndex, endIndex);

      logger.info(
        `Retrieved ${paginatedUsers.length} users (page: ${page}, limit: ${limit})`
      );

      return {
        success: true,
        data: {
          users: paginatedUsers,
          total: usersList.length,
        },
        message: 'Users retrieved successfully',
      };
    } catch (error) {
      logger.error('Error getting all users:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Failed to retrieve users',
      };
    }
  }

  /**
   * Get user by ID
   */
  public async getUserById(id: string): Promise<ServiceResponse<User>> {
    try {
      const user = this.users.get(id);

      if (!user) {
        throw new AppError('User not found', 404);
      }

      logger.info(`Retrieved user with ID: ${id}`);

      return {
        success: true,
        data: user,
        message: 'User retrieved successfully',
      };
    } catch (error) {
      logger.error(`Error getting user by ID ${id}:`, error);

      if (error instanceof AppError) {
        throw error;
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Failed to retrieve user',
      };
    }
  }

  /**
   * Create a new user
   */
  public async createUser(
    userData: CreateUserDto
  ): Promise<ServiceResponse<User>> {
    try {
      // Check if user already exists
      const existingUser = Array.from(this.users.values()).find(
        u => u.email === userData.email
      );

      if (existingUser) {
        throw new AppError('User with this email already exists', 409);
      }

      // Create new user (in real app, hash password here)
      const newUser: User = {
        id: (this.users.size + 1).toString(),
        email: userData.email,
        name: userData.name,
        role: userData.role || 'user',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.users.set(newUser.id, newUser);

      logger.info(`Created new user with ID: ${newUser.id}`);

      return {
        success: true,
        data: newUser,
        message: 'User created successfully',
      };
    } catch (error) {
      logger.error('Error creating user:', error);

      if (error instanceof AppError) {
        throw error;
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Failed to create user',
      };
    }
  }

  /**
   * Update user by ID
   */
  public async updateUser(
    id: string,
    updateData: UpdateUserDto
  ): Promise<ServiceResponse<User>> {
    try {
      const user = this.users.get(id);

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Check email uniqueness if updating email
      if (updateData.email && updateData.email !== user.email) {
        const existingUser = Array.from(this.users.values()).find(
          u => u.email === updateData.email && u.id !== id
        );

        if (existingUser) {
          throw new AppError('Email already in use by another user', 409);
        }
      }

      // Update user
      const updatedUser: User = {
        ...user,
        ...updateData,
        updatedAt: new Date(),
      };

      this.users.set(id, updatedUser);

      logger.info(`Updated user with ID: ${id}`);

      return {
        success: true,
        data: updatedUser,
        message: 'User updated successfully',
      };
    } catch (error) {
      logger.error(`Error updating user ${id}:`, error);

      if (error instanceof AppError) {
        throw error;
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Failed to update user',
      };
    }
  }

  /**
   * Delete user by ID
   */
  public async deleteUser(id: string): Promise<ServiceResponse<void>> {
    try {
      const user = this.users.get(id);

      if (!user) {
        throw new AppError('User not found', 404);
      }

      this.users.delete(id);

      logger.info(`Deleted user with ID: ${id}`);

      return {
        success: true,
        message: 'User deleted successfully',
      };
    } catch (error) {
      logger.error(`Error deleting user ${id}:`, error);

      if (error instanceof AppError) {
        throw error;
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Failed to delete user',
      };
    }
  }

  /**
   * Get user count
   */
  public async getUserCount(): Promise<number> {
    return this.users.size;
  }

  /**
   * Clear all users (for testing)
   */
  public clearUsers(): void {
    this.users.clear();
    logger.info('Cleared all users');
  }
}
