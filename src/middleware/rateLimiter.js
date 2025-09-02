"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.strictRateLimit = exports.apiRateLimit = exports.authRateLimit = void 0;
var express_rate_limit_1 = require("express-rate-limit");
var config_js_1 = require("../utils/config.js");
/**
 * Rate limiting middleware for authentication endpoints
 * Prevents brute force attacks on login and registration
 */
exports.authRateLimit = (0, express_rate_limit_1.default)({
    windowMs: config_js_1.config.rateLimit.windowMs, // 15 minutes
    max: config_js_1.config.rateLimit.maxRequests, // 5 requests per window
    message: {
        success: false,
        message: 'Too many authentication attempts. Please try again in 15 minutes.',
        errorCode: 'RATE_LIMIT_001'
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    handler: function (req, res) {
        config_js_1.logger.warn('🚫 Rate limit exceeded for auth endpoint', {
            ip: req.ip,
            path: req.path,
            userAgent: req.get('User-Agent')
        });
        res.status(429).json({
            success: false,
            message: 'Too many authentication attempts. Please try again in 15 minutes.',
            errorCode: 'RATE_LIMIT_001'
        });
    },
    skip: function (req) {
        // Skip rate limiting for requests from localhost in development
        if (config_js_1.config.nodeEnv === 'development' && req.ip === '127.0.0.1') {
            return true;
        }
        return false;
    }
});
/**
 * General API rate limiting middleware
 * More lenient limits for general API usage
 */
exports.apiRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per window per IP
    message: {
        success: false,
        message: 'Too many API requests. Please try again later.',
        errorCode: 'RATE_LIMIT_002'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: function (req, res) {
        config_js_1.logger.warn('🚫 Rate limit exceeded for API endpoint', {
            ip: req.ip,
            path: req.path,
            userAgent: req.get('User-Agent')
        });
        res.status(429).json({
            success: false,
            message: 'Too many API requests. Please try again later.',
            errorCode: 'RATE_LIMIT_002'
        });
    }
});
/**
 * Strict rate limiting for sensitive operations
 * Used for password reset, account changes, etc.
 */
exports.strictRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // 3 requests per hour
    message: {
        success: false,
        message: 'Too many sensitive operation attempts. Please try again in 1 hour.',
        errorCode: 'RATE_LIMIT_003'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: function (req, res) {
        config_js_1.logger.warn('🚫 Strict rate limit exceeded', {
            ip: req.ip,
            path: req.path,
            userAgent: req.get('User-Agent')
        });
        res.status(429).json({
            success: false,
            message: 'Too many sensitive operation attempts. Please try again in 1 hour.',
            errorCode: 'RATE_LIMIT_003'
        });
    }
});
