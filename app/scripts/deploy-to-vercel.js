#!/usr/bin/env node

/**
 * Deployment script for Vercel
 * This script helps set up the production database and import data
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Vercel Deployment Setup\n');

// Check if we're in the right directory
if (!fs.existsSync('package.json')) {
  console.error('❌ Please run this script from the app directory');
  process.exit(1);
}

console.log('📋 Step-by-Step Vercel Deployment Guide:\n');

console.log('1️⃣ SET UP PRODUCTION DATABASE:');
console.log('   • Go to https://neon.tech (recommended) or https://planetscale.com');
console.log('   • Create a new project/database');
console.log('   • Copy the connection string\n');

console.log('2️⃣ UPDATE PRISMA SCHEMA:');
console.log('   • Change provider from "sqlite" to "postgresql" in prisma/schema.prisma');
console.log('   • Or keep "sqlite" if using SQLite-compatible database\n');

console.log('3️⃣ SET UP VERCEL ENVIRONMENT VARIABLES:');
console.log('   • Install Vercel CLI: npm install -g vercel');
console.log('   • Link project: vercel link');
console.log('   • Add environment variables (see commands below)\n');

console.log('4️⃣ DEPLOY TO VERCEL:');
console.log('   • Run: vercel --prod');
console.log('   • Or push to your connected Git repository\n');

console.log('5️⃣ SET UP PRODUCTION DATABASE:');
console.log('   • After deployment, run database migrations');
console.log('   • Import your data\n');

console.log('🔧 Commands to run after Vercel deployment:\n');

console.log('# 1. Connect to your Vercel deployment');
console.log('vercel env pull .env.production');
console.log('');

console.log('# 2. Set up the database');
console.log('npx prisma migrate deploy');
console.log('npx prisma generate');
console.log('');

console.log('# 3. Import your data');
console.log('npm run import:accounts');
console.log('npm run seed:power-tools');
console.log('');

console.log('# 4. Verify deployment');
console.log('vercel logs --follow');
console.log('');

console.log('📊 Your current local data:');
console.log('• 114 accounts imported from CSV files');
console.log('• Power Tools with battle cards and scripts');
console.log('• Sales advisor with AI coaching');
console.log('• Commission tracking and reporting');
console.log('');

console.log('⚠️  Important Notes:');
console.log('• Update NEXTAUTH_URL to your Vercel domain');
console.log('• Generate a new NEXTAUTH_SECRET for production');
console.log('• Use production API keys (not development keys)');
console.log('• Set up proper CORS and security headers');
console.log('');

console.log('🎯 Next Steps:');
console.log('1. Set up your production database');
console.log('2. Run the environment variable commands from the previous script');
console.log('3. Deploy to Vercel');
console.log('4. Run the post-deployment commands above');
console.log('5. Your 114 accounts and all data will be available in production!');

