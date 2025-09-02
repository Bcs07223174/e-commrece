import { NextFunction, Response } from 'express';
import JWTService from '../services/jwtService';
import { AuthRequest } from '../types/index';
import { logger } from '../utils/config';

/**
 * Middleware to verify JWT access tokens and authenticate requests
 * Adds user information to the request object for use in protected routes
 */
export const verifyJWT = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = JWTService.extractTokenFromHeader(authHeader);

    if (!token) {
      logger.warn('❌ No token provided in request', { 
        ip: req.ip, 
        userAgent: req.get('User-Agent'),
        path: req.path 
      });
      
      res.status(401).json({
        success: false,
        message: 'Access token is required',
        errorCode: 'AUTH_001'
      });
      return;
    }

    // Verify and decode the token
    const decoded = JWTService.verifyAccessToken(token);

    // Add user information to request object
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      tenantId: decoded.tenantId
    };

    logger.info('✅ Token verified successfully', { 
      userId: decoded.id, 
      email: decoded.email,
      path: req.path 
    });

    next();
  } catch (error) {
    const errorMessage = (error as Error).message;
    
    // Handle specific JWT errors with appropriate responses
    if (errorMessage === 'Token expired') {
      logger.warn('🕒 Token expired in request', { 
        ip: req.ip, 
        path: req.path 
      });
      
      res.status(401).json({
        success: false,
        message: 'Access token has expired',
        errorCode: 'AUTH_002'
      });
      return;
    }

    if (errorMessage === 'Invalid token') {
      logger.warn('❌ Invalid token in request', { 
        ip: req.ip, 
        path: req.path 
      });
      
      res.status(401).json({
        success: false,
        message: 'Invalid access token',
        errorCode: 'AUTH_003'
      });
      return;
    }

    // Generic token verification error
    logger.error('❌ Token verification failed', { 
      error: errorMessage, 
      ip: req.ip, 
      path: req.path 
    });
    
    res.status(401).json({
      success: false,
      message: 'Token verification failed',
      errorCode: 'AUTH_004'
    });
  }
};

/**
 * Middleware to check user roles for authorization
 * Use after verifyJWT middleware
 */
export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      logger.error('❌ Role check called without user authentication');
      res.status(401).json({
        success: false,
        message: 'Authentication required',
        errorCode: 'AUTH_005'
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn('❌ Insufficient permissions', { 
        userId: req.user.id, 
        userRole: req.user.role, 
        requiredRoles: allowedRoles,
        path: req.path 
      });
      
      res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        errorCode: 'AUTH_006'
      });
      return;
    }

    logger.info('✅ Role authorization successful', { 
      userId: req.user.id, 
      role: req.user.role,
      path: req.path 
    });

    next();
  };
};

/**
 * Middleware to validate tenant access
 * Ensures users can only access data from their own tenant
 */
export const validateTenantAccess = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    logger.error('❌ Tenant validation called without user authentication');
    res.status(401).json({
      success: false,
      message: 'Authentication required',
      errorCode: 'AUTH_007'
    });
    return;
  }

  // Extract tenantId from request params or body
  const requestTenantId = req.params.tenantId || req.body.tenantId;

  if (requestTenantId && requestTenantId !== req.user.tenantId) {
    logger.warn('❌ Tenant access violation attempt', { 
      userId: req.user.id, 
      userTenantId: req.user.tenantId, 
      requestedTenantId: requestTenantId,
      path: req.path 
    });
    
    res.status(403).json({
      success: false,
      message: 'Access denied: Invalid tenant',
      errorCode: 'AUTH_008'
    });
    return;
  }

  next();
};
