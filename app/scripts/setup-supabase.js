#!/usr/bin/env node

/**
 * Script to help set up Supabase database for Vercel deployment
 */

console.log('🚀 Supabase Database Setup for Vercel\n');

console.log('📋 Steps to complete:');
console.log('');

console.log('1️⃣ Get your Supabase connection string:');
console.log('   • Go to: https://supabase.com/dashboard');
console.log('   • Select your project: tbvbgxfgadgdctsfjkmm');
console.log('   • Go to Settings → Database');
console.log('   • Copy the "Connection string" (URI format)');
console.log('   • It should look like: postgresql://postgres:[password]@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres');
console.log('');

console.log('2️⃣ Add the DATABASE_URL to Vercel:');
console.log('   vercel env add DATABASE_URL');
console.log('   # Paste your connection string when prompted');
console.log('   # Select: Production, Preview, Development');
console.log('');

console.log('3️⃣ Set up the database schema:');
console.log('   vercel env pull .env.production');
console.log('   npx prisma migrate deploy');
console.log('   npx prisma generate');
console.log('');

console.log('4️⃣ Import your data:');
console.log('   npm run import:accounts');
console.log('   npm run seed:power-tools');
console.log('');

console.log('5️⃣ Redeploy to Vercel:');
console.log('   vercel --prod');
console.log('');

console.log('🎯 After completing these steps:');
console.log('   • Your Vercel deployment will have the same 72 accounts as local');
console.log('   • The call-queue page will show all accounts');
console.log('   • All filtering and functionality will work');
console.log('');

console.log('⚠️  Important Notes:');
console.log('   • Make sure to use the PostgreSQL connection string, not the API URL');
console.log('   • The connection string should start with "postgresql://"');
console.log('   • Don\'t share your database password publicly');
console.log('');

console.log('🔗 Your Supabase project: https://supabase.com/dashboard/project/tbvbgxfgadgdctsfjkmm');

