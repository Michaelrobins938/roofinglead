#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');

async function checkDatabase() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔍 Checking database contents...\n');
    
    // Check accounts
    const accountCount = await prisma.account.count();
    console.log(`📊 Total accounts: ${accountCount}`);
    
    if (accountCount > 0) {
      const sampleAccounts = await prisma.account.findMany({
        take: 5,
        select: {
          id: true,
          name: true,
          phone: true,
          city: true,
          status: true,
          prospectTier: true
        }
      });
      
      console.log('\n📋 Sample accounts:');
      sampleAccounts.forEach((account, index) => {
        console.log(`${index + 1}. ${account.name} - ${account.phone} - ${account.status}`);
      });
    }
    
    // Check users
    const userCount = await prisma.user.count();
    console.log(`\n👥 Total users: ${userCount}`);
    
    // Check deals
    const dealCount = await prisma.deal.count();
    console.log(`💼 Total deals: ${dealCount}`);
    
    // Check calls
    const callCount = await prisma.call.count();
    console.log(`📞 Total calls: ${callCount}`);
    
    console.log('\n✅ Database check complete!');
    
  } catch (error) {
    console.error('❌ Error checking database:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();
