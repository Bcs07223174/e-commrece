import { Response } from 'express';
import { Tenant } from '../models/Tenant';
import { User } from '../models/User';
import JWTService from '../services/jwtService';
import { PasswordService } from '../services/passwordService';
import { ApiResponse, AuthRequest, AuthResponseData, LoginRequest, RegisterRequest, TenantPlan } from '../types/index';
import { logger } from '../utils/config';

/**
 * Authentication Controller
 * Handles user registration, login, logout, and token refresh
 */
export class AuthController {
  /**
   * Register a new user
   * Creates user account and optionally a new tenant
   */
  static async register(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { email, password, tenantName, tenantId }: RegisterRequest = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        logger.warn('❌ Registration attempt with existing email', { email });
        res.status(409).json({
          success: false,
          message: 'Email already registered',
          errorCode: 'AUTH_009'
        } as ApiResponse);
        return;
      }

      let finalTenantId: string;

      // Handle tenant creation or assignment
      if (tenantName) {
        // Create new tenant
        const newTenant = new Tenant({
          name: tenantName,
          plan: TenantPlan.BASIC,
          isActive: true
        });
        const savedTenant = await newTenant.save();
        finalTenantId = savedTenant._id.toString();
        
        logger.info('✅ New tenant created', { tenantId: finalTenantId, tenantName });
      } else if (tenantId) {
        // Join existing tenant
        const existingTenant = await Tenant.findById(tenantId);
        if (!existingTenant || !existingTenant.isActive) {
          res.status(400).json({
            success: false,
            message: 'Invalid or inactive tenant',
            errorCode: 'AUTH_010'
          } as ApiResponse);
          return;
        }
        finalTenantId = tenantId;
      } else {
        res.status(400).json({
          success: false,
          message: 'Either tenantName or tenantId is required',
          errorCode: 'AUTH_011'
        } as ApiResponse);
        return;
      }

      // Hash password
      const passwordHash = await PasswordService.hashPassword(password);

      // Create user
      const user = new User({
        email: email.toLowerCase(),
        passwordHash,
        tenantId: finalTenantId
      });

      const savedUser = await user.save();

      // Generate tokens
      const tokenPayload = {
        id: savedUser._id.toString(),
        email: savedUser.email,
        role: savedUser.role,
        tenantId: savedUser.tenantId.toString()
      };

      const accessToken = JWTService.generateAccessToken(tokenPayload);
      const refreshToken = JWTService.generateRefreshToken(tokenPayload);

      // Save refresh token to user
      savedUser.refreshToken = refreshToken;
      await savedUser.save();

      // Set refresh token as HTTP-only cookie
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      logger.info('✅ User registered successfully', { 
        userId: savedUser._id, 
        email: savedUser.email,
        tenantId: finalTenantId 
      });

