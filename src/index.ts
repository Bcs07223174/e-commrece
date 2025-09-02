import * as dotenv from 'dotenv';
import AuthServer from './server';

// Load environment variables first
console.log('📁 Loading environment variables...');
dotenv.config();

console.log('🚀 Starting Auth Service...');
console.log('📍 Current working directory:', process.cwd());
console.log('🌍 NODE_ENV:', process.env.NODE_ENV);

// Better error handling for startup
async function startServer() {
  try {
    const server = new AuthServer();
    await server.start();
  } catch (error) {
    console.error('💥 Failed to start server:', error);
    if (error instanceof Error) {
      console.error('📍 Error message:', error.message);
      console.error('📍 Stack trace:', error.stack);
    }
    process.exit(1);
  }
}

startServer();
