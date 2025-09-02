"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
var mongoose_1 = require("mongoose");
var index_js_1 = require("../types/index.js");
/**
 * User Schema for MongoDB with Mongoose
 * Includes validation, indexing, and security best practices
 */
var userSchema = new mongoose_1.Schema({
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        validate: {
            validator: function (email) {
                // Enhanced email validation regex
                var emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                return emailRegex.test(email);
            },
            message: 'Please provide a valid email address'
        },
        index: true // Index for fast lookup during login
    },
    passwordHash: {
        type: String,
        required: [true, 'Password hash is required'],
        minlength: [60, 'Password hash seems invalid'], // bcrypt hashes are 60 chars
        select: false // Never include in queries by default for security
    },
    role: {
        type: String,
        enum: Object.values(index_js_1.UserRole),
        default: index_js_1.UserRole.CUSTOMER,
        required: true
    },
    refreshToken: {
        type: String,
        default: null,
        select: false // Never include in queries by default
    },
    tenantId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Tenant',
        required: [true, 'Tenant ID is required'],
        index: true // Index for multi-tenant queries
    }
}, {
    timestamps: true, // Automatically add createdAt and updatedAt
    versionKey: false // Remove __v field
});
/**
 * Compound index for efficient multi-tenant queries
 * Ensures fast lookups by email within a tenant
 */
userSchema.index({ email: 1, tenantId: 1 }, { unique: true });
/**
 * Pre-save middleware to ensure password is never stored in plain text
 * This is a safety net - passwords should already be hashed in controllers
 */
userSchema.pre('save', function (next) {
    // Check if password field exists (it shouldn't after proper hashing)
    if (this.password) {
        return next(new Error('❌ SECURITY ERROR: Plain text password detected. Use passwordHash instead.'));
    }
    next();
});
/**
 * Instance method to safely return user data (without sensitive fields)
 * Used in API responses to avoid leaking sensitive information
 */
userSchema.methods.toSafeObject = function () {
    var userObject = this.toObject();
    delete userObject.passwordHash;
    delete userObject.refreshToken;
    return {
        id: userObject._id,
        email: userObject.email,
        role: userObject.role,
        tenantId: userObject.tenantId,
        createdAt: userObject.createdAt,
        updatedAt: userObject.updatedAt
    };
};
/**
 * Static method to find user by email with password hash
 * Used during login to verify credentials
 */
userSchema.statics.findByEmailWithPassword = function (email, tenantId) {
    var query = { email: email.toLowerCase() };
    if (tenantId) {
        query.tenantId = tenantId;
    }
    return this.findOne(query).select('+passwordHash +refreshToken');
};
/**
 * Static method to find user by refresh token
 * Used during token refresh to validate the refresh token
 */
userSchema.statics.findByRefreshToken = function (refreshToken) {
    return this.findOne({ refreshToken: refreshToken }).select('+refreshToken');
};
exports.User = mongoose_1.default.model('User', userSchema);
