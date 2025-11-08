#!/usr/bin/env node

/**
 * Script to help fix the DATABASE_URL format
 */

console.log('🚨 DATABASE_URL Format Issue\n');

console.log('❌ Current (Wrong): https://tbvbgxfgadgdctsfjkmm.supabase.co');
console.log('✅ Required (Correct): postgresql://postgres:[PASSWORD]@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres\n');

console.log('🔧 Steps to fix:');
console.log('1. Get your database password from Supabase dashboard');
console.log('2. Run: vercel env rm DATABASE_URL');
console.log('3. Run: vercel env add DATABASE_URL');
console.log('4. Paste: postgresql://postgres:[YOUR_PASSWORD]@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres\n');

console.log('💡 The connection string MUST start with "postgresql://" not "https://"');
console.log('💡 You need the actual database password, not the API key\n');

console.log('🎯 Quick test - if you have the password, run:');
console.log('vercel env rm DATABASE_URL');
console.log('vercel env add DATABASE_URL');
console.log('// Then paste the postgresql:// connection string');

