import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

// Import utilities and middleware
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { apiRateLimit } from './middleware/rateLimiter';
import { config, logger, validateEnvironment } from './utils/config';
import { DatabaseConnection } from './utils/database';

// Import routes
const authRoutes = require('./routes/auth');

/**
 * Express Application Setup
 * Production-ready configuration with security, logging, and error handling
 */
class AuthServer {
  private app: express.Application;
  private readonly port: number;

  constructor() {
    this.app = express();
    this.port = config.port;
    
    // Validate environment variables first
    this.validateEnvironment();
    
    // Initialize middleware and routes
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  /**
   * Validate required environment variables
   */
  private validateEnvironment(): void {
    try {
      validateEnvironment();
      logger.info('✅ Environment validation passed');
    } catch (error) {
      logger.error('❌ Environment validation failed', { error: (error as Error).message });
      process.exit(1);
    }
  }

  /**
   * Setup Express middleware
   */
  private setupMiddleware(): void {
    // Trust proxy for rate limiting and IP detection
    this.app.set('trust proxy', 1);

    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: [],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      }
    }));

    // CORS configuration
    this.app.use(cors({
      origin: config.cors.origin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining']
    }));

    // Request parsing middleware
    this.app.use(express.json({ 
      limit: '10mb',
      strict: true
    }));
    this.app.use(express.urlencoded({ 
      extended: true, 
      limit: '10mb' 
    }));
    this.app.use(cookieParser());

    // Request logging
    if (config.nodeEnv === 'development') {
      this.app.use(morgan('dev'));
    } else {
      this.app.use(morgan('combined', {
        stream: {
          write: (message: string) => {
            logger.info(message.trim());
          }
        }
      }));
    }

    // General API rate limiting
    this.app.use('/api/', apiRateLimit);

    logger.info('✅ Middleware setup completed');
  }

  /**
   * Setup application routes
   */
  private setupRoutes(): void {
    // Health check endpoint
    this.app.get('/health', async (req, res) => {
      const dbHealth = await DatabaseConnection.healthCheck();
      const dbStatus = DatabaseConnection.getConnectionStatus();
      
      const healthData = {
        status: dbHealth ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        service: 'auth-service',
        version: process.env.npm_package_version || '1.0.0',
        environment: config.nodeEnv,
        database: dbStatus,
        uptime: process.uptime()
      };

      if (dbHealth) {
        res.status(200).json({
          success: true,
          data: healthData
        });
      } else {
        res.status(503).json({
          success: false,
          data: healthData
        });
      }
    });

    // API routes
    this.app.use('/api/auth', authRoutes);

    // Root endpoint
    this.app.get('/', (req, res) => {
      res.json({
        success: true,
        message: 'Auth Service API',
        version: process.env.npm_package_version || '1.0.0',
        documentation: '/api/docs',
        health: '/health'
      });
    });

    logger.info('✅ Routes setup completed');
  }

  /**
   * Setup error handling
   */
  private setupErrorHandling(): void {
    // 404 handler (must be after all routes)
    this.app.use(notFoundHandler);

    // Global error handler (must be last)
    this.app.use(errorHandler);

    logger.info('✅ Error handling setup completed');
  }

  /**
   * Start the server
   */
  public async start(): Promise<void> {
    try {
      // Connect to database first
      await DatabaseConnection.connect();

      // Start HTTP server
      const server = this.app.listen(this.port, () => {
        logger.info('🚀 Auth Service started successfully', {
          port: this.port,
          environment: config.nodeEnv,
          database: DatabaseConnection.getConnectionStatus()
        });
      });

      // Graceful shutdown handling
      const gracefulShutdown = async (signal: string) => {
        logger.info(`🛑 Received ${signal}. Starting graceful shutdown...`);
        
        server.close(async () => {
          logger.info('✅ HTTP server closed');
          
          try {
            await DatabaseConnection.disconnect();
            logger.info('✅ Database disconnected');
            process.exit(0);
          } catch (error) {
            logger.error('❌ Error during shutdown', { error: (error as Error).message });
            process.exit(1);
          }
        });
      };

      process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
      process.on('SIGINT', () => gracefulShutdown('SIGINT'));

      // Handle uncaught exceptions
      process.on('uncaughtException', (error) => {
        logger.error('💥 Uncaught Exception', { error: error.message, stack: error.stack });
        process.exit(1);
      });

      process.on('unhandledRejection', (reason, promise) => {
        logger.error('💥 Unhandled Rejection', { reason, promise });
        process.exit(1);
      });

    } catch (error) {
      logger.error('❌ Failed to start server', { error: (error as Error).message });
      process.exit(1);
    }
  }

  /**
   * Get Express app instance (useful for testing)
   */
  public getApp(): express.Application {
    return this.app;
  }
}

// Start the server if this file is run directly
if (require.main === module) {
  const server = new AuthServer();
  server.start().catch((error) => {
    console.error('💥 Failed to start server:', error);
    process.exit(1);
  });
}

export default AuthServer;
