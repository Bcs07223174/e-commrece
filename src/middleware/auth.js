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
exports.validateTenantAccess = exports.requireRole = exports.verifyJWT = void 0;
var jwtService_js_1 = require("../services/jwtService.js");
var config_js_1 = require("../utils/config.js");
/**
 * Middleware to verify JWT access tokens and authenticate requests
 * Adds user information to the request object for use in protected routes
 */
var verifyJWT = function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
    var authHeader, token, decoded, errorMessage;
    return __generator(this, function (_a) {
        try {
            authHeader = req.headers.authorization;
            token = jwtService_js_1.JWTService.extractTokenFromHeader(authHeader);
            if (!token) {
                config_js_1.logger.warn('❌ No token provided in request', {
                    ip: req.ip,
                    userAgent: req.get('User-Agent'),
                    path: req.path
                });
                res.status(401).json({
                    success: false,
                    message: 'Access token is required',
                    errorCode: 'AUTH_001'
                });
                return [2 /*return*/];
            }
            decoded = jwtService_js_1.JWTService.verifyAccessToken(token);
            // Add user information to request object
            req.user = {
                id: decoded.id,
                email: decoded.email,
                role: decoded.role,
                tenantId: decoded.tenantId
            };
            config_js_1.logger.info('✅ Token verified successfully', {
                userId: decoded.id,
                email: decoded.email,
                path: req.path
            });
            next();
        }
        catch (error) {
            errorMessage = error.message;
            // Handle specific JWT errors with appropriate responses
            if (errorMessage === 'Token expired') {
                config_js_1.logger.warn('🕒 Token expired in request', {
                    ip: req.ip,
                    path: req.path
                });
                res.status(401).json({
                    success: false,
                    message: 'Access token has expired',
                    errorCode: 'AUTH_002'
                });
                return [2 /*return*/];
            }
            if (errorMessage === 'Invalid token') {
                config_js_1.logger.warn('❌ Invalid token in request', {
                    ip: req.ip,
                    path: req.path
                });
                res.status(401).json({
                    success: false,
                    message: 'Invalid access token',
                    errorCode: 'AUTH_003'
                });
                return [2 /*return*/];
            }
            // Generic token verification error
            config_js_1.logger.error('❌ Token verification failed', {
                error: errorMessage,
                ip: req.ip,
                path: req.path
            });
            res.status(401).json({
                success: false,
                message: 'Token verification failed',
                errorCode: 'AUTH_004'
            });
        }
        return [2 /*return*/];
    });
}); };
exports.verifyJWT = verifyJWT;
/**
 * Middleware to check user roles for authorization
 * Use after verifyJWT middleware
 */
var requireRole = function (allowedRoles) {
    return function (req, res, next) {
        if (!req.user) {
            config_js_1.logger.error('❌ Role check called without user authentication');
            res.status(401).json({
                success: false,
                message: 'Authentication required',
                errorCode: 'AUTH_005'
            });
            return;
        }
        if (!allowedRoles.includes(req.user.role)) {
            config_js_1.logger.warn('❌ Insufficient permissions', {
                userId: req.user.id,
                userRole: req.user.role,
                requiredRoles: allowedRoles,
                path: req.path
            });
            res.status(403).json({
                success: false,
                message: 'Insufficient permissions',
                errorCode: 'AUTH_006'
            });
            return;
        }
        config_js_1.logger.info('✅ Role authorization successful', {
            userId: req.user.id,
            role: req.user.role,
            path: req.path
        });
        next();
    };
};
exports.requireRole = requireRole;
/**
 * Middleware to validate tenant access
 * Ensures users can only access data from their own tenant
 */
var validateTenantAccess = function (req, res, next) {
    if (!req.user) {
        config_js_1.logger.error('❌ Tenant validation called without user authentication');
        res.status(401).json({
            success: false,
            message: 'Authentication required',
            errorCode: 'AUTH_007'
        });
        return;
    }
    // Extract tenantId from request params or body
    var requestTenantId = req.params.tenantId || req.body.tenantId;
    if (requestTenantId && requestTenantId !== req.user.tenantId) {
        config_js_1.logger.warn('❌ Tenant access violation attempt', {
            userId: req.user.id,
            userTenantId: req.user.tenantId,
            requestedTenantId: requestTenantId,
            path: req.path
        });
        res.status(403).json({
            success: false,
            message: 'Access denied: Invalid tenant',
            errorCode: 'AUTH_008'
        });
        return;
    }
    next();
};
exports.validateTenantAccess = validateTenantAccess;
