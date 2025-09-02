import jwt from "jsonwebtoken";
import { JWTPayload } from "../types/index";
import { config, logger } from "../utils/config";

/**
 * JWT Service for token generation and verification
 */
export default class JWTService {
  /**
   * Generate access token with short expiration (15 minutes)
   */
  static generateAccessToken(payload: Omit<JWTPayload, "iat" | "exp">): string {
    try {
      return (jwt.sign as any)(
        payload,
        config.jwt.accessSecret,
        {
          expiresIn: config.jwt.accessExpiresIn,
          issuer: "auth-service",
          audience: "api-gateway",
        }
      );
    } catch (error) {
      logger.error("❌ Failed to generate access token", {
        error,
        payload: { ...payload, email: "***" },
      });
      throw new Error("Token generation failed");
    }
  }

  /**
   * Generate refresh token with long expiration (7 days)
   */
  static generateRefreshToken(payload: Omit<JWTPayload, "iat" | "exp">): string {
    try {
      return (jwt.sign as any)(
        payload,
        config.jwt.refreshSecret,
        {
          expiresIn: config.jwt.refreshExpiresIn,
          issuer: "auth-service",
          audience: "auth-service",
        }
      );
    } catch (error) {
      logger.error("❌ Failed to generate refresh token", {
        error,
        userId: payload.id,
      });
      throw new Error("Token generation failed");
    }
  }

  /**
   * Verify access token and return decoded payload
   */
  static verifyAccessToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, config.jwt.accessSecret as string, {
        issuer: "auth-service",
        audience: "api-gateway",
      }) as JWTPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        logger.warn("🕒 Access token expired", { token: token.substring(0, 20) + "..." });
        throw new Error("Token expired");
      }
      if (error instanceof jwt.JsonWebTokenError) {
        logger.warn("❌ Invalid access token", { token: token.substring(0, 20) + "..." });
        throw new Error("Invalid token");
      }
      throw new Error("Token verification failed");
    }
  }

  /**
   * Verify refresh token
   */
  static verifyRefreshToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, config.jwt.refreshSecret as string, {
        issuer: "auth-service",
        audience: "auth-service",
      }) as JWTPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error("Refresh token expired");
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new Error("Invalid refresh token");
      }
      throw new Error("Token verification failed");
    }
  }

  /**
   * Extract token from Authorization header
   */
  static extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader) return null;
    const parts = authHeader.split(" ");
    return parts.length === 2 && parts[0] === "Bearer" ? parts[1] : null;
  }

  /**
   * Get expiration timestamp of a token
   */
  static getTokenExpiration(token: string): number | null {
    try {
      const decoded = jwt.decode(token) as JWTPayload;
      return decoded.exp || null;
    } catch {
      return null;
    }
  }
}
