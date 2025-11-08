#!/usr/bin/env node

/**
 * Script to help set up the correct DATABASE_URL for Supabase
 */

console.log('🔧 Database URL Setup for Supabase\n');

console.log('📋 Current Status:');
console.log('• POSTGRES_URL: Empty');
console.log('• POSTGRES_PRISMA_URL: Empty');
console.log('• DATABASE_URL: Needs to be set\n');

console.log('🎯 Solution: Set up DATABASE_URL with correct format\n');

console.log('1️⃣ Get your Supabase database password:');
console.log('   • Go to: https://supabase.com/dashboard/project/tbvbgxfgadgdctsfjkmm');
console.log('   • Click Settings → Database');
console.log('   • Copy the database password\n');

console.log('2️⃣ Set up DATABASE_URL:');
console.log('   vercel env rm DATABASE_URL');
console.log('   vercel env add DATABASE_URL');
console.log('   // Paste: postgresql://postgres:[PASSWORD]@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres\n');

console.log('3️⃣ Alternative - Use the connection pooler:');
console.log('   postgresql://postgres.tbvbgxfgadgdctsfjkmm:[PASSWORD]@aws-0-us-west-1.pooler.supabase.com:6543/postgres\n');

console.log('4️⃣ After setting DATABASE_URL:');
console.log('   vercel env pull .env.production');
console.log('   npx prisma migrate deploy');
console.log('   npm run import:accounts');
console.log('   npm run seed:power-tools');
console.log('   vercel --prod\n');

console.log('💡 The key is getting the correct PostgreSQL connection string with your password!');
