import mongoose from 'mongoose';
import { config, logger } from './config';

/**
 * Database connection manager with retry logic and proper error handling
 */
export class DatabaseConnection {
  private static isConnected = false;
  private static connectionRetries = 0;
  private static readonly MAX_RETRIES = 5;
  private static readonly RETRY_DELAY = 5000; // 5 seconds

  /**
   * Connect to MongoDB with retry logic
   */
  static async connect(): Promise<void> {
    if (this.isConnected) {
      logger.info('📊 Database already connected');
      return;
    }

    try {
      // Configure mongoose options for production
      const options = {
        maxPoolSize: parseInt(process.env.DB_MAX_CONNECTIONS || '10', 10),
        serverSelectionTimeoutMS: parseInt(process.env.DB_TIMEOUT_MS || '30000', 10),
        socketTimeoutMS: 45000,
        bufferCommands: false,
        bufferMaxEntries: 0,
      };

      await mongoose.connect(config.mongoUri, options);
      
      this.isConnected = true;
      this.connectionRetries = 0;
      
      logger.info('✅ Database connected successfully', {
        uri: config.mongoUri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'), // Hide credentials in logs
        maxPoolSize: options.maxPoolSize,
        timeout: options.serverSelectionTimeoutMS
      });

      // Set up event listeners
      this.setupEventListeners();

    } catch (error) {
      this.isConnected = false;
      this.connectionRetries++;
      
      logger.error('❌ Database connection failed', {
        error: (error as Error).message,
        retries: this.connectionRetries,
        maxRetries: this.MAX_RETRIES
      });

      if (this.connectionRetries < this.MAX_RETRIES) {
        logger.info(`🔄 Retrying database connection in ${this.RETRY_DELAY / 1000} seconds...`);
        setTimeout(() => this.connect(), this.RETRY_DELAY);
      } else {
        logger.error('💥 Max database connection retries exceeded. Exiting...');
        process.exit(1);
      }
    }
  }

  /**
   * Disconnect from MongoDB
   */
  static async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      await mongoose.disconnect();
      this.isConnected = false;
      logger.info('✅ Database disconnected successfully');
    } catch (error) {
      logger.error('❌ Error disconnecting from database', {
        error: (error as Error).message
      });
    }
  }

  /**
   * Set up mongoose event listeners
   */
  private static setupEventListeners(): void {
    mongoose.connection.on('connected', () => {
      logger.info('📊 Mongoose connected to MongoDB');
    });

    mongoose.connection.on('error', (error) => {
      logger.error('❌ Mongoose connection error', { error: error.message });
      this.isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('⚠️ Mongoose disconnected from MongoDB');
      this.isConnected = false;
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('🔄 Mongoose reconnected to MongoDB');
      this.isConnected = true;
    });

    // Handle process termination
    process.on('SIGINT', async () => {
      logger.info('🛑 Received SIGINT. Closing database connection...');
      await this.disconnect();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.info('🛑 Received SIGTERM. Closing database connection...');
      await this.disconnect();
      process.exit(0);
    });
  }

  /**
   * Check if database is connected
   */
  static isConnectedToDatabase(): boolean {
    return this.isConnected && mongoose.connection.readyState === 1;
  }

  /**
   * Get database connection status
   */
  static getConnectionStatus(): {
    isConnected: boolean;
    readyState: string;
    host?: string;
    name?: string;
  } {
    const readyStates = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };

    return {
      isConnected: this.isConnected,
      readyState: readyStates[mongoose.connection.readyState as keyof typeof readyStates],
      host: mongoose.connection.host,
      name: mongoose.connection.name
    };
  }

  /**
   * Health check for database connection
   */
  static async healthCheck(): Promise<boolean> {
    try {
      if (!this.isConnectedToDatabase()) {
        return false;
      }

      // Perform a simple ping to verify connection
      if (mongoose.connection.db) {
        await mongoose.connection.db.admin().ping();
      }
      return true;
    } catch (error) {
      logger.error('❌ Database health check failed', {
        error: (error as Error).message
      });
      return false;
    }
  }
}
