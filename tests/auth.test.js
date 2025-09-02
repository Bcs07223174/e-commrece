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
var globals_1 = require("@jest/globals");
var mongodb_memory_server_1 = require("mongodb-memory-server");
var mongoose_1 = require("mongoose");
var supertest_1 = require("supertest");
var server_js_1 = require("../src/server.js");
(0, globals_1.describe)('Auth Service Integration Tests', function () {
    var mongoServer;
    var app;
    (0, globals_1.beforeAll)(function () { return __awaiter(void 0, void 0, void 0, function () {
        var mongoUri, server;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, mongodb_memory_server_1.MongoMemoryServer.create()];
                case 1:
                    // Start in-memory MongoDB
                    mongoServer = _a.sent();
                    mongoUri = mongoServer.getUri();
                    // Set test environment variables
                    process.env.NODE_ENV = 'test';
                    process.env.MONGO_URI = mongoUri;
                    process.env.JWT_ACCESS_SECRET = 'test-access-secret-32-characters-long-for-testing-purposes';
                    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-32-characters-long-for-testing-purposes';
                    process.env.BCRYPT_SALT_ROUNDS = '4'; // Lower for faster tests
                    server = new server_js_1.default();
                    app = server.getApp();
                    // Connect to test database
                    return [4 /*yield*/, mongoose_1.default.connect(mongoUri)];
                case 2:
                    // Connect to test database
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
    (0, globals_1.afterAll)(function () { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, mongoose_1.default.disconnect()];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, mongoServer.stop()];
                case 2:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
    (0, globals_1.describe)('Health Check', function () {
        (0, globals_1.test)('GET /health should return 200', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(app)
                            .get('/health')
                            .expect(200)];
                    case 1:
                        response = _a.sent();
                        (0, globals_1.expect)(response.body.success).toBe(true);
                        (0, globals_1.expect)(response.body.data.status).toBe('healthy');
                        return [2 /*return*/];
                }
            });
        }); });
    });
    (0, globals_1.describe)('Authentication Endpoints', function () {
        var testUser = {
            email: 'test@example.com',
            password: 'TestPassword123!',
            tenantName: 'Test Company'
        };
        (0, globals_1.test)('POST /api/auth/register should create new user', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(app)
                            .post('/api/auth/register')
                            .send(testUser)
                            .expect(201)];
                    case 1:
                        response = _a.sent();
                        (0, globals_1.expect)(response.body.success).toBe(true);
                        (0, globals_1.expect)(response.body.data.user.email).toBe(testUser.email);
                        (0, globals_1.expect)(response.body.data.accessToken).toBeDefined();
                        return [2 /*return*/];
                }
            });
        }); });
        (0, globals_1.test)('POST /api/auth/login should authenticate user', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(app)
                            .post('/api/auth/login')
                            .send({
                            email: testUser.email,
                            password: testUser.password
                        })
                            .expect(200)];
                    case 1:
                        response = _a.sent();
                        (0, globals_1.expect)(response.body.success).toBe(true);
                        (0, globals_1.expect)(response.body.data.user.email).toBe(testUser.email);
                        (0, globals_1.expect)(response.body.data.accessToken).toBeDefined();
                        return [2 /*return*/];
                }
            });
        }); });
        (0, globals_1.test)('POST /api/auth/login with wrong password should fail', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(app)
                            .post('/api/auth/login')
                            .send({
                            email: testUser.email,
                            password: 'wrongpassword'
                        })
                            .expect(401)];
                    case 1:
                        response = _a.sent();
                        (0, globals_1.expect)(response.body.success).toBe(false);
                        (0, globals_1.expect)(response.body.errorCode).toBe('AUTH_013');
                        return [2 /*return*/];
                }
            });
        }); });
        (0, globals_1.test)('GET /api/auth/me should return user profile when authenticated', function () { return __awaiter(void 0, void 0, void 0, function () {
            var loginResponse, token, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(app)
                            .post('/api/auth/login')
                            .send({
                            email: testUser.email,
                            password: testUser.password
                        })];
                    case 1:
                        loginResponse = _a.sent();
                        token = loginResponse.body.data.accessToken;
                        return [4 /*yield*/, (0, supertest_1.default)(app)
                                .get('/api/auth/me')
                                .set('Authorization', "Bearer ".concat(token))
                                .expect(200)];
                    case 2:
                        response = _a.sent();
                        (0, globals_1.expect)(response.body.success).toBe(true);
                        (0, globals_1.expect)(response.body.data.email).toBe(testUser.email);
                        return [2 /*return*/];
                }
            });
        }); });
        (0, globals_1.test)('GET /api/auth/me without token should fail', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(app)
                            .get('/api/auth/me')
                            .expect(401)];
                    case 1:
                        response = _a.sent();
                        (0, globals_1.expect)(response.body.success).toBe(false);
                        (0, globals_1.expect)(response.body.errorCode).toBe('AUTH_001');
                        return [2 /*return*/];
                }
            });
        }); });
    });
    (0, globals_1.describe)('Validation', function () {
        (0, globals_1.test)('POST /api/auth/register with invalid email should fail', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(app)
                            .post('/api/auth/register')
                            .send({
                            email: 'invalid-email',
                            password: 'ValidPassword123!',
                            tenantName: 'Test Company'
                        })
                            .expect(400)];
                    case 1:
                        response = _a.sent();
                        (0, globals_1.expect)(response.body.success).toBe(false);
                        (0, globals_1.expect)(response.body.errorCode).toBe('VALIDATION_001');
                        return [2 /*return*/];
                }
            });
        }); });
        (0, globals_1.test)('POST /api/auth/register with weak password should fail', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(app)
                            .post('/api/auth/register')
                            .send({
                            email: 'newuser@example.com',
                            password: 'weak',
                            tenantName: 'Test Company'
                        })
                            .expect(400)];
                    case 1:
                        response = _a.sent();
                        (0, globals_1.expect)(response.body.success).toBe(false);
                        (0, globals_1.expect)(response.body.errorCode).toBe('VALIDATION_001');
                        return [2 /*return*/];
                }
            });
        }); });
    });
    (0, globals_1.describe)('Rate Limiting', function () {
        (0, globals_1.test)('Multiple rapid login attempts should be rate limited', function () { return __awaiter(void 0, void 0, void 0, function () {
            var loginData, requests, responses, rateLimitedResponses;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        loginData = {
                            email: 'ratelimit@test.com',
                            password: 'Password123!'
                        };
                        requests = Array(10).fill(null).map(function () {
                            return (0, supertest_1.default)(app)
                                .post('/api/auth/login')
                                .send(loginData);
                        });
                        return [4 /*yield*/, Promise.all(requests)];
                    case 1:
                        responses = _a.sent();
                        rateLimitedResponses = responses.filter(function (res) { return res.status === 429; });
                        (0, globals_1.expect)(rateLimitedResponses.length).toBeGreaterThan(0);
                        return [2 /*return*/];
                }
            });
        }); });
    });
});
