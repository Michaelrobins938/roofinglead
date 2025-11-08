import { PrismaClient, Stage } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const accounts = await prisma.account.findMany({
    select: { id: true, name: true },
  });

  let created = 0;
  for (const acc of accounts) {
    const existing = await prisma.deal.findFirst({ where: { accountId: acc.id } });
    if (!existing) {
      await prisma.deal.create({
        data: {
          accountId: acc.id,
          stage: Stage.NEW,
          amount: 0,
          probability: 10,
          source: "Batch",
        },
      });
      created++;
    }
  }
  console.log(`Seeded baseline deals for ${created} accounts without deals.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

