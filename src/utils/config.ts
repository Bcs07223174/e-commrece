import { existsSync, mkdirSync } from 'fs';
import * as winston from 'winston';

// Ensure logs directory exists
const logsDir = 'logs';
if (!existsSync(logsDir)) {
  mkdirSync(logsDir, { recursive: true });
}

/**
 * Logger configuration with different levels for dev/prod
 * Includes error tracking and request logging
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'auth-service' },
  transports: [
    // Write all logs with importance level of `error` or less to `error.log`
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    // Write all logs with importance level of `info` or less to `combined.log`
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// If we're not in production, log to the console with colorized simple format
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

/**
 * Environment variable validation with detailed error messages
 * Fails fast if critical variables are missing
 */
export const validateEnvironment = (): void => {
  console.log('🔍 Validating environment variables...');
  
  const requiredVars = [
    'JWT_ACCESS_SECRET',
    'JWT_REFRESH_SECRET',
    'MONGO_URI'
  ];

  const missingVars = requiredVars.filter(varName => !process.env[varName]);

  if (missingVars.length > 0) {
    const errorMsg = `❌ Missing required environment variables: ${missingVars.join(', ')}. Check your .env file!`;
    console.error(errorMsg);
    logger.error(errorMsg);
    throw new Error(errorMsg);
  }

  // Validate JWT secrets strength (at least 32 characters)
  const accessSecret = process.env.JWT_ACCESS_SECRET!;
  const refreshSecret = process.env.JWT_REFRESH_SECRET!;
  
  console.log(`🔑 JWT_ACCESS_SECRET length: ${accessSecret.length}`);
  console.log(`🔑 JWT_REFRESH_SECRET length: ${refreshSecret.length}`);
  
  if (accessSecret.length < 32) {
    throw new Error('❌ JWT_ACCESS_SECRET must be at least 32 characters long for security!');
  }

  if (refreshSecret.length < 32) {
    throw new Error('❌ JWT_REFRESH_SECRET must be at least 32 characters long for security!');
  }

  console.log('✅ Environment variables validated successfully');
  logger.info('✅ Environment variables validated successfully');
};

/**
 * Configuration object with defaults and type safety
 */
export const config = {
  port: parseInt(process.env.PORT || '4001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/saas_auth',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET!,
    refreshSecret: process.env.JWT_REFRESH_SECRET!,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  },
  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10)
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '5', 10)
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000'
  },
  cookie: {
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: (process.env.COOKIE_SAME_SITE as 'strict' | 'lax' | 'none') || 'lax'
  }
};

/**
 * Generate a cryptographically secure secret
 * Useful for generating JWT secrets in development
 */
export const generateSecureSecret = (): string => {
  const crypto = require('crypto');
  return crypto.randomBytes(64).toString('hex');
};

export { logger };

