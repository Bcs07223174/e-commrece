"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var authController_1 = require("../controllers/authController");
var auth_1 = require("../middleware/auth");
var errorHandler_1 = require("../middleware/errorHandler");
var rateLimiter_1 = require("../middleware/rateLimiter");
var validation_1 = require("../middleware/validation");
var index_1 = require("../types/index");

var router = (0, express_1.Router)();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 * @rateLimit 5 requests per 15 minutes
 */
router.post('/register', 
    rateLimiter_1.authRateLimit, 
    validation_1.validateRegistration, 
    errorHandler_1.handleValidationErrors, 
    (0, errorHandler_1.asyncHandler)(authController_1.AuthController.register)
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 * @rateLimit 5 requests per 15 minutes
 */
router.post('/login', 
    rateLimiter_1.authRateLimit, 
    validation_1.validateLogin, 
    errorHandler_1.handleValidationErrors, 
    (0, errorHandler_1.asyncHandler)(authController_1.AuthController.login)
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public (requires refresh token cookie)
 * @rateLimit 5 requests per 15 minutes
 */
router.post('/refresh', 
    rateLimiter_1.authRateLimit, 
    (0, errorHandler_1.asyncHandler)(authController_1.AuthController.refresh)
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user and invalidate refresh token
 * @access  Protected
 */
router.post('/logout', 
    auth_1.verifyJWT, 
    (0, errorHandler_1.asyncHandler)(authController_1.AuthController.logout)
);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Protected
 */
router.get('/me', 
    auth_1.verifyJWT, 
    (0, errorHandler_1.asyncHandler)(authController_1.AuthController.getProfile)
);

/**
 * @route   GET /api/auth/admin/test
 * @desc    Test endpoint for admin role verification
 * @access  Protected (Admin only)
 */
router.get('/admin/test', 
    auth_1.verifyJWT, 
    (0, auth_1.requireRole)([index_1.UserRole.ADMIN]), 
    function (req, res) {
        res.json({
            success: true,
            message: 'Admin access granted',
            data: {
                user: req.user,
                timestamp: new Date().toISOString()
            }
        });
    }
);

// Fix: Change from exports.default to module.exports
module.exports = router;    