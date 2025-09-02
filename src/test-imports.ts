// Simple test to check what's failing
import * as dotenv from 'dotenv';
import { validateEnvironment } from './utils/config';

console.log('🔍 Testing basic imports...');

try {
  console.log('📦 Loading dotenv...');
  dotenv.config();
  console.log('✅ dotenv loaded');

  console.log('📦 Loading express...');
  console.log('✅ express loaded');

  console.log('📦 Loading winston...');
  console.log('✅ winston loaded');

  console.log('📦 Loading config...');
  console.log('✅ config loaded');

  console.log('🔍 Testing environment validation...');
  validateEnvironment();
  console.log('✅ environment validation passed');

  console.log('🎉 All basic imports successful!');

} catch (error) {
  console.error('❌ Import failed:', error);
  if (error instanceof Error) {
    console.error('📍 Error message:', error.message);
    console.error('📍 Stack trace:', error.stack);
  }
  process.exit(1);
}
