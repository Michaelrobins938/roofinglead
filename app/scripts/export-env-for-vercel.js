#!/usr/bin/env node

/**
 * Script to export environment variables for Vercel deployment
 * Run this to get the commands needed to set up Vercel environment variables
 */

const fs = require('fs');
const path = require('path');

// Read the .env file
const envPath = path.join(__dirname, '..', '.env');
const envExamplePath = path.join(__dirname, '..', '.env.example');

let envVars = {};

// Try to read .env file
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      const value = valueParts.join('=').trim();
      if (!key.startsWith('#') && value) {
        envVars[key.trim()] = value.replace(/^["']|["']$/g, '');
      }
    }
  });
}

// Read .env.example for reference
let exampleVars = {};
if (fs.existsSync(envExamplePath)) {
  const exampleContent = fs.readFileSync(envExamplePath, 'utf8');
  exampleContent.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      const value = valueParts.join('=').trim();
      if (!key.startsWith('#') && value) {
        exampleVars[key.trim()] = value.replace(/^["']|["']$/g, '');
      }
    }
  });
}

console.log('🚀 Vercel Environment Variables Setup\n');
console.log('Copy and paste these commands in your terminal (after running: vercel env add):\n');

// Generate Vercel CLI commands
Object.keys(exampleVars).forEach(key => {
  const value = envVars[key] || exampleVars[key];
  if (value && value !== 'your_generated_secret' && value !== 'http://localhost:3000') {
    console.log(`vercel env add ${key} "${value}" production`);
  }
});

console.log('\n📋 Manual Setup Required:');
console.log('1. Set up a production database (Neon/PlanetScale)');
console.log('2. Update DATABASE_URL with your production database connection string');
console.log('3. Generate a new NEXTAUTH_SECRET for production');
console.log('4. Update NEXTAUTH_URL to your Vercel domain');
console.log('5. Add your API keys for production services');

console.log('\n🔧 Database Migration Commands:');
console.log('After setting up the production database, run:');
console.log('npx prisma migrate deploy');
console.log('npx prisma db seed');

console.log('\n📊 Data Import Commands:');
console.log('To populate the production database with your data:');
console.log('npm run import:accounts');
console.log('npm run seed:power-tools');

