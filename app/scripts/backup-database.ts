import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function backupDatabase() {
  try {
    console.log('🔄 Starting database backup...');
    
    // Export all data from each table
    const backup = {
      users: await prisma.user.findMany(),
      accounts: await prisma.account.findMany(),
      contacts: await prisma.contact.findMany(),
      deals: await prisma.deal.findMany(),
      demos: await prisma.demo.findMany(),
      callLogs: await prisma.callLog.findMany(),
      activities: await prisma.activity.findMany(),
      payouts: await prisma.payout.findMany(),
      retellConfigs: await prisma.retellConfig.findMany(),
      retellAgents: await prisma.retellAgent.findMany(),
      callEvents: await prisma.callEvent.findMany(),
      smsLogs: await prisma.smsLog.findMany().catch(() => []), // This might not exist yet
    };

    // Create backup directory if it doesn't exist
    const backupDir = path.join(__dirname, '..', 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Save backup with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(backupDir, `database-backup-${timestamp}.json`);
    
    fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2));
    
    console.log(`✅ Database backup saved to: ${backupFile}`);
    console.log(`📊 Backup contains:`);
    console.log(`   - Users: ${backup.users.length}`);
    console.log(`   - Accounts: ${backup.accounts.length}`);
    console.log(`   - Contacts: ${backup.contacts.length}`);
    console.log(`   - Deals: ${backup.deals.length}`);
    console.log(`   - Demos: ${backup.demos.length}`);
    console.log(`   - Call Logs: ${backup.callLogs.length}`);
    console.log(`   - Activities: ${backup.activities.length}`);
    console.log(`   - Payouts: ${backup.payouts.length}`);
    console.log(`   - Retell Configs: ${backup.retellConfigs.length}`);
    console.log(`   - Retell Agents: ${backup.retellAgents.length}`);
    console.log(`   - Call Events: ${backup.callEvents.length}`);
    console.log(`   - SMS Logs: ${backup.smsLogs.length}`);

    return backupFile;
  } catch (error) {
    console.error('❌ Error backing up database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

backupDatabase().catch(console.error);

