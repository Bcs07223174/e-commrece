# Auth Service - Production-Grade MERN Authentication Microservice

## 🏗️ Architecture Overview

This is a production-ready authentication microservice for a multi-tenant SaaS e-commerce platform built with the MERN stack. The service implements security best practices, comprehensive error handling, and is designed for horizontal scalability.

### 🎯 Key Features

✅ **JWT Authentication** - Access tokens (15m) + Refresh tokens (7d)  
✅ **Multi-Tenant Architecture** - Tenant isolation with tenantId  
✅ **Security First** - bcrypt, rate limiting, input validation, CORS  
✅ **Production Ready** - Docker, logging, monitoring, graceful shutdown  
✅ **Type Safe** - Full TypeScript implementation  
✅ **Comprehensive Testing** - Unit + Integration tests with Jest  
✅ **Developer Experience** - Clear error messages, API documentation  

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 8+
- Docker and Docker Compose
- MongoDB (or use Docker Compose)

### 1. Clone and Setup

```bash
git clone <your-repo-url>
cd auth-service
npm install
```

### 2. Environment Configuration

Copy the example environment file and configure your secrets:

```bash
cp .env.example .env
```

**⚠️ CRITICAL:** Generate secure JWT secrets for production:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Update `.env` with your values:

```env
# Required - Generate secure secrets!
JWT_ACCESS_SECRET=your-64-character-random-string-here
JWT_REFRESH_SECRET=your-different-64-character-random-string-here

# Database
MONGO_URI=mongodb://localhost:27017/saas_auth

# Security
BCRYPT_SALT_ROUNDS=12
CORS_ORIGIN=http://localhost:3000
```

### 3. Development Mode

```bash
# Start with Docker Compose (recommended)
npm run docker:run

# OR start manually
npm run dev
```

### 4. Production Deployment

```bash
# Build and run with Docker
npm run docker:build
docker-compose up -d

# OR build and run manually
npm run build
npm start
```

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Rate Limit |
|--------|----------|-------------|------------|
| `POST` | `/api/auth/register` | Register new user | 5/15min |
| `POST` | `/api/auth/login` | Login user | 5/15min |
| `POST` | `/api/auth/refresh` | Refresh access token | 5/15min |
| `POST` | `/api/auth/logout` | Logout and invalidate tokens | None |
| `GET` | `/api/auth/me` | Get user profile | None |

### System

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check and status |
| `GET` | `/` | API information |

## 🔐 API Usage Examples

### Register New User

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@company.com",
    "password": "SecurePassword123!",
    "tenantName": "My Company"
  }'
```

### Login

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@company.com",
    "password": "SecurePassword123!"
  }'
```

### Access Protected Route

```bash
curl -X GET http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 🏢 Multi-Tenant Architecture

### Tenant Creation

When registering, you can either:

1. **Create new tenant** (for new organizations):
```json
{
  "email": "admin@newcompany.com",
  "password": "SecurePassword123!",
  "tenantName": "New Company Inc"
}
```

2. **Join existing tenant** (for team members):
```json
{
  "email": "employee@company.com",
  "password": "SecurePassword123!",
  "tenantId": "64f123abc456789def012345"
}
```

### Tenant Plans

- **Basic**: Basic analytics, customer support
- **Pro**: Basic + Advanced analytics, API access  
- **Enterprise**: Pro + Custom integrations, priority support

## 🛡️ Security Features

### Password Security
- Minimum 8 characters with complexity requirements
- bcrypt hashing with 12 salt rounds
- Protection against common weak passwords

### Token Security
- JWT with HS256 signing
- Short-lived access tokens (15 minutes)
- HTTP-only refresh token cookies
- Automatic token refresh flow

### Rate Limiting
- **Auth endpoints**: 5 requests/15 minutes
- **API endpoints**: 100 requests/15 minutes
- **Sensitive operations**: 3 requests/hour

### Additional Protections
- CORS configuration
- Helmet security headers
- Input validation and sanitization
- SQL/NoSQL injection prevention
- Request size limits

## 🧪 Testing

### Run Tests

```bash
# Unit and integration tests
npm test

# Watch mode for development
npm run test:watch

