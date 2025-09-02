"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = exports.notFoundHandler = exports.errorHandler = exports.handleValidationErrors = void 0;
var express_validator_1 = require("express-validator");
var config_js_1 = require("../utils/config.js");
/**
 * Middleware to handle validation errors from express-validator
 * Returns a standardized error response with detailed validation messages
 */
var handleValidationErrors = function (req, res, next) {
    var errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        var validationErrors = errors.array().map(function (error) { return ({
            field: 'path' in error ? error.path : 'unknown',
            message: error.msg,
            value: 'value' in error ? error.value : undefined
        }); });
        config_js_1.logger.warn('❌ Validation errors in request', {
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
exports.handleValidationErrors = handleValidationErrors;
/**
 * Global error handling middleware
 * Catches all unhandled errors and returns appropriate responses
 */
var errorHandler = function (error, req, res, next) {
    config_js_1.logger.error('❌ Unhandled error occurred', {
        error: error.message,
        stack: error.stack,
        path: req.path,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });
    // Mongoose validation error
    if (error.name === 'ValidationError') {
        var validationErrors = Object.values(error.errors).map(function (err) { return ({
            field: err.path,
            message: err.message,
            value: err.value
        }); });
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
        var field = Object.keys(error.keyPattern)[0];
        res.status(409).json({
            success: false,
            message: "".concat(field, " already exists"),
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
exports.errorHandler = errorHandler;
/**
 * 404 Not Found handler
 * Should be placed after all routes
 */
var notFoundHandler = function (req, res) {
    config_js_1.logger.warn('❌ Route not found', {
        path: req.path,
        method: req.method,
        ip: req.ip
    });
    res.status(404).json({
        success: false,
        message: "Route ".concat(req.method, " ").concat(req.path, " not found"),
        errorCode: 'NOT_FOUND_001'
    });
};
exports.notFoundHandler = notFoundHandler;
/**
 * Async wrapper to catch errors in async route handlers
 * Use this to wrap async controllers to ensure errors are passed to error middleware
 */
var asyncHandler = function (fn) {
    return function (req, res, next) {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