      res.status(201).json({
        success: true,
        data: {
          accessToken,
          user: savedUser.toSafeObject()
        }
      } as ApiResponse<AuthResponseData>);

    } catch (error) {
      logger.error('❌ Registration failed', { 
        error: (error as Error).message,
        email: req.body.email 
      });
      
      res.status(500).json({
        success: false,
        message: 'Registration failed',
        errorCode: 'AUTH_012'
      } as ApiResponse);
    }
  }

  /**
   * Login user with email and password
   */
  static async login(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { email, password }: LoginRequest = req.body;

      // Find user with password hash
      const user = await User.findByEmailWithPassword(email.toLowerCase());
      if (!user) {
        logger.warn('❌ Login attempt with non-existent email', { email });
        res.status(401).json({
          success: false,
          message: 'Invalid credentials',
          errorCode: 'AUTH_013'
        } as ApiResponse);
        return;
      }

      // Verify password
      const isPasswordValid = await PasswordService.verifyPassword(password, user.passwordHash);
      if (!isPasswordValid) {
        logger.warn('❌ Login attempt with invalid password', { 
          userId: user._id, 
          email: user.email 
        });
        
        res.status(401).json({
          success: false,
          message: 'Invalid credentials',
          errorCode: 'AUTH_013'
        } as ApiResponse);
        return;
      }

      // Check if tenant is active
      const tenant = await Tenant.findById(user.tenantId);
      if (!tenant || !tenant.isActive) {
        logger.warn('❌ Login attempt for inactive tenant', { 
          userId: user._id, 
          tenantId: user.tenantId 
        });
        
        res.status(403).json({
          success: false,
          message: 'Account suspended. Please contact support.',
          errorCode: 'AUTH_014'
        } as ApiResponse);
        return;
      }

      // Generate tokens
      const tokenPayload = {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        tenantId: user.tenantId.toString()
      };

      const accessToken = JWTService.generateAccessToken(tokenPayload);
      const refreshToken = JWTService.generateRefreshToken(tokenPayload);

      // Save refresh token to user
      user.refreshToken = refreshToken;
      await user.save();

      // Set refresh token as HTTP-only cookie
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      logger.info('✅ User logged in successfully', { 
        userId: user._id, 
        email: user.email 
      });

      res.status(200).json({
        success: true,
        data: {
          accessToken,
          user: user.toSafeObject()
        }
      } as ApiResponse<AuthResponseData>);

    } catch (error) {
      logger.error('❌ Login failed', { 
        error: (error as Error).message,
        email: req.body.email 
      });
      
      res.status(500).json({
        success: false,
        message: 'Login failed',
        errorCode: 'AUTH_015'
      } as ApiResponse);
    }
  }

  /**
   * Refresh access token using refresh token
   */
  static async refresh(req: AuthRequest, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies.refreshToken;

      if (!refreshToken) {
        res.status(401).json({
          success: false,
          message: 'Refresh token not provided',
          errorCode: 'AUTH_016'
        } as ApiResponse);
        return;
      }

      // Verify refresh token
      let decoded;
      try {
        decoded = JWTService.verifyRefreshToken(refreshToken);
      } catch (error) {
        logger.warn('❌ Invalid refresh token', { error: (error as Error).message });
        res.status(401).json({
          success: false,
          message: 'Invalid refresh token',
          errorCode: 'AUTH_017'
        } as ApiResponse);
        return;
      }

      // Find user with refresh token
      const user = await User.findByRefreshToken(refreshToken);
      if (!user) {
        logger.warn('❌ Refresh token not found in database', { userId: decoded.id });
        res.status(401).json({
          success: false,
          message: 'Invalid refresh token',
          errorCode: 'AUTH_018'
        } as ApiResponse);
        return;
      }

      // Generate new access token
      const tokenPayload = {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        tenantId: user.tenantId.toString()
      };

      const newAccessToken = JWTService.generateAccessToken(tokenPayload);

      logger.info('✅ Access token refreshed', { userId: user._id });

      res.status(200).json({
        success: true,
        data: {
          accessToken: newAccessToken,
          user: user.toSafeObject()
        }
      } as ApiResponse<AuthResponseData>);

    } catch (error) {
      logger.error('❌ Token refresh failed', { error: (error as Error).message });
      
      res.status(500).json({
        success: false,
        message: 'Token refresh failed',
        errorCode: 'AUTH_019'
      } as ApiResponse);
    }
  }

  /**
   * Logout user and invalidate refresh token
   */
  static async logout(req: AuthRequest, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies.refreshToken;

      if (refreshToken) {
        // Remove refresh token from database
        await User.updateOne(
          { refreshToken },
          { $unset: { refreshToken: 1 } }
        );
      }

      // Clear refresh token cookie
      res.clearCookie('refreshToken');

      const userId = req.user?.id;
      logger.info('✅ User logged out successfully', { userId });

      res.status(200).json({
        success: true,
        message: 'Logged out successfully'
      } as ApiResponse);

    } catch (error) {
      logger.error('❌ Logout failed', { error: (error as Error).message });
      
      res.status(500).json({
        success: false,
        message: 'Logout failed',
        errorCode: 'AUTH_020'
      } as ApiResponse);
    }
  }

  /**
   * Get current user profile
   */
  static async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          errorCode: 'AUTH_021'
        } as ApiResponse);
        return;
      }

      const user = await User.findById(req.user.id);
      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found',
          errorCode: 'AUTH_022'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        data: user.toSafeObject()
      } as ApiResponse);

    } catch (error) {
      logger.error('❌ Get profile failed', { 
        error: (error as Error).message,
        userId: req.user?.id 
      });
      
      res.status(500).json({
        success: false,
        message: 'Failed to get profile',
        errorCode: 'AUTH_023'
      } as ApiResponse);
    }
  }
}

// Export using both syntaxes for compatibility
module.exports = { AuthController };
