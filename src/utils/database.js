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
exports.DatabaseConnection = void 0;
var mongoose_1 = require("mongoose");
var config_js_1 = require("./config.js");

/**
 * Database connection manager with retry logic and proper error handling
 */
var DatabaseConnection = /** @class */ (function () {
    function DatabaseConnection() {
    }
    /**
     * Connect to MongoDB with retry logic
     */
    DatabaseConnection.connect = function () {
        return __awaiter(this, void 0, void 0, function () {
            var options, error_1;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this.isConnected) {
                            config_js_1.logger.info('📊 Database already connected');
                            return [2 /*return*/];
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        options = {
                            maxPoolSize: parseInt(process.env.DB_MAX_CONNECTIONS || '10', 10),
                            serverSelectionTimeoutMS: parseInt(process.env.DB_TIMEOUT_MS || '30000', 10),
                            socketTimeoutMS: 45000,
                            // Removed deprecated options:
                            // bufferCommands: false,      // REMOVED
                            // bufferMaxEntries: 0,        // REMOVED
                        };
                        return [4 /*yield*/, mongoose_1.default.connect(config_js_1.config.mongoUri, options)];
                    case 2:
                        _a.sent();
                        this.isConnected = true;
                        this.connectionRetries = 0;
                        config_js_1.logger.info('✅ Database connected successfully', {
                            uri: config_js_1.config.mongoUri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'), // Hide credentials in logs
                            maxPoolSize: options.maxPoolSize,
                            timeout: options.serverSelectionTimeoutMS
                        });
                        // Set up event listeners
                        this.setupEventListeners();
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        this.isConnected = false;
                        this.connectionRetries++;
                        config_js_1.logger.error('❌ Database connection failed', {
                            error: error_1.message,
                            retries: this.connectionRetries,
                            maxRetries: this.MAX_RETRIES
                        });
                        if (this.connectionRetries < this.MAX_RETRIES) {
                            config_js_1.logger.info("\uD83D\uDD04 Retrying database connection in ".concat(this.RETRY_DELAY / 1000, " seconds..."));
                            setTimeout(function () { return _this.connect(); }, this.RETRY_DELAY);
                        }
                        else {
                            config_js_1.logger.error('💥 Max database connection retries exceeded. Exiting...');
                            process.exit(1);
                        }
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Disconnect from MongoDB
     */
    DatabaseConnection.disconnect = function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!this.isConnected) {
                            return [2 /*return*/];
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, mongoose_1.default.disconnect()];
                    case 2:
                        _a.sent();
                        this.isConnected = false;
                        config_js_1.logger.info('✅ Database disconnected successfully');
                        return [3 /*break*/, 4];
                    case 3:
                        error_2 = _a.sent();
                        config_js_1.logger.error('❌ Error disconnecting from database', {
                            error: error_2.message
                        });
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Set up mongoose event listeners
     */
    DatabaseConnection.setupEventListeners = function () {
        var _this = this;
        mongoose_1.default.connection.on('connected', function () {
            config_js_1.logger.info('📊 Mongoose connected to MongoDB');
        });
        mongoose_1.default.connection.on('error', function (error) {
            config_js_1.logger.error('❌ Mongoose connection error', { error: error.message });
            _this.isConnected = false;
        });
        mongoose_1.default.connection.on('disconnected', function () {
            config_js_1.logger.warn('⚠️ Mongoose disconnected from MongoDB');
            _this.isConnected = false;
        });
        mongoose_1.default.connection.on('reconnected', function () {
            config_js_1.logger.info('🔄 Mongoose reconnected to MongoDB');
            _this.isConnected = true;
        });
        // Handle process termination
        process.on('SIGINT', function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        config_js_1.logger.info('🛑 Received SIGINT. Closing database connection...');
                        return [4 /*yield*/, this.disconnect()];
                    case 1:
                        _a.sent();
                        process.exit(0);
                        return [2 /*return*/];
                }
            });
        }); });
        process.on('SIGTERM', function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        config_js_1.logger.info('🛑 Received SIGTERM. Closing database connection...');
                        return [4 /*yield*/, this.disconnect()];
                    case 1:
                        _a.sent();
                        process.exit(0);
                        return [2 /*return*/];
                }
            });
        }); });
    };
    /**
     * Check if database is connected
     */
    DatabaseConnection.isConnectedToDatabase = function () {
        return this.isConnected && mongoose_1.default.connection.readyState === 1;
    };
    /**
     * Get database connection status
     */
    DatabaseConnection.getConnectionStatus = function () {
        var readyStates = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting'
        };
        return {
            isConnected: this.isConnected,
            readyState: readyStates[mongoose_1.default.connection.readyState],
            host: mongoose_1.default.connection.host,
            name: mongoose_1.default.connection.name
        };
    };
    /**
     * Health check for database connection
     */
    DatabaseConnection.healthCheck = function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        if (!this.isConnectedToDatabase()) {
                            return [2 /*return*/, false];
                        }
                        if (!mongoose_1.default.connection.db) return [3 /*break*/, 2];
                        return [4 /*yield*/, mongoose_1.default.connection.db.admin().ping()];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2: return [2 /*return*/, true];
                    case 3:
                        error_3 = _a.sent();
                        config_js_1.logger.error('❌ Database health check failed', {
                            error: error_3.message
                        });
                        return [2 /*return*/, false];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    DatabaseConnection.isConnected = false;
    DatabaseConnection.connectionRetries = 0;
    DatabaseConnection.MAX_RETRIES = 5;
    DatabaseConnection.RETRY_DELAY = 5000; // 5 seconds
    return DatabaseConnection;
}());
exports.DatabaseConnection = DatabaseConnection;