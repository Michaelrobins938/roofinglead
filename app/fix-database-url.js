#!/usr/bin/env node

/**
 * Script to fix the DATABASE_URL configuration for Supabase
 * 
 * The issue is that you're using the Supabase API URL for database connections
 * Instead of the PostgreSQL connection string
 */

console.log('🔧 Fixing DATABASE_URL Configuration...');
console.log('');

// Get the Supabase anon key from the environment file
const fs = require('fs');
const path = require('path');

// Read the .env.production file to get the anon key
const envPath = path.join(__dirname, '.env.production');
let anonKey = '';

try {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const anonKeyMatch = envContent.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY="([^"]+)"/);
  if (anonKeyMatch && anonKeyMatch[1]) {
    anonKey = anonKeyMatch[1];
  }
} catch (error) {
  console.log('⚠️  Could not read .env.production file');
  console.log('Please make sure the file exists and is readable');
  process.exit(1);
}

if (!anonKey) {
  console.log('❌ Could not find Supabase anon key in .env.production');
  console.log('Please check that NEXT_PUBLIC_SUPABASE_ANON_KEY is set');
  process.exit(1);
}

console.log('✅ Found Supabase anon key');
console.log('');

// Show the correct DATABASE_URL format
console.log('📋 Correct DATABASE_URL format:');
console.log('postgresql://postgres.[PROJECT_REF]:[PASSWORD]@[HOST]:[PORT]/[DATABASE]');
console.log('');

console.log('🔧 Your project details:');
console.log('- Project ref: tbvbgxfgadgdctsfjkmm');
console.log('- Database host: db.tbvbgxfgadgdctsfjkmm.supabase.co');
console.log('- Database port: 5432');
console.log('- Database name: postgres');
console.log('');

console.log('🔑 Your Supabase anon key:');
console.log(anonKey);
console.log('');

console.log('📝 To fix the issue:');
console.log('1. Get your database password from Supabase dashboard:');
console.log('   - Go to: https://supabase.com/dashboard/project/tbvbgxfgadgdctsfjkmm');
console.log('   - Click Settings → Database');
console.log('   - Copy your database password');
console.log('');
console.log('2. Update your DATABASE_URL in .env files:');
console.log('   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres"');
console.log('');
console.log('3. For connection pooling (recommended):');
console.log('   DATABASE_URL="postgresql://postgres.tbvbgxfgadgdctsfjkmm:YOUR_PASSWORD@aws-0-us-west-1.pooler.supabase.com:6543/postgres"');
console.log('');
console.log('4. After updating DATABASE_URL, restart your development server');
console.log('   npm run dev');
console.log('');
console.log('💡 Remember:');
console.log('- Never commit your database password to version control');
console.log('- Use environment variables for sensitive information');
console.log('- The DATABASE_URL should start with "postgresql://" not "https://"');