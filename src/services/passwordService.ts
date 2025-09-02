import * as bcrypt from 'bcryptjs';
import { config, logger } from '../utils/config';

/**
 * Password Service for secure password hashing and verification
 * Uses bcrypt with configurable salt rounds for security
 */
export class PasswordService {
  /**
   * Hash a plain text password using bcrypt
   * Uses salt rounds from configuration (default: 12)
   */
  static async hashPassword(plainPassword: string): Promise<string> {
    try {
      // Validate password strength before hashing
      this.validatePassword(plainPassword);

      const saltRounds = config.bcrypt.saltRounds;
      const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);
      
      logger.info('✅ Password hashed successfully', { saltRounds });
      return hashedPassword;
    } catch (error) {
      logger.error('❌ Password hashing failed', { error: (error as Error).message });
      throw error;
    }
  }

  /**
   * Verify a plain text password against a hashed password
   * Returns true if passwords match, false otherwise
   */
  static async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    try {
      const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
      
      if (isMatch) {
        logger.info('✅ Password verification successful');
      } else {
        logger.warn('❌ Password verification failed - incorrect password');
      }
      
      return isMatch;
    } catch (error) {
      logger.error('❌ Password verification error', { error: (error as Error).message });
      return false;
    }
  }

  /**
   * Validate password strength and requirements
   * Enforces minimum security standards
   */
  static validatePassword(password: string): void {
    const errors: string[] = [];

    // Minimum length
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    // Maximum length (to prevent DoS attacks on bcrypt)
    if (password.length > 128) {
      errors.push('Password must be less than 128 characters long');
    }

    // Must contain at least one lowercase letter
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    // Must contain at least one uppercase letter
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    // Must contain at least one number
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    // Must contain at least one special character
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    // Check for common weak passwords
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123', 
      'password123', 'admin', 'letmein', 'welcome', 'monkey'
    ];
    
    if (commonPasswords.includes(password.toLowerCase())) {
      errors.push('Password is too common. Please choose a more secure password');
    }

    if (errors.length > 0) {
      const errorMessage = `Password validation failed: ${errors.join(', ')}`;
      logger.warn('❌ Password validation failed', { errors });
      throw new Error(errorMessage);
    }
  }

  /**
   * Generate a random secure password
   * Useful for temporary passwords or password reset functionality
   */
  static generateSecurePassword(length: number = 16): string {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    
    // Ensure at least one character from each required category
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]; // lowercase
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; // uppercase
    password += '0123456789'[Math.floor(Math.random() * 10)]; // number
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)]; // special char
    
    // Fill the rest randomly
    for (let i = 4; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }
    
    // Shuffle the password to avoid predictable patterns
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  /**
   * Check if a password hash is using the current salt rounds
   * Useful for rehashing passwords when security standards change
   */
  static needsRehashing(hashedPassword: string): boolean {
    try {
      const rounds = bcrypt.getRounds(hashedPassword);
      return rounds < config.bcrypt.saltRounds;
    } catch (error) {
      logger.warn('❌ Could not determine hash rounds', { error: (error as Error).message });
      return true; // Assume rehashing is needed if we can't determine rounds
    }
  }
}
