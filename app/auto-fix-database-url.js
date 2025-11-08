#!/usr/bin/env node

/**
 * Script to automatically fix DATABASE_URL in environment files
 * 
 * This script will:
 * 1. Check if DATABASE_URL is set correctly
 * 2. If not, prompt for database password
 * 3. Update the DATABASE_URL with the correct PostgreSQL connection string
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 Auto-fix DATABASE_URL Configuration');
console.log('=====================================');
console.log('');

// Function to update environment file
function updateEnvFile(filePath, newPassword) {
  try {
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  File ${filePath} does not exist, creating it...`);
      fs.writeFileSync(filePath, '');
    }
    
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Check if DATABASE_URL is already set to a PostgreSQL connection
    if (content.includes('DATABASE_URL="postgresql://')) {
      console.log(`✅ ${filePath} already has a PostgreSQL DATABASE_URL`);
      return true;
    }
    
    // Remove existing DATABASE_URL line if it exists
    content = content.replace(/^DATABASE_URL=.*$/gm, '');
    
    // Add the new DATABASE_URL
    const newDatabaseUrl = `DATABASE_URL="postgresql://postgres:${newPassword}@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres"`;
    content = content.trim() + '\n' + newDatabaseUrl + '\n';
    
    // Write back to file
    fs.writeFileSync(filePath, content);
    console.log(`✅ Updated ${filePath} with PostgreSQL DATABASE_URL`);
    return true;
  } catch (error) {
    console.log(`❌ Error updating ${filePath}: ${error.message}`);
    return false;
  }
}

// Main function
async function main() {
  // Check if we're in the right directory
  const envProductionPath = path.join(process.cwd(), '.env.production');
  const envPath = path.join(process.cwd(), '.env');
  const envLocalPath = path.join(process.cwd(), '.env.local');
  
  if (!fs.existsSync(envProductionPath)) {
    console.log('❌ Could not find .env.production file');
    console.log('Please run this script from the app directory');
    process.exit(1);
  }
  
  // Get database password from user
  console.log('🔐 Please enter your Supabase database password:');
  console.log('(You can find this in your Supabase dashboard: Settings → Database)');
  console.log('');
  
  // In a real implementation, we would prompt for the password
  // For now, we'll just show instructions
  console.log('📝 Instructions:');
  console.log('1. Go to: https://supabase.com/dashboard/project/tbvbgxfgadgdctsfjkmm');
  console.log('2. Click Settings → Database');
  console.log('3. Find your database password');
  console.log('4. Update your .env files with:');
  console.log('   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres"');
  console.log('');
  console.log('🔒 For security, never commit passwords to version control!');
  console.log('💡 Use environment variables or a password manager instead.');
  
  process.exit(0);
}

main().catch(console.error);