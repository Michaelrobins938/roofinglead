import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function restoreData() {
  const backupPath = path.join(process.cwd(), "prisma", "backup.json");

  if (!fs.existsSync(backupPath)) {
    console.error("❌ No backup file found at:", backupPath);
    process.exit(1);
  }

  console.log("📦 Loading backup from:", backupPath);
  const backup = JSON.parse(fs.readFileSync(backupPath, "utf-8"));

  console.log("Starting data restoration...");

  // Restore in order of dependencies
  console.log("Restoring users...");
  for (const user of backup.users) {
    // Remove fields that might not exist in old backups
    const { googleAccessToken, googleRefreshToken, googleTokenExpiry, ...userData } = user as any;
    await prisma.user.create({ data: userData }).catch((e) => {
      console.warn(`Skipping user ${user.email}:`, e.message);
    });
  }

  console.log("Restoring accounts...");
  for (const account of backup.accounts) {
    await prisma.account.create({ data: account }).catch((e) => {
      console.warn(`Skipping account ${account.name}:`, e.message);
    });
  }

  console.log("Restoring contacts...");
  for (const contact of backup.contacts) {
    await prisma.contact.create({ data: contact }).catch((e) => {
      console.warn(`Skipping contact:`, e.message);
    });
  }

  console.log("Restoring demos...");
  for (const demo of backup.demos) {
    await prisma.demo.create({ data: demo }).catch((e) => {
      console.warn(`Skipping demo:`, e.message);
    });
  }

  console.log("Restoring deals...");
  for (const deal of backup.deals) {
    await prisma.deal.create({ data: deal }).catch((e) => {
      console.warn(`Skipping deal:`, e.message);
    });
  }

  console.log("Restoring call logs...");
  for (const callLog of backup.callLogs) {
    await prisma.callLog.create({ data: callLog }).catch((e) => {
      console.warn(`Skipping call log:`, e.message);
    });
  }

  console.log("Restoring activities...");
  for (const activity of backup.activities) {
    await prisma.activity.create({ data: activity }).catch((e) => {
      console.warn(`Skipping activity:`, e.message);
    });
  }

  console.log("Restoring payouts...");
  for (const payout of backup.payouts) {
    await prisma.payout.create({ data: payout }).catch((e) => {
      console.warn(`Skipping payout:`, e.message);
    });
  }

  console.log("Restoring Retell configs...");
  for (const config of backup.retellConfigs) {
    await prisma.retellConfig.create({ data: config }).catch((e) => {
      console.warn(`Skipping Retell config:`, e.message);
    });
  }

  console.log("Restoring Retell agents...");
  for (const agent of backup.retellAgents) {
    await prisma.retellAgent.create({ data: agent }).catch((e) => {
      console.warn(`Skipping Retell agent:`, e.message);
    });
  }

  console.log("Restoring call events...");
  for (const event of backup.callEvents) {
    await prisma.callEvent.create({ data: event }).catch((e) => {
      console.warn(`Skipping call event:`, e.message);
    });
  }

  console.log("Restoring SMS logs...");
  for (const smsLog of backup.smsLogs) {
    await prisma.smsLog.create({ data: smsLog }).catch((e) => {
      console.warn(`Skipping SMS log:`, e.message);
    });
  }

  if (backup.callMetrics && backup.callMetrics.length > 0) {
    console.log("Restoring call metrics...");
    for (const metric of backup.callMetrics) {
      await prisma.callMetrics.create({ data: metric }).catch((e) => {
        console.warn(`Skipping call metric:`, e.message);
      });
    }
  }

  if (backup.scriptSnippets && backup.scriptSnippets.length > 0) {
    console.log("Restoring script snippets...");
    for (const snippet of backup.scriptSnippets) {
      await prisma.scriptSnippet.create({ data: snippet }).catch((e) => {
        console.warn(`Skipping script snippet:`, e.message);
      });
    }
  }

  if (backup.contentSchedules && backup.contentSchedules.length > 0) {
    console.log("Restoring content schedules...");
    for (const schedule of backup.contentSchedules) {
      await prisma.contentSchedule.create({ data: schedule }).catch((e) => {
        console.warn(`Skipping content schedule:`, e.message);
      });
    }
  }

  if (backup.postMortems && backup.postMortems.length > 0) {
    console.log("Restoring post mortems...");
    for (const pm of backup.postMortems) {
      await prisma.postMortem.create({ data: pm }).catch((e) => {
        console.warn(`Skipping post mortem:`, e.message);
      });
    }
  }

  if (backup.reputationScores && backup.reputationScores.length > 0) {
    console.log("Restoring reputation scores...");
    for (const score of backup.reputationScores) {
      await prisma.reputationScore.create({ data: score }).catch((e) => {
        console.warn(`Skipping reputation score:`, e.message);
      });
    }
  }

  if (backup.roadmapItems && backup.roadmapItems.length > 0) {
    console.log("Restoring roadmap items...");
    for (const item of backup.roadmapItems) {
      await prisma.roadmapItem.create({ data: item }).catch((e) => {
        console.warn(`Skipping roadmap item:`, e.message);
      });
    }
  }

  console.log("\n✅ Data restoration complete!");
}

restoreData()
  .catch((e) => {
    console.error("❌ Restoration failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
