import fs from "fs";
import path from "path";
import { parse } from "csv-parse";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const ROOT = path.resolve(__dirname, "..", "..");

type Row = Record<string, string>;

function readCsv(filePath: string): Promise<Row[]> {
  return new Promise((resolve, reject) => {
    const rows: Row[] = [];
    fs.createReadStream(filePath)
      .pipe(
        parse({
          columns: true,
          skip_empty_lines: true,
          bom: true,
          relax_column_count: true,
          trim: true,
        })
      )
      .on("data", (row: Row) => rows.push(row))
      .on("error", reject)
      .on("end", () => resolve(rows));
  });
}

function pick(row: Row, key: string): string | undefined {
  const match = Object.keys(row).find((h) => h.toLowerCase() === key.toLowerCase());
  return match ? row[match]?.toString()?.trim() : undefined;
}

function parseDate(input?: string) {
  if (!input) return undefined;
  const d = new Date(input);
  return isNaN(d.getTime()) ? undefined : d;
}

async function upsertPayoutFromRow(row: Row) {
  const repEmail = pick(row, "RepEmail");
  const repName = pick(row, "RepName");
  const weekStart = parseDate(pick(row, "WeekStart"));
  const totalDueStr = pick(row, "TotalDue");

  if (!repEmail || !weekStart) return null;

  let user = await prisma.user.findUnique({ where: { email: repEmail } });
  if (!user) {
    user = await prisma.user.create({ data: { email: repEmail, name: repName || undefined } });
  }

  const amountUsd = totalDueStr ? Math.round(Number(totalDueStr)) : 0;

  const ledgerJson: any = {
    leadsAttempted: Number(pick(row, "LeadsAttempted") || 0),
    connects: Number(pick(row, "Connects") || 0),
    demosBooked: Number(pick(row, "DemosBooked") || 0),
    demosConfirmed: Number(pick(row, "DemosConfirmed") || 0),
    demosAttended: Number(pick(row, "DemosAttended") || 0),
    dealsClosed: Number(pick(row, "DealsClosed") || 0),
    rates: {
      perDemoBooked: Number(pick(row, "PayoutPerDemoBooked") || 0),
      perDemoAttended: Number(pick(row, "PayoutPerDemoAttended") || 0),
      perDeal: Number(pick(row, "PayoutPerDeal") || 0),
    },
    clawbacksThisPeriod: Number(pick(row, "ClawbacksThisPeriod") || 0),
    adjustments: Number(pick(row, "Adjustments") || 0),
    payment: {
      method: pick(row, "PaymentMethod") || undefined,
      date: parseDate(pick(row, "PaymentDate")) || undefined,
      managerApprovedBy: pick(row, "ManagerApprovedBy") || undefined,
    },
    comments: pick(row, "Comments") || undefined,
    source: "csv-template",
  };

  const existing = await prisma.payout.findFirst({ where: { userId: user.id, weekOf: weekStart } });
  if (existing) {
    return prisma.payout.update({ where: { id: existing.id }, data: { amountUsd, ledgerJson } });
  }
  return prisma.payout.create({ data: { userId: user.id, weekOf: weekStart, amountUsd, ledgerJson } });
}

async function main() {
  const candidates = [
    path.join(ROOT, "forsythe_commission_payouts_template.csv"),
    path.join(ROOT, "forsythe_commission_payouts_template(1).csv"),
  ].filter((p) => fs.existsSync(p));

  if (candidates.length === 0) {
    console.log("No payouts CSV found.");
    return;
  }

  let total = 0;
  for (const file of candidates) {
    console.log(`Importing payouts from: ${file}`);
    const rows = await readCsv(file);
    for (const row of rows) {
      try {
        const res = await upsertPayoutFromRow(row);
        if (res) total++;
      } catch (e) {
        console.warn("Row failed:", e);
      }
    }
  }
  console.log(`Imported/updated payouts: ${total}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
