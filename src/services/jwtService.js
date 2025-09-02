"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JWTService = void 0;
var jsonwebtoken_1 = require("jsonwebtoken");
var config_js_1 = require("../utils/config.js");
/**
 * JWT Service for token generation and verification
 * Handles both access and refresh tokens with proper error handling
 */
var JWTService = /** @class */ (function () {
    function JWTService() {
    }
    /**
     * Generate access token with short expiration (15 minutes)
     * Contains user information for API authorization
     */
    JWTService.generateAccessToken = function (payload) {
        try {
            return jsonwebtoken_1.default.sign(payload, config_js_1.config.jwt.accessSecret, {
                expiresIn: config_js_1.config.jwt.accessExpiresIn,
                issuer: 'auth-service',
                audience: 'api-gateway'
            });
        }
        catch (error) {
            config_js_1.logger.error('❌ Failed to generate access token', { error: error, payload: __assign(__assign({}, payload), { email: '***' }) });
            throw new Error('Token generation failed');
        }
    };
    /**
     * Generate refresh token with long expiration (7 days)
     * Used to obtain new access tokens without re-authentication
     */
    JWTService.generateRefreshToken = function (payload) {
        try {
            return jsonwebtoken_1.default.sign(payload, config_js_1.config.jwt.refreshSecret, {
                expiresIn: config_js_1.config.jwt.refreshExpiresIn,
                issuer: 'auth-service',
                audience: 'auth-service'
            });
        }
        catch (error) {
            config_js_1.logger.error('❌ Failed to generate refresh token', { error: error, userId: payload.id });
            throw new Error('Token generation failed');
        }
    };
    /**
     * Verify access token and return decoded payload
     * Used by protected route middleware
     */
    JWTService.verifyAccessToken = function (token) {
        try {
            var decoded = jsonwebtoken_1.default.verify(token, config_js_1.config.jwt.accessSecret, {
                issuer: 'auth-service',
                audience: 'api-gateway'
            });
            return decoded;
        }
        catch (error) {
            if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
                config_js_1.logger.warn('🕒 Access token expired', { token: token.substring(0, 20) + '...' });
                throw new Error('Token expired');
            }
            if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
                config_js_1.logger.warn('❌ Invalid access token', { token: token.substring(0, 20) + '...' });
                throw new Error('Invalid token');
            }
            config_js_1.logger.error('❌ Access token verification failed', { error: error });
            throw new Error('Token verification failed');
        }
    };
    /**
     * Verify refresh token and return decoded payload
     * Used during token refresh process
     */
    JWTService.verifyRefreshToken = function (token) {
        try {
            var decoded = jsonwebtoken_1.default.verify(token, config_js_1.config.jwt.refreshSecret, {
                issuer: 'auth-service',
                audience: 'auth-service'
            });
            return decoded;
        }
        catch (error) {
            if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
                config_js_1.logger.warn('🕒 Refresh token expired', { token: token.substring(0, 20) + '...' });
                throw new Error('Refresh token expired');
            }
            if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
                config_js_1.logger.warn('❌ Invalid refresh token', { token: token.substring(0, 20) + '...' });
                throw new Error('Invalid refresh token');
            }
            config_js_1.logger.error('❌ Refresh token verification failed', { error: error });
            throw new Error('Token verification failed');
        }
    };
    /**
     * Extract token from Authorization header
     * Supports Bearer token format
     */
    JWTService.extractTokenFromHeader = function (authHeader) {
        if (!authHeader) {
            return null;
        }
        var parts = authHeader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return null;
        }
        return parts[1];
    };
    /**
     * Get token expiration time in seconds
     * Useful for setting cookie expiration
     */
    JWTService.getTokenExpiration = function (token) {
        try {
            var decoded = jsonwebtoken_1.default.decode(token);
            return decoded.exp || null;
        }
        catch (error) {
            config_js_1.logger.warn('❌ Failed to decode token for expiration', { error: error });
            return null;
        }
    };
    return JWTService;
}());
exports.JWTService = JWTService;
