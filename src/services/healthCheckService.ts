import { logger } from '@/utils/logger';
import config from '@/config/environment';
import database from '@/config/database';
import {
  HealthCheckResult,
  ServiceHealth,
  BasicHealthResponse,
  DetailedHealthResponse,
  HealthStatus,
  ServiceResponse,
} from '@/types';

export class HealthCheckService {
  private static instance: HealthCheckService;

  private constructor() {}

  public static getInstance(): HealthCheckService {
    if (!HealthCheckService.instance) {
      HealthCheckService.instance = new HealthCheckService();
    }
    return HealthCheckService.instance;
  }

  /**
   * Check database connectivity
   */
  public async checkDatabase(): Promise<HealthCheckResult> {
    const startTime = Date.now();

    try {
      // Check if database is configured
      if (config.USE_DATABASE === 'none') {
        return {
          status: 'OK',
          responseTime: Date.now() - startTime,
          lastChecked: new Date().toISOString(),
          details: {
            connection: 'not-configured',
            message: 'No database configured',
          },
        };
      }

      // Perform database health check
      const isHealthy = await database.healthCheck();
      const responseTime = Date.now() - startTime;

      if (isHealthy) {
        return {
          status: 'OK',
          responseTime,
          lastChecked: new Date().toISOString(),
          details: {
            connection: 'active',
            database: config.USE_DATABASE,
            connected: database.isConnected(),
          },
        };
      } else {
        return {
          status: 'WARNING',
          responseTime,
          lastChecked: new Date().toISOString(),
          details: {
            connection: 'unhealthy',
            database: config.USE_DATABASE,
            connected: database.isConnected(),
          },
        };
      }
    } catch (error) {
      logger.error('Database health check failed:', error);

      return {
        status: 'ERROR',
        responseTime: Date.now() - startTime,
        lastChecked: new Date().toISOString(),
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          database: config.USE_DATABASE,
        },
      };
    }
  }

  /**
   * Check Redis connectivity
   */
  public async checkRedis(): Promise<HealthCheckResult> {
    const startTime = Date.now();

    try {
      // Redis health check implementation
      // Add your actual Redis connection check here
      const responseTime = Date.now() - startTime;

      return {
        status: 'OK',
        responseTime,
        lastChecked: new Date().toISOString(),
        details: {
          connection: 'active',
        },
      };
    } catch (error) {
      logger.error('Redis health check failed:', error);

      return {
        status: 'ERROR',
        responseTime: Date.now() - startTime,
        lastChecked: new Date().toISOString(),
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  /**
   * Check external service connectivity
   */
  public async checkExternalService(): Promise<HealthCheckResult> {
    const startTime = Date.now();

    try {
      // External service health check implementation
      // Add your actual external service check here
      const responseTime = Date.now() - startTime;

      return {
        status: 'OK',
        responseTime,
        lastChecked: new Date().toISOString(),
        details: {
          service: 'external-api',
        },
      };
    } catch (error) {
      logger.error('External service health check failed:', error);

      return {
        status: 'ERROR',
        responseTime: Date.now() - startTime,
        lastChecked: new Date().toISOString(),
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  /**
   * Check storage connectivity
   */
  public async checkStorage(): Promise<HealthCheckResult> {
    const startTime = Date.now();

    try {
      // Storage health check implementation
      // Add your actual storage check here
      const responseTime = Date.now() - startTime;

      return {
        status: 'OK',
        responseTime,
        lastChecked: new Date().toISOString(),
        details: {
          storage: 'accessible',
        },
      };
    } catch (error) {
      logger.error('Storage health check failed:', error);

      return {
        status: 'ERROR',
        responseTime: Date.now() - startTime,
        lastChecked: new Date().toISOString(),
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  /**
   * Get overall system health
   */
  public async getSystemHealth(): Promise<DetailedHealthResponse> {
    const [database, redis, external, storage] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkExternalService(),
      this.checkStorage(),
    ]);

    const services: ServiceHealth = {
      database,
      redis,
      external,
      storage,
    };

    // Determine overall status
    const serviceStatuses = Object.values(services).map(
      service => service.status
    );
    let overallStatus: HealthStatus = 'OK';

    if (serviceStatuses.includes('ERROR')) {
      overallStatus = 'ERROR';
    } else if (serviceStatuses.includes('WARNING')) {
      overallStatus = 'WARNING';
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: `${config.API_VERSION}-${process.env['npm_package_version'] || '1.0.0'}`,
      services,
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      environment: config.NODE_ENV,
      nodeVersion: process.version,
    };
  }

  /**
   * Get basic health status
   */
  public async getBasicHealth(): Promise<BasicHealthResponse> {
    try {
      // Quick database check
      await this.checkDatabase();

      return {
        status: 'OK',
      };
    } catch (error) {
      logger.error('Basic health check failed:', error);

      return {
        status: 'ERROR',
      };
    }
  }

  /**
   * Get service health with retry logic
   */
  public async checkServiceWithRetry(
    serviceName: string,
    checkFunction: () => Promise<HealthCheckResult>,
    maxRetries: number = 3,
    retryDelay: number = 1000
  ): Promise<ServiceResponse<HealthCheckResult>> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await checkFunction();
        return {
          success: true,
          data: result,
          message: `${serviceName} health check successful`,
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');

        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
      }
    }

    return {
      success: false,
      error: lastError?.message || 'Service check failed',
      message: `${serviceName} health check failed after ${maxRetries} attempts`,
    };
  }
}
