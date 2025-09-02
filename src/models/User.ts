import mongoose, { Schema } from 'mongoose';
import { IUser, IUserModel, UserRole } from '../types/index';

/**
 * User Schema for MongoDB with Mongoose
 * Includes validation, indexing, and security best practices
 */
const userSchema = new Schema<IUser>({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(email: string) {
        // Enhanced email validation regex
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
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
    enum: Object.values(UserRole),
    default: UserRole.CUSTOMER,
    required: true
  },
  refreshToken: {
    type: String,
    default: null,
    select: false // Never include in queries by default
  },
  tenantId: {
    type: Schema.Types.ObjectId,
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
userSchema.pre('save', function(next) {
  // Check if password field exists (it shouldn't after proper hashing)
  if ((this as any).password) {
    return next(new Error('❌ SECURITY ERROR: Plain text password detected. Use passwordHash instead.'));
  }
  next();
});

/**
 * Instance method to safely return user data (without sensitive fields)
 * Used in API responses to avoid leaking sensitive information
 */
userSchema.methods.toSafeObject = function() {
  const userObject = this.toObject();
  delete userObject.passwordHash;
  delete userObject.refreshToken;
  return {
    id: userObject._id.toString(),
    email: userObject.email,
    role: userObject.role,
    tenantId: userObject.tenantId.toString(),
    createdAt: userObject.createdAt,
    updatedAt: userObject.updatedAt
  };
};

/**
 * Static method to find user by email with password hash
 * Used during login to verify credentials
 */
userSchema.statics.findByEmailWithPassword = function(email: string, tenantId?: string) {
  const query: any = { email: email.toLowerCase() };
  if (tenantId) {
    query.tenantId = tenantId;
  }
  return this.findOne(query).select('+passwordHash +refreshToken');
};

/**
 * Static method to find user by refresh token
 * Used during token refresh to validate the refresh token
 */
userSchema.statics.findByRefreshToken = function(refreshToken: string) {
  return this.findOne({ refreshToken }).select('+refreshToken');
};

export const User = mongoose.model<IUser, IUserModel>('User', userSchema);