# Coverage report
npm test -- --coverage
```

### Test Structure

```
tests/
├── auth.test.ts          # Authentication flow tests
├── validation.test.ts    # Input validation tests
├── security.test.ts      # Security feature tests
└── setup.ts             # Test configuration
```

## 📊 Monitoring and Logging

### Health Check

```bash
curl http://localhost:4000/health
```

Returns:
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-15T10:30:00.000Z",
    "service": "auth-service",
    "version": "1.0.0",
    "environment": "production",
    "database": {
      "isConnected": true,
      "readyState": "connected"
    },
    "uptime": 3600
  }
}
```

### Logging

Logs are written to:
- `logs/error.log` - Error level and above
- `logs/combined.log` - All logs
- Console - Development mode

## 🐳 Docker Configuration

### Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f auth-service

# Stop services
docker-compose down
```

### Production

```yaml
# docker-compose.prod.yml
version: '3.8'
services:
  auth-service:
    build: .
    environment:
      NODE_ENV: production
      # ... your production env vars
```

## 🔧 Configuration Reference

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | No | `development` | Environment mode |
| `PORT` | No | `4000` | Server port |
| `MONGO_URI` | Yes | - | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Yes | - | JWT access token secret (64+ chars) |
| `JWT_REFRESH_SECRET` | Yes | - | JWT refresh token secret (64+ chars) |
| `BCRYPT_SALT_ROUNDS` | No | `12` | bcrypt salt rounds |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Allowed CORS origin |

### Database Indexes

The service automatically creates these indexes for performance:

```javascript
// Users collection
{ email: 1, tenantId: 1 }  // Unique compound index
{ tenantId: 1 }            // Tenant queries
{ refreshToken: 1 }        // Token lookups

// Tenants collection  
{ name: 1 }                // Unique tenant names
{ isActive: 1 }            // Active tenant filtering
```

## 🚨 Error Handling

### Error Response Format

```json
{
  "success": false,
  "message": "Human-readable error message",
  "errorCode": "ERROR_CODE_001",
  "errors": [                    // Validation errors only
    {
      "field": "email",
      "message": "Invalid email format",
      "value": "invalid-email"
    }
  ]
}
```

### Common Error Codes

| Code | Description | Status |
|------|-------------|--------|
| `AUTH_001` | No token provided | 401 |
| `AUTH_002` | Token expired | 401 |
| `AUTH_013` | Invalid credentials | 401 |
| `VALIDATION_001` | Input validation failed | 400 |
| `RATE_LIMIT_001` | Too many auth attempts | 429 |

## 🔄 Frontend Integration

### React Context Setup

```tsx
import { AuthService } from './services/authService';

const useAuth = () => {
  const [user, setUser] = useState(null);
  
  const login = async (email: string, password: string) => {
    const response = await AuthService.login({ email, password });
    if (response.success) {
      setUser(response.data.user);
    }
  };
  
  return { user, login };
};
```

### Axios Interceptor

```javascript
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## 📈 Performance Considerations

### Database
- Use MongoDB indexes for fast queries
- Connection pooling (10 connections default)
- Query timeout protection (30s)

### Security
- Rate limiting prevents brute force attacks
- Short token expiration reduces exposure
- Input validation prevents injection attacks

### Scalability
- Stateless JWT tokens (no server session storage)
- Horizontal scaling ready
- Database sharding support via tenant isolation

## 🛠️ Development Workflow

### Code Quality

```bash
# Linting
npm run lint
npm run lint:fix

# Type checking
npx tsc --noEmit

# Format code
npx prettier --write src/
```

### Git Hooks

```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "pre-push": "npm test"
    }
  }
}
```

## 🔮 Future Enhancements

### Planned Features
- [ ] OAuth2 integration (Google, GitHub, Microsoft)
- [ ] Multi-factor authentication (TOTP, SMS)
- [ ] Password reset via email
- [ ] Account lockout after failed attempts
- [ ] Session management dashboard
- [ ] Audit logging for security events

### Scalability Improvements
- [ ] Redis for refresh token storage
- [ ] Distributed rate limiting
- [ ] Database read replicas
- [ ] CDN for static assets

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

- Documentation: [API Docs](http://localhost:4000/api/docs)
- Issues: [GitHub Issues](https://github.com/your-repo/issues)
- Email: support@yourcompany.com

---

**⚠️ Security Notice**: This service handles sensitive authentication data. Always use HTTPS in production, regularly update dependencies, and follow security best practices. Never commit secrets to version control.
