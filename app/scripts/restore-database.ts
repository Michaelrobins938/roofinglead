import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function restoreDatabase(backupFile: string) {
  try {
    console.log(`🔄 Starting database restore from: ${backupFile}`);
    
    // Read backup file
    const backupData = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
    
    // Restore data in correct order (respecting foreign key constraints)
    console.log('📥 Restoring users...');
    for (const user of backupData.users) {
      await prisma.user.upsert({
        where: { id: user.id },
        update: user,
        create: user,
      });
    }
    
    console.log('📥 Restoring accounts...');
    for (const account of backupData.accounts) {
      await prisma.account.upsert({
        where: { id: account.id },
        update: account,
        create: account,
      });
    }
    
    console.log('📥 Restoring contacts...');
    for (const contact of backupData.contacts) {
      await prisma.contact.upsert({
        where: { id: contact.id },
        update: contact,
        create: contact,
      });
    }
    
    console.log('📥 Restoring deals...');
    for (const deal of backupData.deals) {
      await prisma.deal.upsert({
        where: { id: deal.id },
        update: deal,
        create: deal,
      });
    }
    
    console.log('📥 Restoring demos...');
    for (const demo of backupData.demos) {
      await prisma.demo.upsert({
        where: { id: demo.id },
        update: demo,
        create: demo,
      });
    }
    
    console.log('📥 Restoring call logs...');
    for (const callLog of backupData.callLogs) {
      await prisma.callLog.upsert({
        where: { id: callLog.id },
        update: callLog,
        create: callLog,
      });
    }
    
    console.log('📥 Restoring activities...');
    for (const activity of backupData.activities) {
      await prisma.activity.upsert({
        where: { id: activity.id },
        update: activity,
        create: activity,
      });
    }
    
    console.log('📥 Restoring payouts...');
    for (const payout of backupData.payouts) {
      await prisma.payout.upsert({
        where: { id: payout.id },
        update: payout,
        create: payout,
      });
    }
    
    console.log('📥 Restoring retell configs...');
    for (const retellConfig of backupData.retellConfigs) {
      await prisma.retellConfig.upsert({
        where: { id: retellConfig.id },
        update: retellConfig,
        create: retellConfig,
      });
    }
    
    console.log('📥 Restoring retell agents...');
    for (const retellAgent of backupData.retellAgents) {
      await prisma.retellAgent.upsert({
        where: { id: retellAgent.id },
        update: retellAgent,
        create: retellAgent,
      });
    }
    
    console.log('📥 Restoring call events...');
    for (const callEvent of backupData.callEvents) {
      await prisma.callEvent.upsert({
        where: { id: callEvent.id },
        update: callEvent,
        create: callEvent,
      });
    }
    
    console.log('📥 Restoring SMS logs...');
    for (const smsLog of backupData.smsLogs || []) {
      await prisma.smsLog.upsert({
        where: { id: smsLog.id },
        update: smsLog,
        create: smsLog,
      });
    }
    
    console.log('✅ Database restore completed successfully!');
    
  } catch (error) {
    console.error('❌ Error restoring database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Get backup file from command line argument
const backupFile = process.argv[2];
if (!backupFile) {
  console.error('❌ Please provide backup file path as argument');
  process.exit(1);
}

restoreDatabase(backupFile).catch(console.error);

