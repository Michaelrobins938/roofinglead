#!/usr/bin/env node

/**
 * Script to help construct the correct Supabase DATABASE_URL
 */

console.log('🔗 Supabase DATABASE_URL Setup\n');

console.log('❌ Current (Wrong): https://tbvbgxfgadgdctsfjkmm.supabase.co');
console.log('✅ Correct format: postgresql://postgres:[PASSWORD]@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres\n');

console.log('📋 To get your database password:');
console.log('1. Go to: https://supabase.com/dashboard/project/tbvbgxfgadgdctsfjkmm');
console.log('2. Click Settings → Database');
console.log('3. Look for "Database password" or "Connection string"');
console.log('4. Copy the password\n');

console.log('🔧 Then run:');
console.log('vercel env rm DATABASE_URL');
console.log('vercel env add DATABASE_URL');
console.log('// Paste: postgresql://postgres:[YOUR_PASSWORD]@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres\n');

console.log('🎯 Alternative - Use Connection Pooler (easier):');
console.log('postgresql://postgres.tbvbgxfgadgdctsfjkmm:[PASSWORD]@aws-0-us-west-1.pooler.supabase.com:6543/postgres\n');

console.log('💡 The connection string should start with "postgresql://" not "https://"');

