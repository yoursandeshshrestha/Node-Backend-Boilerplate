import express from 'express';
import helmet from 'helmet';
import hpp from 'hpp';
import compression from 'compression';

import config from '@/config/environment';
import { corsConfig } from '@/config/cors';
import { rateLimitConfig } from '@/config/rateLimit';
import { morganConfig } from '@/config/morgan';
import { errorHandler } from '@/middleware/errorHandler';
import { notFoundHandler } from '@/middleware/notFoundHandler';
import { requestIdMiddleware } from '@/middleware/requestId';

// Import routes
import v1Routes from '@/routes/v1';

const createApp = (): express.Application => {
  const app = express();

  // Request ID middleware
  app.use(requestIdMiddleware);

  // Security middleware
  app.use(helmet());
  app.use(hpp());

  // CORS configuration
  app.use(corsConfig);

  // Rate limiting
  app.use(rateLimitConfig);

  // Body parsing middleware
  app.use(express.json({ limit: config.BODY_PARSER_LIMIT }));
  app.use(
    express.urlencoded({ extended: true, limit: config.BODY_PARSER_LIMIT })
  );

  // Compression middleware
  app.use(compression() as unknown as express.RequestHandler);

  // Logging middleware
  app.use(morganConfig);

  // Static files
  app.use('/uploads', express.static(config.UPLOAD_PATH));

  // Root route
  app.get('/', (_req, res) => {
    res.json({
      success: true,
      message: 'Welcome to Node.js Backend Boilerplate API',
      data: {
        name: 'node-backend-boilerplate',
        version: '1.0.0',
        description:
          'Production-grade Node.js backend boilerplate with TypeScript, Express, and modern tooling',
        apiVersion: config.API_VERSION,
        environment: config.NODE_ENV,
        endpoints: {
          health: `/api/${config.API_VERSION}/health`,
          healthDetailed: `/api/${config.API_VERSION}/health/detailed`,
        },
        documentation: 'API documentation coming soon',
      },
    });
  });

  // API Routes with versioning
  app.use(`/api/${config.API_VERSION}`, v1Routes);

  // Error handling middleware
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export default createApp;
