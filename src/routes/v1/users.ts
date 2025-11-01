import { Router } from 'express';
import { UserController } from '@/controllers/userController';

/**
 * User Routes
 * Base path: /api/v1/users
 */
const router = Router();
const userController = new UserController();

/**
 * @route   GET /api/v1/users
 * @desc    Get all users with pagination
 * @access  Public (in production, add auth middleware)
 * @query   page, limit, search, sortBy, sortOrder
 */
router.get('/', userController.getAllUsers);

/**
 * @route   GET /api/v1/users/:id
 * @desc    Get user by ID
 * @access  Public (in production, add auth middleware)
 */
router.get('/:id', userController.getUserById);

/**
 * @route   POST /api/v1/users
 * @desc    Create new user
 * @access  Public (in production, add auth middleware)
 * @body    { email, name, password, role? }
 */
router.post('/', userController.createUser);

/**
 * @route   PUT /api/v1/users/:id
 * @desc    Update user by ID
 * @access  Public (in production, add auth middleware)
 * @body    { email?, name?, role?, isActive? }
 */
router.put('/:id', userController.updateUser);

/**
 * @route   DELETE /api/v1/users/:id
 * @desc    Delete user by ID
 * @access  Public (in production, add auth middleware)
 */
router.delete('/:id', userController.deleteUser);

export default router;
