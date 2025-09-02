"use strict";

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

// Import utilities and middleware
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");
const { apiRateLimit } = require("./middleware/rateLimiter");
const { config, validateEnvironment, logger } = require("./utils/config");
const { DatabaseConnection } = require("./utils/database");

// Import routes
const authRoutes = require("./routes/auth");

/**
 * Express Application Setup
 * Production-ready configuration with security, logging, and error handling
 */
class AuthServer {
  constructor() {
    this.app = express();
    this.port = config.port;

    // Validate environment variables first
    this.validateEnvironment();

    // Initialize middleware and routes
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  /**
   * Validate required environment variables
   */
  validateEnvironment() {
    try {
      validateEnvironment();
      logger.info("✅ Environment validation passed");
    } catch (error) {
      logger.error("❌ Environment validation failed", { error: error.message });
      process.exit(1);
    }
  }

  /**
   * Setup Express middleware
   */
  setupMiddleware() {
    this.app.set("trust proxy", 1);

    this.app.use(
      helmet({
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: [],
          },
        },
        hsts: {
          maxAge: 31536000,
          includeSubDomains: true,
          preload: true,
        },
      })
    );

    this.app.use(
      cors({
        origin: config.cors.origin,
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
        exposedHeaders: ["X-RateLimit-Limit", "X-RateLimit-Remaining"],
      })
    );

    this.app.use(express.json({ limit: "10mb", strict: true }));
    this.app.use(express.urlencoded({ extended: true, limit: "10mb" }));
    this.app.use(cookieParser());

    if (config.nodeEnv === "development") {
      this.app.use(morgan("dev"));
    } else {
      this.app.use(
        morgan("combined", {
          stream: {
            write: (message) => logger.info(message.trim()),
          },
        })
      );
    }

    this.app.use("/api/", apiRateLimit);
    logger.info("✅ Middleware setup completed");
  }

  /**
   * Setup application routes
   */
  setupRoutes() {
    this.app.get("/health", async (req, res) => {
      const dbHealth = await DatabaseConnection.healthCheck();
      const dbStatus = DatabaseConnection.getConnectionStatus();

      const healthData = {
        status: dbHealth ? "healthy" : "unhealthy",
        timestamp: new Date().toISOString(),
        service: "auth-service",
        version: process.env.npm_package_version || "1.0.0",
        environment: config.nodeEnv,
        database: dbStatus,
        uptime: process.uptime(),
      };

      if (dbHealth) {
        res.status(200).json({ success: true, data: healthData });
      } else {
        res.status(503).json({ success: false, data: healthData });
      }
    });

    this.app.use("/api/auth", authRoutes);

    this.app.get("/", (req, res) => {
      res.json({
        success: true,
        message: "Auth Service API",
        version: process.env.npm_package_version || "1.0.0",
        documentation: "/api/docs",
        health: "/health",
      });
    });

    logger.info("✅ Routes setup completed");
  }

  /**
   * Setup error handling
   */
  setupErrorHandling() {
    this.app.use(notFoundHandler);
    this.app.use(errorHandler);
    logger.info("✅ Error handling setup completed");
  }

  /**
   * Start the server
   */
  async start() {
    try {
      await DatabaseConnection.connect();

      const server = this.app.listen(this.port, () => {
        logger.info("🚀 Auth Service started successfully", {
          port: this.port,
          environment: config.nodeEnv,
          database: DatabaseConnection.getConnectionStatus(),
        });
      });

      const gracefulShutdown = async (signal) => {
        logger.info(`🛑 Received ${signal}. Starting graceful shutdown...`);
        server.close(async () => {
          logger.info("✅ HTTP server closed");
          try {
            await DatabaseConnection.disconnect();
            logger.info("✅ Database disconnected");
            process.exit(0);
          } catch (err) {
            logger.error("❌ Error during shutdown", { error: err.message });
            process.exit(1);
          }
        });
      };

      process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
      process.on("SIGINT", () => gracefulShutdown("SIGINT"));

      process.on("uncaughtException", (error) => {
        logger.error("💥 Uncaught Exception", {
          error: error.message,
          stack: error.stack,
        });
        process.exit(1);
      });

      process.on("unhandledRejection", (reason, promise) => {
        logger.error("💥 Unhandled Rejection", { reason, promise });
        process.exit(1);
      });
    } catch (err) {
      logger.error("❌ Failed to start server", { error: err.message });
      process.exit(1);
    }
  }

  /**
   * Get Express app instance (for testing)
   */
  getApp() {
    return this.app;
  }
}

// Start if run directly
if (require.main === module) {
  const server = new AuthServer();
  server.start().catch((error) => {
    console.error("💥 Failed to start server:", error);
    process.exit(1);
  });
}

module.exports = AuthServer;
