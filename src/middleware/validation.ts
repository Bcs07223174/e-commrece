import { body } from 'express-validator';

/**
 * Validation rules for user registration
 */
export const validateRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'),
  
  body('tenantName')
    .optional()
    .isLength({ min: 2, max: 100 })
    .trim()
    .withMessage('Tenant name must be between 2 and 100 characters'),
  
  body('tenantId')
    .optional()
    .isMongoId()
    .withMessage('Invalid tenant ID format'),
  
  // Custom validation to ensure either tenantName or tenantId is provided
  body().custom((value, { req }) => {
    if (!req.body.tenantName && !req.body.tenantId) {
      throw new Error('Either tenantName or tenantId must be provided');
    }
    if (req.body.tenantName && req.body.tenantId) {
      throw new Error('Provide either tenantName or tenantId, not both');
    }
    return true;
  })
];

/**
 * Validation rules for user login
 */
export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ max: 128 })
    .withMessage('Password is too long')
];

/**
 * Validation rules for password change
 */
export const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  
  body('newPassword')
    .isLength({ min: 8, max: 128 })
    .withMessage('New password must be between 8 and 128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/)
    .withMessage('New password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'),
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match new password');
      }
      return true;
    })
];

/**
 * Validation rules for email update
 */
export const validateEmailUpdate = [
  body('newEmail')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required for email change')
];

/**
 * Validation rules for tenant creation
 */
export const validateTenantCreation = [
  body('name')
    .isLength({ min: 2, max: 100 })
    .trim()
    .withMessage('Tenant name must be between 2 and 100 characters'),
  
  body('plan')
    .optional()
    .isIn(['basic', 'pro', 'enterprise'])
    .withMessage('Plan must be one of: basic, pro, enterprise')
];

/**
 * Validation rules for tenant update
 */
export const validateTenantUpdate = [
  body('name')
    .optional()
    .isLength({ min: 2, max: 100 })
    .trim()
    .withMessage('Tenant name must be between 2 and 100 characters'),
  
  body('plan')
    .optional()
    .isIn(['basic', 'pro', 'enterprise'])
    .withMessage('Plan must be one of: basic, pro, enterprise'),
  
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
];
