import { Router, Request, Response } from 'express';
import { logger } from '@/utils/logger';
import { responseHandler } from '@/middleware/responseHandler';
import { HealthCheckService } from '@/services/healthCheckService';
import {
  AsyncRouteHandler,
  BasicHealthResponse,
  DetailedHealthResponse,
} from '@/types';

const router = Router();

const basicHealthHandler: AsyncRouteHandler = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const healthService = HealthCheckService.getInstance();
    const healthCheck: BasicHealthResponse =
      await healthService.getBasicHealth();

    responseHandler(res, 200, 'Health check successful', healthCheck);
  } catch (error) {
    logger.error('Health check failed:', error);
    responseHandler(res, 503, 'Service unavailable', {
      status: 'ERROR',
      error: 'Health check failed',
    });
  }
};

const detailedHealthHandler: AsyncRouteHandler = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const healthService = HealthCheckService.getInstance();
    const detailedHealth: DetailedHealthResponse =
      await healthService.getSystemHealth();

    responseHandler(
      res,
      200,
      'Detailed health check successful',
      detailedHealth
    );
  } catch (error) {
    logger.error('Detailed health check failed:', error);
    responseHandler(res, 503, 'Service unavailable', {
      status: 'ERROR',
      error: 'Detailed health check failed',
    });
  }
};

router.get('/', basicHealthHandler);
router.get('/detailed', detailedHealthHandler);

export default router;
