import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("=== DATABASE IMPORT SUMMARY ===\n");

  // Count accounts by priority tier
  const accountCount = await prisma.account.count();
  console.log(`Total Accounts: ${accountCount}`);

  const byTier = await prisma.account.groupBy({
    by: ["priorityTier"],
    _count: true,
  });
  console.log("\nAccounts by Priority Tier:");
  byTier.forEach((tier) => {
    console.log(`  ${tier.priorityTier || "No tier"}: ${tier._count}`);
  });

  // Count accounts by vertical
  const byVertical = await prisma.account.groupBy({
    by: ["vertical"],
    _count: true,
  });
  console.log("\nAccounts by Vertical:");
  byVertical.slice(0, 10).forEach((v) => {
    console.log(`  ${v.vertical || "Unknown"}: ${v._count}`);
  });

  // Retell configs
  const retellCount = await prisma.retellConfig.count();
  console.log(`\nRetell Configurations: ${retellCount}`);

  // Contacts
  const contactCount = await prisma.contact.count();
  console.log(`Contacts: ${contactCount}`);

  // Deals
  const dealCount = await prisma.deal.count();
  const byStage = await prisma.deal.groupBy({
    by: ["stage"],
    _count: true,
  });
  console.log(`\nDeals: ${dealCount}`);
  console.log("Deals by Stage:");
  byStage.forEach((s) => {
    console.log(`  ${s.stage}: ${s._count}`);
  });

  // Payouts
  const payoutCount = await prisma.payout.count();
  const totalPayout = await prisma.payout.aggregate({
    _sum: { amountUsd: true },
  });
  console.log(`\nPayouts: ${payoutCount}`);
  console.log(`Total Payout Amount: $${totalPayout._sum.amountUsd || 0}`);

  // Activities
  const activityCount = await prisma.activity.count();
  console.log(`\nActivities/Notes: ${activityCount}`);

  // Sample accounts
  console.log("\n=== SAMPLE ACCOUNTS (Top 10 by Priority) ===\n");
  const sampleAccounts = await prisma.account.findMany({
    take: 10,
    orderBy: [
      { priorityTier: "asc" },
      { score: "desc" },
    ],
    select: {
      name: true,
      city: true,
      priorityTier: true,
      score: true,
      vertical: true,
      phone: true,
    },
  });

  sampleAccounts.forEach((acc, idx) => {
    console.log(
      `${idx + 1}. ${acc.name} (${acc.city || "N/A"}) - ${acc.priorityTier || "No tier"} ${
        acc.score ? `[${acc.score}]` : ""
      }`
    );
    console.log(`   Vertical: ${acc.vertical || "N/A"} | Phone: ${acc.phone || "N/A"}\n`);
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
