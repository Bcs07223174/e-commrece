import { Request } from 'express';
import { Document, Model, ObjectId } from 'mongoose';

/**
 * Enhanced Request interface with authenticated user information
 * Used by protected routes after JWT verification
 */
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
    tenantId: string;
  };
}

/**
 * User roles for authorization
 * Extensible for future role-based access control
 */
export enum UserRole {
  CUSTOMER = 'customer',
  ADMIN = 'admin'
}

/**
 * Tenant subscription plans
 * Used for feature gating and billing
 */
export enum TenantPlan {
  BASIC = 'basic',
  PRO = 'pro',
  ENTERPRISE = 'enterprise'
}

/**
 * User document interface
 */
export interface IUser {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  role: UserRole;
  refreshToken: string | null;
  tenantId: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User document methods
 */
export interface IUserMethods {
  toSafeObject(): {
    id: string;
    email: string;
    role: UserRole;
    tenantId: string;
    createdAt: Date;
    updatedAt: Date;
  };
}

/**
 * User static methods
 */
export interface IUserModel extends Model<IUser, {}, IUserMethods> {
  findByEmailWithPassword(email: string, tenantId?: string): Promise<(Document<unknown, {}, IUser> & IUser & IUserMethods & { _id: ObjectId }) | null>;
  findByRefreshToken(refreshToken: string): Promise<(Document<unknown, {}, IUser> & IUser & IUserMethods & { _id: ObjectId }) | null>;
}

/**
 * Tenant document interface
 */
export interface ITenant {
  _id: ObjectId;
  name: string;
  plan: TenantPlan;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * JWT payload structure
 */
export interface JWTPayload {
  id: string;
  email: string;
  role: UserRole;
  tenantId: string;
  iat?: number;
  exp?: number;
}

/**
 * API Response structure for consistency
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errorCode?: string;
}

/**
 * Authentication response data
 */
export interface AuthResponseData {
  accessToken: string;
  user: {
    id: string;
    email: string;
    role: UserRole;
    tenantId: string;
  };
}

/**
 * Registration request body
 */
export interface RegisterRequest {
  email: string;
  password: string;
  tenantName?: string; // For creating new tenant
  tenantId?: string;   // For joining existing tenant
}

/**
 * Login request body
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Environment variables interface for type safety
 */
export interface EnvironmentVariables {
  PORT: string;
  NODE_ENV: string;
  MONGO_URI: string;
  JWT_ACCESS_SECRET: string;
  JWT_REFRESH_SECRET: string;
  JWT_ACCESS_EXPIRES_IN: string;
  JWT_REFRESH_EXPIRES_IN: string;
  BCRYPT_SALT_ROUNDS: string;
  RATE_LIMIT_WINDOW_MS: string;
  RATE_LIMIT_MAX_REQUESTS: string;
  CORS_ORIGIN: string;
  COOKIE_SECURE: string;
  COOKIE_SAME_SITE: string;
  LOG_LEVEL: string;
}
