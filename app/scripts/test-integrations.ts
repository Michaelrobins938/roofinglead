#!/usr/bin/env tsx

import { prisma } from '../src/lib/prisma';

async function testDatabaseConnection() {
  try {
    await prisma.$connect();
    console.log('✅ Database connection successful');
    
    // Test basic queries
    const userCount = await prisma.user.count();
    const accountCount = await prisma.account.count();
    const dealCount = await prisma.deal.count();
    
    console.log(`📊 Data counts:`);
    console.log(`   Users: ${userCount}`);
    console.log(`   Accounts: ${accountCount}`);
    console.log(`   Deals: ${dealCount}`);
    
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

async function testEnvironmentVariables() {
  const requiredVars = [
    'DATABASE_URL',
    'NEXTAUTH_SECRET',
    'NEXTAUTH_URL'
  ];
  
  const optionalVars = [
    'OPENAI_API_KEY',
    'RETELL_API_KEY',
    'TWILIO_ACCOUNT_SID',
    'TWILIO_AUTH_TOKEN',
    'CALCOM_API_KEY'
  ];
  
  console.log('🔧 Environment Variables:');
  
  let allRequired = true;
  requiredVars.forEach(varName => {
    if (process.env[varName]) {
      console.log(`   ✅ ${varName}: Set`);
    } else {
      console.log(`   ❌ ${varName}: Missing (REQUIRED)`);
      allRequired = false;
    }
  });
  
  optionalVars.forEach(varName => {
    if (process.env[varName]) {
      console.log(`   ✅ ${varName}: Set`);
    } else {
      console.log(`   ⚠️  ${varName}: Missing (Optional)`);
    }
  });
  
  return allRequired;
}

async function testAPIEndpoints() {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  const endpoints = [
    '/api/accounts',
    '/api/deals',
    '/api/payouts',
    '/api/commission-settings'
  ];
  
  console.log('🌐 Testing API Endpoints:');
  
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(`${baseUrl}${endpoint}`);
      if (response.ok) {
        const data = await response.json();
        console.log(`   ✅ ${endpoint}: ${response.status} (${data.success ? 'Success' : 'Data returned'})`);
      } else {
        console.log(`   ❌ ${endpoint}: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.log(`   ❌ ${endpoint}: Connection failed`);
    }
  }
}

async function main() {
  console.log('🧪 Integration Testing Starting...\n');
  
  // Test environment variables
  const envOk = await testEnvironmentVariables();
  console.log('');
  
  // Test database connection
  const dbOk = await testDatabaseConnection();
  console.log('');
  
  // Test API endpoints (only if server is running)
  try {
    await testAPIEndpoints();
  } catch (error) {
    console.log('⚠️  API endpoint testing skipped (server not running)');
  }
  
  console.log('\n📋 Summary:');
  console.log(`   Environment Variables: ${envOk ? '✅ All required set' : '❌ Missing required vars'}`);
  console.log(`   Database Connection: ${dbOk ? '✅ Connected' : '❌ Failed'}`);
  
  if (envOk && dbOk) {
    console.log('\n🎉 All core integrations are working!');
    console.log('\nNext steps:');
    console.log('1. Run: npm run import (to add real data)');
    console.log('2. Run: npm run dev (to start the server)');
    console.log('3. Visit: http://localhost:3000');
  } else {
    console.log('\n⚠️  Some integrations need attention. Check the errors above.');
  }
  
  await prisma.$disconnect();
}

main().catch(console.error);




