import { NextFunction, Request, Response } from 'express';
import { ValidationError, validationResult } from 'express-validator';
import { logger } from '../utils/config';

/**
 * Middleware to handle validation errors from express-validator
 * Returns a standardized error response with detailed validation messages
 */
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const validationErrors = errors.array().map((error: ValidationError) => ({
      field: 'path' in error ? error.path : 'unknown',
      message: error.msg,
      value: 'value' in error ? error.value : undefined
    }));

    logger.warn('❌ Validation errors in request', { 
      errors: validationErrors, 
      ip: req.ip, 
      path: req.path,
      method: req.method 
    });

    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validationErrors,
      errorCode: 'VALIDATION_001'
    });
    return;
  }

  next();
};

/**
 * Global error handling middleware
 * Catches all unhandled errors and returns appropriate responses
 */
export const errorHandler = (error: any, req: Request, res: Response, next: NextFunction): void => {
  logger.error('❌ Unhandled error occurred', {
    error: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    const validationErrors = Object.values(error.errors).map((err: any) => ({
      field: err.path,
      message: err.message,
      value: err.value
    }));

    res.status(400).json({
      success: false,
      message: 'Database validation failed',
      errors: validationErrors,
      errorCode: 'DB_VALIDATION_001'
    });
    return;
  }

  // Mongoose duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0];
    res.status(409).json({
      success: false,
      message: `${field} already exists`,
      errorCode: 'DUPLICATE_KEY_001'
    });
    return;
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      errorCode: 'JWT_001'
    });
    return;
  }

  if (error.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      message: 'Token expired',
      errorCode: 'JWT_002'
    });
    return;
  }

  // MongoDB connection errors
  if (error.name === 'MongoNetworkError' || error.name === 'MongoTimeoutError') {
    res.status(503).json({
      success: false,
      message: 'Database connection error',
      errorCode: 'DB_CONNECTION_001'
    });
    return;
  }

  // Default error response
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : error.message,
    errorCode: 'INTERNAL_001'
  });
};

/**
 * 404 Not Found handler
 * Should be placed after all routes
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  logger.warn('❌ Route not found', { 
    path: req.path, 
    method: req.method, 
    ip: req.ip 
  });

  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
    errorCode: 'NOT_FOUND_001'
  });
};

/**
 * Async wrapper to catch errors in async route handlers
 * Use this to wrap async controllers to ensure errors are passed to error middleware
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
