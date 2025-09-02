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
exports.AuthController = void 0;
var Tenant_js_1 = require("../models/Tenant.js");
var User_js_1 = require("../models/User.js");
var jwtService_js_1 = require("../services/jwtService.js");
var passwordService_js_1 = require("../services/passwordService.js");
var index_js_1 = require("../types/index.js");
var config_js_1 = require("../utils/config.js");
/**
 * Authentication Controller
 * Handles user registration, login, logout, and token refresh
 */
var AuthController = /** @class */ (function () {
    function AuthController() {
    }
    /**
     * Register a new user
     * Creates user account and optionally a new tenant
     */
    AuthController.register = function (req, res) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, email, password, tenantName, tenantId, existingUser, finalTenantId, newTenant, savedTenant, existingTenant, passwordHash, user, savedUser, tokenPayload, accessToken, refreshToken, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 10, , 11]);
                        _a = req.body, email = _a.email, password = _a.password, tenantName = _a.tenantName, tenantId = _a.tenantId;
                        return [4 /*yield*/, User_js_1.User.findOne({ email: email.toLowerCase() })];
                    case 1:
                        existingUser = _b.sent();
                        if (existingUser) {
                            config_js_1.logger.warn('❌ Registration attempt with existing email', { email: email });
                            res.status(409).json({
                                success: false,
                                message: 'Email already registered',
                                errorCode: 'AUTH_009'
                            });
                            return [2 /*return*/];
                        }
                        finalTenantId = void 0;
                        if (!tenantName) return [3 /*break*/, 3];
                        newTenant = new Tenant_js_1.Tenant({
                            name: tenantName,
                            plan: index_js_1.TenantPlan.BASIC,
                            isActive: true
                        });
                        return [4 /*yield*/, newTenant.save()];
                    case 2:
                        savedTenant = _b.sent();
                        finalTenantId = savedTenant._id.toString();
                        config_js_1.logger.info('✅ New tenant created', { tenantId: finalTenantId, tenantName: tenantName });
                        return [3 /*break*/, 6];
                    case 3:
                        if (!tenantId) return [3 /*break*/, 5];
                        return [4 /*yield*/, Tenant_js_1.Tenant.findById(tenantId)];
                    case 4:
                        existingTenant = _b.sent();
                        if (!existingTenant || !existingTenant.isActive) {
                            res.status(400).json({
                                success: false,
                                message: 'Invalid or inactive tenant',
                                errorCode: 'AUTH_010'
                            });
                            return [2 /*return*/];
                        }
                        finalTenantId = tenantId;
                        return [3 /*break*/, 6];
                    case 5:
                        res.status(400).json({
                            success: false,
                            message: 'Either tenantName or tenantId is required',
                            errorCode: 'AUTH_011'
                        });
                        return [2 /*return*/];
                    case 6: return [4 /*yield*/, passwordService_js_1.PasswordService.hashPassword(password)];
                    case 7:
                        passwordHash = _b.sent();
                        user = new User_js_1.User({
                            email: email.toLowerCase(),
                            passwordHash: passwordHash,
                            tenantId: finalTenantId
                        });
                        return [4 /*yield*/, user.save()];
                    case 8:
                        savedUser = _b.sent();
                        tokenPayload = {
                            id: savedUser._id.toString(),
                            email: savedUser.email,
                            role: savedUser.role,
                            tenantId: savedUser.tenantId.toString()
                        };
                        accessToken = jwtService_js_1.JWTService.generateAccessToken(tokenPayload);
                        refreshToken = jwtService_js_1.JWTService.generateRefreshToken(tokenPayload);
                        // Save refresh token to user
                        savedUser.refreshToken = refreshToken;
                        return [4 /*yield*/, savedUser.save()];
                    case 9:
                        _b.sent();
                        // Set refresh token as HTTP-only cookie
                        res.cookie('refreshToken', refreshToken, {
                            httpOnly: true,
                            secure: process.env.NODE_ENV === 'production',
                            sameSite: 'strict',
                            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
                        });
                        config_js_1.logger.info('✅ User registered successfully', {
                            userId: savedUser._id,
                            email: savedUser.email,
                            tenantId: finalTenantId
                        });
                        res.status(201).json({
                            success: true,
                            data: {
                                accessToken: accessToken,
                                user: savedUser.toSafeObject()
                            }
                        });
                        return [3 /*break*/, 11];
                    case 10:
                        error_1 = _b.sent();
                        config_js_1.logger.error('❌ Registration failed', {
                            error: error_1.message,
                            email: req.body.email
                        });
                        res.status(500).json({
                            success: false,
                            message: 'Registration failed',
                            errorCode: 'AUTH_012'
                        });
                        return [3 /*break*/, 11];
                    case 11: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Login user with email and password
     */
    AuthController.login = function (req, res) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, email, password, user, isPasswordValid, tenant, tokenPayload, accessToken, refreshToken, error_2;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 5, , 6]);
                        _a = req.body, email = _a.email, password = _a.password;
                        return [4 /*yield*/, User_js_1.User.findByEmailWithPassword(email.toLowerCase())];
                    case 1:
                        user = _b.sent();
                        if (!user) {
                            config_js_1.logger.warn('❌ Login attempt with non-existent email', { email: email });
                            res.status(401).json({
                                success: false,
                                message: 'Invalid credentials',
                                errorCode: 'AUTH_013'
                            });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, passwordService_js_1.PasswordService.verifyPassword(password, user.passwordHash)];
                    case 2:
                        isPasswordValid = _b.sent();
                        if (!isPasswordValid) {
                            config_js_1.logger.warn('❌ Login attempt with invalid password', {
                                userId: user._id,
                                email: user.email
                            });
                            res.status(401).json({
                                success: false,
                                message: 'Invalid credentials',
                                errorCode: 'AUTH_013'
                            });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, Tenant_js_1.Tenant.findById(user.tenantId)];
                    case 3:
                        tenant = _b.sent();
                        if (!tenant || !tenant.isActive) {
                            config_js_1.logger.warn('❌ Login attempt for inactive tenant', {
                                userId: user._id,
                                tenantId: user.tenantId
                            });
                            res.status(403).json({
                                success: false,
                                message: 'Account suspended. Please contact support.',
                                errorCode: 'AUTH_014'
                            });
                            return [2 /*return*/];
                        }
                        tokenPayload = {
                            id: user._id.toString(),
                            email: user.email,
                            role: user.role,
                            tenantId: user.tenantId.toString()
                        };
                        accessToken = jwtService_js_1.JWTService.generateAccessToken(tokenPayload);
                        refreshToken = jwtService_js_1.JWTService.generateRefreshToken(tokenPayload);
                        // Save refresh token to user
                        user.refreshToken = refreshToken;
                        return [4 /*yield*/, user.save()];
                    case 4:
                        _b.sent();
                        // Set refresh token as HTTP-only cookie
                        res.cookie('refreshToken', refreshToken, {
                            httpOnly: true,
                            secure: process.env.NODE_ENV === 'production',
                            sameSite: 'strict',
                            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
                        });
                        config_js_1.logger.info('✅ User logged in successfully', {
                            userId: user._id,
                            email: user.email
                        });
                        res.status(200).json({
                            success: true,
                            data: {
                                accessToken: accessToken,
                                user: user.toSafeObject()
                            }
                        });
                        return [3 /*break*/, 6];
                    case 5:
                        error_2 = _b.sent();
                        config_js_1.logger.error('❌ Login failed', {
                            error: error_2.message,
                            email: req.body.email
                        });
                        res.status(500).json({
                            success: false,
                            message: 'Login failed',
                            errorCode: 'AUTH_015'
                        });
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Refresh access token using refresh token
     */
    AuthController.refresh = function (req, res) {
        return __awaiter(this, void 0, void 0, function () {
            var refreshToken, decoded, user, tokenPayload, newAccessToken, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        refreshToken = req.cookies.refreshToken;
                        if (!refreshToken) {
                            res.status(401).json({
                                success: false,
                                message: 'Refresh token not provided',
                                errorCode: 'AUTH_016'
                            });
                            return [2 /*return*/];
                        }
                        decoded = void 0;
                        try {
                            decoded = jwtService_js_1.JWTService.verifyRefreshToken(refreshToken);
                        }
                        catch (error) {
                            config_js_1.logger.warn('❌ Invalid refresh token', { error: error.message });
                            res.status(401).json({
                                success: false,
                                message: 'Invalid refresh token',
                                errorCode: 'AUTH_017'
                            });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, User_js_1.User.findByRefreshToken(refreshToken)];
                    case 1:
                        user = _a.sent();
                        if (!user) {
                            config_js_1.logger.warn('❌ Refresh token not found in database', { userId: decoded.id });
                            res.status(401).json({
                                success: false,
                                message: 'Invalid refresh token',
                                errorCode: 'AUTH_018'
                            });
                            return [2 /*return*/];
                        }
                        tokenPayload = {
                            id: user._id.toString(),
                            email: user.email,
                            role: user.role,
                            tenantId: user.tenantId.toString()
                        };
                        newAccessToken = jwtService_js_1.JWTService.generateAccessToken(tokenPayload);
                        config_js_1.logger.info('✅ Access token refreshed', { userId: user._id });
                        res.status(200).json({
                            success: true,
                            data: {
                                accessToken: newAccessToken,
                                user: user.toSafeObject()
                            }
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_3 = _a.sent();
                        config_js_1.logger.error('❌ Token refresh failed', { error: error_3.message });
                        res.status(500).json({
                            success: false,
                            message: 'Token refresh failed',
                            errorCode: 'AUTH_019'
                        });
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Logout user and invalidate refresh token
     */
    AuthController.logout = function (req, res) {
        return __awaiter(this, void 0, void 0, function () {
            var refreshToken, userId, error_4;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 3, , 4]);
                        refreshToken = req.cookies.refreshToken;
                        if (!refreshToken) return [3 /*break*/, 2];
                        // Remove refresh token from database
                        return [4 /*yield*/, User_js_1.User.updateOne({ refreshToken: refreshToken }, { $unset: { refreshToken: 1 } })];
                    case 1:
                        // Remove refresh token from database
                        _b.sent();
                        _b.label = 2;
                    case 2:
                        // Clear refresh token cookie
                        res.clearCookie('refreshToken');
                        userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                        config_js_1.logger.info('✅ User logged out successfully', { userId: userId });
                        res.status(200).json({
                            success: true,
                            message: 'Logged out successfully'
                        });
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _b.sent();
                        config_js_1.logger.error('❌ Logout failed', { error: error_4.message });
                        res.status(500).json({
                            success: false,
                            message: 'Logout failed',
                            errorCode: 'AUTH_020'
                        });
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get current user profile
     */
    AuthController.getProfile = function (req, res) {
        return __awaiter(this, void 0, void 0, function () {
            var user, error_5;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        if (!req.user) {
                            res.status(401).json({
                                success: false,
                                message: 'Authentication required',
                                errorCode: 'AUTH_021'
                            });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, User_js_1.User.findById(req.user.id)];
                    case 1:
                        user = _b.sent();
                        if (!user) {
                            res.status(404).json({
                                success: false,
                                message: 'User not found',
                                errorCode: 'AUTH_022'
                            });
                            return [2 /*return*/];
                        }
                        res.status(200).json({
                            success: true,
                            data: user.toSafeObject()
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_5 = _b.sent();
                        config_js_1.logger.error('❌ Get profile failed', {
                            error: error_5.message,
                            userId: (_a = req.user) === null || _a === void 0 ? void 0 : _a.id
                        });
                        res.status(500).json({
                            success: false,
                            message: 'Failed to get profile',
                            errorCode: 'AUTH_023'
                        });
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    return AuthController;
}());
exports.AuthController = AuthController;
