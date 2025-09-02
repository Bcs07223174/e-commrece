"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordService = void 0;
var bcryptjs_1 = require("bcryptjs");
var config_js_1 = require("../utils/config.js");
/**
 * Password Service for secure password hashing and verification
 * Uses bcrypt with configurable salt rounds for security
 */
var PasswordService = /** @class */ (function () {
    function PasswordService() {
    }
    /**
     * Hash a plain text password using bcrypt
     * Uses salt rounds from configuration (default: 12)
     */
    PasswordService.hashPassword = function (plainPassword) {
        return __awaiter(this, void 0, void 0, function () {
            var saltRounds, hashedPassword, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        // Validate password strength before hashing
                        this.validatePassword(plainPassword);
                        saltRounds = config_js_1.config.bcrypt.saltRounds;
                        return [4 /*yield*/, bcryptjs_1.default.hash(plainPassword, saltRounds)];
                    case 1:
                        hashedPassword = _a.sent();
                        config_js_1.logger.info('✅ Password hashed successfully', { saltRounds: saltRounds });
                        return [2 /*return*/, hashedPassword];
                    case 2:
                        error_1 = _a.sent();
                        config_js_1.logger.error('❌ Password hashing failed', { error: error_1.message });
                        throw error_1;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Verify a plain text password against a hashed password
     * Returns true if passwords match, false otherwise
     */
    PasswordService.verifyPassword = function (plainPassword, hashedPassword) {
        return __awaiter(this, void 0, void 0, function () {
            var isMatch, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, bcryptjs_1.default.compare(plainPassword, hashedPassword)];
                    case 1:
                        isMatch = _a.sent();
                        if (isMatch) {
                            config_js_1.logger.info('✅ Password verification successful');
                        }
                        else {
                            config_js_1.logger.warn('❌ Password verification failed - incorrect password');
                        }
                        return [2 /*return*/, isMatch];
                    case 2:
                        error_2 = _a.sent();
                        config_js_1.logger.error('❌ Password verification error', { error: error_2.message });
                        return [2 /*return*/, false];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Validate password strength and requirements
     * Enforces minimum security standards
     */
    PasswordService.validatePassword = function (password) {
        var errors = [];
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
        var commonPasswords = [
            'password', '123456', '123456789', 'qwerty', 'abc123',
            'password123', 'admin', 'letmein', 'welcome', 'monkey'
        ];
        if (commonPasswords.includes(password.toLowerCase())) {
            errors.push('Password is too common. Please choose a more secure password');
        }
        if (errors.length > 0) {
            var errorMessage = "Password validation failed: ".concat(errors.join(', '));
            config_js_1.logger.warn('❌ Password validation failed', { errors: errors });
            throw new Error(errorMessage);
        }
    };
    /**
     * Generate a random secure password
     * Useful for temporary passwords or password reset functionality
     */
    PasswordService.generateSecurePassword = function (length) {
        if (length === void 0) { length = 16; }
        var charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        var password = '';
        // Ensure at least one character from each required category
        password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]; // lowercase
        password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; // uppercase
        password += '0123456789'[Math.floor(Math.random() * 10)]; // number
        password += '!@#$%^&*'[Math.floor(Math.random() * 8)]; // special char
        // Fill the rest randomly
        for (var i = 4; i < length; i++) {
            password += charset[Math.floor(Math.random() * charset.length)];
        }
        // Shuffle the password to avoid predictable patterns
        return password.split('').sort(function () { return Math.random() - 0.5; }).join('');
    };
    /**
     * Check if a password hash is using the current salt rounds
     * Useful for rehashing passwords when security standards change
     */
    PasswordService.needsRehashing = function (hashedPassword) {
        try {
            var rounds = bcryptjs_1.default.getRounds(hashedPassword);
            return rounds < config_js_1.config.bcrypt.saltRounds;
        }
        catch (error) {
            config_js_1.logger.warn('❌ Could not determine hash rounds', { error: error.message });
            return true; // Assume rehashing is needed if we can't determine rounds
        }
    };
    return PasswordService;
}());
exports.PasswordService = PasswordService;
