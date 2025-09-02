import { Router } from 'express';
import { requireRole, verifyJWT } from '../middleware/auth';
import { asyncHandler, handleValidationErrors } from '../middleware/errorHandler';
import { authRateLimit } from '../middleware/rateLimiter';
import { validateLogin, validateRegistration } from '../middleware/validation';
import { UserRole } from '../types/index';
const { AuthController } = require('../controllers/authController');

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 * @rateLimit 5 requests per 15 minutes
 */
router.post(
  '/register',
  authRateLimit,
  validateRegistration,
  handleValidationErrors,
  asyncHandler(AuthController.register)
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 * @rateLimit 5 requests per 15 minutes
 */
router.post(
  '/login',
  authRateLimit,
  validateLogin,
  handleValidationErrors,
  asyncHandler(AuthController.login)
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public (requires refresh token cookie)
 * @rateLimit 5 requests per 15 minutes
 */
router.post(
  '/refresh',
  authRateLimit,
  asyncHandler(AuthController.refresh)
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user and invalidate refresh token
 * @access  Protected
 */
router.post(
  '/logout',
  verifyJWT,
  asyncHandler(AuthController.logout)
);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Protected
 */
router.get(
  '/me',
  verifyJWT,
  asyncHandler(AuthController.getProfile)
);

/**
 * @route   GET /api/auth/admin/test
 * @desc    Test endpoint for admin role verification
 * @access  Protected (Admin only)
 */
router.get(
  '/admin/test',
  verifyJWT,
  requireRole([UserRole.ADMIN]),
  (req, res) => {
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

// Export using both syntaxes to ensure compatibility
module.exports = router;
