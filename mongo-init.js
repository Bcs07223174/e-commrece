// MongoDB initialization script
// Creates the application database and initial admin user

db = db.getSiblingDB('saas_auth');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'passwordHash', 'role', 'tenantId'],
      properties: {
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
          description: 'Must be a valid email address'
        },
        passwordHash: {
          bsonType: 'string',
          minLength: 60,
          description: 'Must be a bcrypt hash'
        },
        role: {
          bsonType: 'string',
          enum: ['customer', 'admin'],
          description: 'Must be a valid role'
        },
        tenantId: {
          bsonType: 'objectId',
          description: 'Must be a valid ObjectId'
        }
      }
    }
  }
});

db.createCollection('tenants', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'plan', 'isActive'],
      properties: {
        name: {
          bsonType: 'string',
          minLength: 2,
          maxLength: 100,
          description: 'Must be a string between 2 and 100 characters'
        },
        plan: {
          bsonType: 'string',
          enum: ['basic', 'pro', 'enterprise'],
          description: 'Must be a valid plan'
        },
        isActive: {
          bsonType: 'bool',
          description: 'Must be a boolean'
        }
      }
    }
  }
});

// Create indexes for performance
db.users.createIndex({ email: 1, tenantId: 1 }, { unique: true, name: 'email_tenant_unique' });
db.users.createIndex({ tenantId: 1 }, { name: 'tenant_index' });
db.users.createIndex({ refreshToken: 1 }, { sparse: true, name: 'refresh_token_index' });

db.tenants.createIndex({ name: 1 }, { unique: true, name: 'tenant_name_unique' });
db.tenants.createIndex({ isActive: 1 }, { name: 'active_tenants_index' });

// Create default admin tenant
const adminTenant = db.tenants.insertOne({
  name: 'System Admin',
  plan: 'enterprise',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
});

print('✅ Database initialized successfully');
print('📊 Collections created: users, tenants');
print('🔍 Indexes created for performance');
print('🏢 Default admin tenant created with ID:', adminTenant.insertedId);
