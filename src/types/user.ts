/**
 * User related types
 */

import { Timestamps, UserRole } from './common';

export interface User extends Timestamps {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
}

export interface CreateUserDto {
  email: string;
  name: string;
  password: string;
  role?: UserRole;
}

export interface UpdateUserDto {
  email?: string;
  name?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface UserListResponse {
  users: User[];
  total: number;
}
