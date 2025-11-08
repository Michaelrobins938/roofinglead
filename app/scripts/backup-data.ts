import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function backupData() {
  console.log("Starting data backup...");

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
    smsLogs: await prisma.smsLog.findMany(),
    callMetrics: await prisma.callMetrics.findMany().catch(() => []),
    scriptSnippets: await prisma.scriptSnippet.findMany().catch(() => []),
    contentSchedules: await prisma.contentSchedule.findMany().catch(() => []),
    postMortems: await prisma.postMortem.findMany().catch(() => []),
    reputationScores: await prisma.reputationScore.findMany().catch(() => []),
    roadmapItems: await prisma.roadmapItem.findMany().catch(() => []),
  };

  const backupPath = path.join(process.cwd(), "prisma", "backup.json");
  fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2));

  console.log(`✅ Backup completed! Saved to: ${backupPath}`);
  console.log(`  - ${backup.users.length} users`);
  console.log(`  - ${backup.accounts.length} accounts`);
  console.log(`  - ${backup.contacts.length} contacts`);
  console.log(`  - ${backup.deals.length} deals`);
  console.log(`  - ${backup.demos.length} demos`);
  console.log(`  - ${backup.callLogs.length} call logs`);
  console.log(`  - ${backup.activities.length} activities`);
  console.log(`  - ${backup.payouts.length} payouts`);
  console.log(`  - ${backup.smsLogs.length} SMS logs`);

  return backupPath;
}

backupData()
  .then((backupPath) => {
    console.log("\n✅ Backup complete! You can now safely run migrations.");
    console.log(`Backup file: ${backupPath}`);
  })
  .catch((e) => {
    console.error("❌ Backup failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
