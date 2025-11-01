import dotenv from 'dotenv';
import { z } from 'zod';
import { NodeEnv, LogLevel } from '@/types';

dotenv.config();

const EnvSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z
      .string()
      .default('3000')
      .transform(val => parseInt(val, 10))
      .refine(v => v >= 1 && v <= 65535, 'PORT must be between 1 and 65535'),
    HOST: z.string().default('0.0.0.0'),
    API_VERSION: z.string().default('v1'),
    JWT_SECRET: z.string().optional().default('dev-secret-change-me'),
    JWT_EXPIRES_IN: z.string().default('7d'),
    CORS_ORIGIN: z
      .string()
      .default('http://localhost:3000')
      .transform(v => v.split(',').map(s => s.trim())),
    RATE_LIMIT_WINDOW_MS: z
      .string()
      .default('900000')
      .transform(v => parseInt(v, 10)),
    RATE_LIMIT_MAX_REQUESTS: z
      .string()
      .default('100')
      .transform(v => parseInt(v, 10)),
    UPLOAD_PATH: z.string().default('./uploads'),
    MAX_FILE_SIZE: z
      .string()
      .default('10485760')
      .transform(v => parseInt(v, 10)),
    BODY_PARSER_LIMIT: z.string().default('10mb'),
    LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
    USE_DATABASE: z.enum(['mongodb', 'postgres', 'none']).default('none'),
    POSTGRES_DATABASE_URL: z.string().optional(),
    POSTGRES_POOL_MAX: z
      .string()
      .default('20')
      .transform(v => parseInt(v, 10)),
    POSTGRES_POOL_MIN: z
      .string()
      .default('2')
      .transform(v => parseInt(v, 10)),
    POSTGRES_IDLE_TIMEOUT_MS: z
      .string()
      .default('30000')
      .transform(v => parseInt(v, 10)),
    POSTGRES_CONNECTION_TIMEOUT_MS: z
      .string()
      .default('10000')
      .transform(v => parseInt(v, 10)),
    MONGODB_DATABASE_URL: z.string().optional(),
    MONGODB_POOL_MAX: z
      .string()
      .default('10')
      .transform(v => parseInt(v, 10)),
    MONGODB_POOL_MIN: z
      .string()
      .default('2')
      .transform(v => parseInt(v, 10)),
    MONGODB_SOCKET_TIMEOUT_MS: z
      .string()
      .default('45000')
      .transform(v => parseInt(v, 10)),
    MONGODB_SERVER_SELECTION_TIMEOUT_MS: z
      .string()
      .default('10000')
      .transform(v => parseInt(v, 10)),
    REDIS_URL: z.string().optional(),
    CLOUDINARY_CLOUD_NAME: z
      .string()
      .min(1, 'CLOUDINARY_CLOUD_NAME is required'),
    CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY is required'),
    CLOUDINARY_API_SECRET: z
      .string()
      .min(1, 'CLOUDINARY_API_SECRET is required'),
  })
  .superRefine((val, ctx) => {
    if (
      val.NODE_ENV === 'production' &&
      (!val.JWT_SECRET || val.JWT_SECRET.length < 32)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'JWT_SECRET must be at least 32 characters long in production',
        path: ['JWT_SECRET'],
      });
    }

    // Validate database URLs based on USE_DATABASE
    if (val.USE_DATABASE === 'postgres' && !val.POSTGRES_DATABASE_URL) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'POSTGRES_DATABASE_URL is required when USE_DATABASE is set to postgres',
        path: ['POSTGRES_DATABASE_URL'],
      });
    }

    if (val.USE_DATABASE === 'mongodb' && !val.MONGODB_DATABASE_URL) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'MONGODB_DATABASE_URL is required when USE_DATABASE is set to mongodb',
        path: ['MONGODB_DATABASE_URL'],
      });
    }
  });

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  const errorMessages = parsed.error.issues.map(
    issue => `  - ${issue.path.join('.')}: ${issue.message}`
  );

  const errorMessage = [
    '',
    '❌ Invalid Environment Configuration',
    '',
    'Missing or invalid environment variables:',
    ...errorMessages,
    '',
    'Please check your .env file and ensure all required variables are set.',
    'Refer to env.example for the complete list of required variables.',
    '',
  ].join('\n');

  console.error(errorMessage);
  process.exit(1);
}

type Environment = {
  NODE_ENV: NodeEnv;
  PORT: number;
  HOST: string;
  API_VERSION: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  CORS_ORIGIN: string[];
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;
  UPLOAD_PATH: string;
  MAX_FILE_SIZE: number;
  BODY_PARSER_LIMIT: string;
  LOG_LEVEL: LogLevel;
  USE_DATABASE: 'mongodb' | 'postgres' | 'none';
  POSTGRES_DATABASE_URL?: string | undefined;
  POSTGRES_POOL_MAX: number;
  POSTGRES_POOL_MIN: number;
  POSTGRES_IDLE_TIMEOUT_MS: number;
  POSTGRES_CONNECTION_TIMEOUT_MS: number;
  MONGODB_DATABASE_URL?: string | undefined;
  MONGODB_POOL_MAX: number;
  MONGODB_POOL_MIN: number;
  MONGODB_SOCKET_TIMEOUT_MS: number;
  MONGODB_SERVER_SELECTION_TIMEOUT_MS: number;
  REDIS_URL?: string | undefined;
  CLOUDINARY_CLOUD_NAME: string;
  CLOUDINARY_API_KEY: string;
  CLOUDINARY_API_SECRET: string;
};

const env = parsed.data;

const config: Environment = {
  NODE_ENV: env.NODE_ENV as NodeEnv,
  PORT: env.PORT,
  HOST: env.HOST,
  API_VERSION: env.API_VERSION,
  JWT_SECRET: env.JWT_SECRET,
  JWT_EXPIRES_IN: env.JWT_EXPIRES_IN,
  CORS_ORIGIN: env.CORS_ORIGIN,
  RATE_LIMIT_WINDOW_MS: env.RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX_REQUESTS: env.RATE_LIMIT_MAX_REQUESTS,
  UPLOAD_PATH: env.UPLOAD_PATH,
  MAX_FILE_SIZE: env.MAX_FILE_SIZE,
  BODY_PARSER_LIMIT: env.BODY_PARSER_LIMIT,
  LOG_LEVEL: env.LOG_LEVEL as LogLevel,
  USE_DATABASE: env.USE_DATABASE,
  POSTGRES_DATABASE_URL: env.POSTGRES_DATABASE_URL,
  POSTGRES_POOL_MAX: env.POSTGRES_POOL_MAX,
  POSTGRES_POOL_MIN: env.POSTGRES_POOL_MIN,
  POSTGRES_IDLE_TIMEOUT_MS: env.POSTGRES_IDLE_TIMEOUT_MS,
  POSTGRES_CONNECTION_TIMEOUT_MS: env.POSTGRES_CONNECTION_TIMEOUT_MS,
  MONGODB_DATABASE_URL: env.MONGODB_DATABASE_URL,
  MONGODB_POOL_MAX: env.MONGODB_POOL_MAX,
  MONGODB_POOL_MIN: env.MONGODB_POOL_MIN,
  MONGODB_SOCKET_TIMEOUT_MS: env.MONGODB_SOCKET_TIMEOUT_MS,
  MONGODB_SERVER_SELECTION_TIMEOUT_MS: env.MONGODB_SERVER_SELECTION_TIMEOUT_MS,
  REDIS_URL: env.REDIS_URL,
  CLOUDINARY_CLOUD_NAME: env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: env.CLOUDINARY_API_SECRET,
};

export default config;
