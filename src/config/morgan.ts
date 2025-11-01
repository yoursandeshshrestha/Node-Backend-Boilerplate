import morgan from 'morgan';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types';

/**
 * Morgan logging configuration
 * Custom format for HTTP request logging
 */
// Add request id token
morgan.token('id', req => (req as AuthenticatedRequest).requestId || 'n/a');

export const morganConfig = morgan(
  'RID: :id | METHOD: :method | URL: :url | STATUS: :status | TIME: :response-time ms',
  {
    stream: {
      write: (message: string) => {
        logger.info(message.trim());
      },
    },
  }
);
