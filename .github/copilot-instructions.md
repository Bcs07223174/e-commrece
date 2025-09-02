# Auth Service - Production-Grade MERN Authentication Microservice

## Project Overview
This is a production-grade authentication microservice for a multi-tenant SaaS e-commerce platform built with:
- Node.js + Express.js (Backend)
- MongoDB with Mongoose ODM
- JWT Authentication (Access + Refresh tokens)
- React Frontend
- Docker containerization
- Security best practices

## Key Features
- User registration/login with email/password
- Multi-tenant architecture with tenantId
- JWT access tokens (15m) + refresh tokens (7d)
- Password hashing with bcrypt (12 salt rounds)
- Rate limiting and input validation
- Secure logout with token blacklisting
- Production-ready error handling

## Development Notes
- All environment variables must be validated at startup
- Security-first approach with comprehensive input validation
- Modular structure with clean separation of concerns
- Comprehensive error handling and logging
- Docker-ready with multi-stage builds
