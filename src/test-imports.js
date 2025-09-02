// Simple test to check what's failing
console.log('🔍 Testing basic imports...');
try {
    console.log('📦 Loading dotenv...');
    var dotenv = await Promise.resolve().then(function () { return require('dotenv'); });
    dotenv.config();
    console.log('✅ dotenv loaded');
    console.log('📦 Loading express...');
    var express = await Promise.resolve().then(function () { return require('express'); });
    console.log('✅ express loaded');
    console.log('📦 Loading winston...');
    var winston = await Promise.resolve().then(function () { return require('winston'); });
    console.log('✅ winston loaded');
    console.log('📦 Loading config...');
    var _a = await Promise.resolve().then(function () { return require('./utils/config.js'); }), logger = _a.logger, validateEnvironment = _a.validateEnvironment;
    console.log('✅ config loaded');
    console.log('🔍 Testing environment validation...');
    validateEnvironment();
    console.log('✅ environment validation passed');
    console.log('🎉 All basic imports successful!');
}
catch (error) {
    console.error('❌ Import failed:', error);
    if (error instanceof Error) {
        console.error('📍 Error message:', error.message);
        console.error('📍 Stack trace:', error.stack);
    }
    process.exit(1);
}
