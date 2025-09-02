"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateTenantUpdate = exports.validateTenantCreation = exports.validateEmailUpdate = exports.validatePasswordChange = exports.validateLogin = exports.validateRegistration = void 0;
var express_validator_1 = require("express-validator");
/**
 * Validation rules for user registration
 */
exports.validateRegistration = [
    (0, express_validator_1.body)('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    (0, express_validator_1.body)('password')
        .isLength({ min: 8, max: 128 })
        .withMessage('Password must be between 8 and 128 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/)
        .withMessage('Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'),
    (0, express_validator_1.body)('tenantName')
        .optional()
        .isLength({ min: 2, max: 100 })
        .trim()
        .withMessage('Tenant name must be between 2 and 100 characters'),
    (0, express_validator_1.body)('tenantId')
        .optional()
        .isMongoId()
        .withMessage('Invalid tenant ID format'),
    // Custom validation to ensure either tenantName or tenantId is provided
    (0, express_validator_1.body)().custom(function (value, _a) {
        var req = _a.req;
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
exports.validateLogin = [
    (0, express_validator_1.body)('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    (0, express_validator_1.body)('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ max: 128 })
        .withMessage('Password is too long')
];
/**
 * Validation rules for password change
 */
exports.validatePasswordChange = [
    (0, express_validator_1.body)('currentPassword')
        .notEmpty()
        .withMessage('Current password is required'),
    (0, express_validator_1.body)('newPassword')
        .isLength({ min: 8, max: 128 })
        .withMessage('New password must be between 8 and 128 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/)
        .withMessage('New password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'),
    (0, express_validator_1.body)('confirmPassword')
        .custom(function (value, _a) {
        var req = _a.req;
        if (value !== req.body.newPassword) {
            throw new Error('Password confirmation does not match new password');
        }
        return true;
    })
];
/**
 * Validation rules for email update
 */
exports.validateEmailUpdate = [
    (0, express_validator_1.body)('newEmail')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    (0, express_validator_1.body)('password')
        .notEmpty()
        .withMessage('Password is required for email change')
];
/**
 * Validation rules for tenant creation
 */
exports.validateTenantCreation = [
    (0, express_validator_1.body)('name')
        .isLength({ min: 2, max: 100 })
        .trim()
        .withMessage('Tenant name must be between 2 and 100 characters'),
    (0, express_validator_1.body)('plan')
        .optional()
        .isIn(['basic', 'pro', 'enterprise'])
        .withMessage('Plan must be one of: basic, pro, enterprise')
];
/**
 * Validation rules for tenant update
 */
exports.validateTenantUpdate = [
    (0, express_validator_1.body)('name')
        .optional()
        .isLength({ min: 2, max: 100 })
        .trim()
        .withMessage('Tenant name must be between 2 and 100 characters'),
    (0, express_validator_1.body)('plan')
        .optional()
        .isIn(['basic', 'pro', 'enterprise'])
        .withMessage('Plan must be one of: basic, pro, enterprise'),
    (0, express_validator_1.body)('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive must be a boolean')
];
