import { Router } from 'express';
import healthRoutes from './health';
import userRoutes from './users';

const router = Router();

// API v1 routes
router.use('/health', healthRoutes);
router.use('/users', userRoutes);

export default router;
