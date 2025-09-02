import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import AuthServer from '../src/server.js';

describe('Auth Service Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  let app: any;

  beforeAll(async () => {
    // Start in-memory MongoDB
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    // Set test environment variables
    process.env.NODE_ENV = 'test';
    process.env.MONGO_URI = mongoUri;
    process.env.JWT_ACCESS_SECRET = 'test-access-secret-32-characters-long-for-testing-purposes';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-32-characters-long-for-testing-purposes';
    process.env.BCRYPT_SALT_ROUNDS = '4'; // Lower for faster tests
    
    // Create server instance
    const server = new AuthServer();
    app = server.getApp();
    
    // Connect to test database
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  describe('Health Check', () => {
    test('GET /health should return 200', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('healthy');
    });
  });

  describe('Authentication Endpoints', () => {
    const testUser = {
      email: 'test@example.com',
      password: 'TestPassword123!',
      tenantName: 'Test Company'
    };

    test('POST /api/auth/register should create new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(testUser)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.body.data.accessToken).toBeDefined();
    });

    test('POST /api/auth/login should authenticate user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.body.data.accessToken).toBeDefined();
    });

    test('POST /api/auth/login with wrong password should fail', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('AUTH_013');
    });

    test('GET /api/auth/me should return user profile when authenticated', async () => {
      // First login to get token
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });

      const token = loginResponse.body.data.accessToken;

      // Then get profile
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(testUser.email);
    });

    test('GET /api/auth/me without token should fail', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('AUTH_001');
    });
  });

  describe('Validation', () => {
    test('POST /api/auth/register with invalid email should fail', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: 'ValidPassword123!',
          tenantName: 'Test Company'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('VALIDATION_001');
    });

    test('POST /api/auth/register with weak password should fail', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'newuser@example.com',
          password: 'weak',
          tenantName: 'Test Company'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('VALIDATION_001');
    });
  });

  describe('Rate Limiting', () => {
    test('Multiple rapid login attempts should be rate limited', async () => {
      const loginData = {
        email: 'ratelimit@test.com',
        password: 'Password123!'
      };

      // Make multiple requests rapidly (should exceed rate limit)
      const requests = Array(10).fill(null).map(() =>
        request(app)
          .post('/api/auth/login')
          .send(loginData)
      );

      const responses = await Promise.all(requests);
      
      // At least one should be rate limited
      const rateLimitedResponses = responses.filter(res => res.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });
  });
});
