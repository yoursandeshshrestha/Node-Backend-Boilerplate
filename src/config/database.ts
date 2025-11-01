import { Pool, PoolClient, PoolConfig } from 'pg';
import mongoose, { Mongoose, ConnectOptions } from 'mongoose';
import config from './environment';
import { logger } from '@/utils/logger';

// Database connection interface
export interface DatabaseConnection {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;
  healthCheck(): Promise<boolean>;
}

// PostgreSQL Database Connection
class PostgresDatabase implements DatabaseConnection {
  private pool: Pool | null = null;
  private connected: boolean = false;

  constructor(private connectionString: string) {}

  async connect(): Promise<void> {
    try {
      const poolConfig: PoolConfig = {
        connectionString: this.connectionString,
        max: config.POSTGRES_POOL_MAX,
        min: config.POSTGRES_POOL_MIN,
        idleTimeoutMillis: config.POSTGRES_IDLE_TIMEOUT_MS,
        connectionTimeoutMillis: config.POSTGRES_CONNECTION_TIMEOUT_MS,
      };

      this.pool = new Pool(poolConfig);

      // Test the connection
      const client = await this.pool.connect();
      await client.query('SELECT NOW()');
      client.release();

      this.connected = true;
      logger.info('PostgreSQL database connected successfully');

      // Handle pool errors
      this.pool.on('error', err => {
        logger.error('Unexpected error on idle PostgreSQL client', err);
        this.connected = false;
      });
    } catch (error) {
      this.connected = false;
      logger.error('Failed to connect to PostgreSQL database', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.connected = false;
      logger.info('PostgreSQL database disconnected');
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  async healthCheck(): Promise<boolean> {
    if (!this.pool) {
      return false;
    }

    try {
      const client = await this.pool.connect();
      await client.query('SELECT 1');
      client.release();
      return true;
    } catch (error) {
      logger.error('PostgreSQL health check failed', error);
      return false;
    }
  }

  getPool(): Pool | null {
    return this.pool;
  }

  async query<T = unknown>(text: string, params?: unknown[]): Promise<T[]> {
    if (!this.pool) {
      throw new Error('PostgreSQL pool is not initialized');
    }

    const result = await this.pool.query(text, params);
    return result.rows;
  }

  async getClient(): Promise<PoolClient> {
    if (!this.pool) {
      throw new Error('PostgreSQL pool is not initialized');
    }

    return await this.pool.connect();
  }
}

// MongoDB Database Connection
class MongoDatabase implements DatabaseConnection {
  private mongoose: Mongoose | null = null;
  private connected: boolean = false;

  constructor(private connectionString: string) {}

  async connect(): Promise<void> {
    try {
      const options: ConnectOptions = {
        maxPoolSize: config.MONGODB_POOL_MAX,
        minPoolSize: config.MONGODB_POOL_MIN,
        socketTimeoutMS: config.MONGODB_SOCKET_TIMEOUT_MS,
        serverSelectionTimeoutMS: config.MONGODB_SERVER_SELECTION_TIMEOUT_MS,
        family: 4, // Use IPv4, skip trying IPv6
      };

      this.mongoose = await mongoose.connect(this.connectionString, options);
      this.connected = true;

      logger.info('MongoDB database connected successfully');

      // Handle connection events
      mongoose.connection.on('error', err => {
        logger.error('MongoDB connection error', err);
        this.connected = false;
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
        this.connected = false;
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected');
        this.connected = true;
      });
    } catch (error) {
      this.connected = false;
      logger.error('Failed to connect to MongoDB database', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.mongoose) {
      await mongoose.disconnect();
      this.connected = false;
      logger.info('MongoDB database disconnected');
    }
  }

  isConnected(): boolean {
    return this.connected && mongoose.connection.readyState === 1;
  }

  async healthCheck(): Promise<boolean> {
    try {
      if (!this.mongoose || mongoose.connection.readyState !== 1) {
        return false;
      }

      // Ping the database
      const db = mongoose.connection.db;
      if (!db) {
        return false;
      }

      await db.admin().ping();
      return true;
    } catch (error) {
      logger.error('MongoDB health check failed', error);
      return false;
    }
  }

  getMongoose(): Mongoose | null {
    return this.mongoose;
  }

  getConnection() {
    return mongoose.connection;
  }
}

// No Database Connection (default)
class NoDatabase implements DatabaseConnection {
  async connect(): Promise<void> {
    logger.info('No database configured - running without database');
  }

  async disconnect(): Promise<void> {
    // No-op
  }

  isConnected(): boolean {
    return false;
  }

  async healthCheck(): Promise<boolean> {
    return true; // Always healthy when no database is used
  }
}

// Factory function to create the appropriate database connection
function createDatabaseConnection(): DatabaseConnection {
  const dbType = config.USE_DATABASE;

  switch (dbType) {
    case 'postgres':
      if (!config.POSTGRES_DATABASE_URL) {
        throw new Error('POSTGRES_DATABASE_URL is not configured');
      }
      return new PostgresDatabase(config.POSTGRES_DATABASE_URL);

    case 'mongodb':
      if (!config.MONGODB_DATABASE_URL) {
        throw new Error('MONGODB_DATABASE_URL is not configured');
      }
      return new MongoDatabase(config.MONGODB_DATABASE_URL);

    case 'none':
      return new NoDatabase();

    default:
      throw new Error(`Unsupported database type: ${dbType}`);
  }
}

// Create and export the database instance
const database = createDatabaseConnection();

// Export specific database instances for type-specific operations
export const getPostgresDatabase = (): PostgresDatabase | null => {
  return database instanceof PostgresDatabase ? database : null;
};

export const getMongoDatabase = (): MongoDatabase | null => {
  return database instanceof MongoDatabase ? database : null;
};

export default database;
