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
exports.AuthService = void 0;
var axios_1 = require("axios");
var API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';
// Create axios instance with default config
var api = axios_1.default.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    withCredentials: true, // Important for cookies
    headers: {
        'Content-Type': 'application/json',
    },
});
// Response interceptor to handle common errors
api.interceptors.response.use(function (response) { return response; }, function (error) {
    var _a;
    // Handle 401 errors (token expired)
    if (((_a = error.response) === null || _a === void 0 ? void 0 : _a.status) === 401) {
        // Clear local storage and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
    }
    return Promise.reject(error);
});
// Request interceptor to add auth token
api.interceptors.request.use(function (config) {
    var token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = "Bearer ".concat(token);
    }
    return config;
});
var AuthService = /** @class */ (function () {
    function AuthService() {
    }
    /**
     * Login user with email and password
     */
    AuthService.login = function (credentials) {
        return __awaiter(this, void 0, void 0, function () {
            var response, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, api.post('/auth/login', credentials)];
                    case 1:
                        response = _a.sent();
                        if (response.data.success && response.data.data) {
                            // Store access token and user data
                            localStorage.setItem('accessToken', response.data.data.accessToken);
                            localStorage.setItem('user', JSON.stringify(response.data.data.user));
                        }
                        return [2 /*return*/, response.data];
                    case 2:
                        error_1 = _a.sent();
                        if (axios_1.default.isAxiosError(error_1) && error_1.response) {
                            return [2 /*return*/, error_1.response.data];
                        }
                        return [2 /*return*/, {
                                success: false,
                                message: 'Network error. Please try again.',
                                errorCode: 'NETWORK_ERROR'
                            }];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Register new user
     */
    AuthService.register = function (userData) {
        return __awaiter(this, void 0, void 0, function () {
            var response, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, api.post('/auth/register', userData)];
                    case 1:
                        response = _a.sent();
                        if (response.data.success && response.data.data) {
                            // Store access token and user data
                            localStorage.setItem('accessToken', response.data.data.accessToken);
                            localStorage.setItem('user', JSON.stringify(response.data.data.user));
                        }
                        return [2 /*return*/, response.data];
                    case 2:
                        error_2 = _a.sent();
                        if (axios_1.default.isAxiosError(error_2) && error_2.response) {
                            return [2 /*return*/, error_2.response.data];
                        }
                        return [2 /*return*/, {
                                success: false,
                                message: 'Network error. Please try again.',
                                errorCode: 'NETWORK_ERROR'
                            }];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Logout user
     */
    AuthService.logout = function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, 3, 4]);
                        return [4 /*yield*/, api.post('/auth/logout')];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 2:
                        error_3 = _a.sent();
                        console.error('Logout error:', error_3);
                        return [3 /*break*/, 4];
                    case 3:
                        // Always clear local storage
                        localStorage.removeItem('accessToken');
                        localStorage.removeItem('user');
                        return [7 /*endfinally*/];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get current user profile
     */
    AuthService.getProfile = function () {
        return __awaiter(this, void 0, void 0, function () {
            var response, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, api.get('/auth/me')];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                    case 2:
                        error_4 = _a.sent();
                        if (axios_1.default.isAxiosError(error_4) && error_4.response) {
                            return [2 /*return*/, error_4.response.data];
                        }
                        return [2 /*return*/, {
                                success: false,
                                message: 'Failed to fetch profile'
                            }];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Refresh access token
     */
    AuthService.refreshToken = function () {
        return __awaiter(this, void 0, void 0, function () {
            var response, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, api.post('/auth/refresh')];
                    case 1:
                        response = _a.sent();
                        if (response.data.success && response.data.data) {
                            localStorage.setItem('accessToken', response.data.data.accessToken);
                            localStorage.setItem('user', JSON.stringify(response.data.data.user));
                        }
                        return [2 /*return*/, response.data];
                    case 2:
                        error_5 = _a.sent();
                        // If refresh fails, clear storage and redirect to login
                        localStorage.removeItem('accessToken');
                        localStorage.removeItem('user');
                        if (axios_1.default.isAxiosError(error_5) && error_5.response) {
                            return [2 /*return*/, error_5.response.data];
                        }
                        return [2 /*return*/, {
                                success: false,
                                message: 'Session expired. Please login again.',
                                errorCode: 'REFRESH_FAILED'
                            }];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get stored user data
     */
    AuthService.getStoredUser = function () {
        try {
            var userData = localStorage.getItem('user');
            return userData ? JSON.parse(userData) : null;
        }
        catch (_a) {
            return null;
        }
    };
    /**
     * Get stored access token
     */
    AuthService.getStoredToken = function () {
        return localStorage.getItem('accessToken');
    };
    /**
     * Check if user is authenticated
     */
    AuthService.isAuthenticated = function () {
        var token = this.getStoredToken();
        var user = this.getStoredUser();
        return !!(token && user);
    };
    return AuthService;
}());
exports.AuthService = AuthService;
