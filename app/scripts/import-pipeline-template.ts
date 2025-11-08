import fs from "fs";
import path from "path";
import { parse } from "csv-parse";
import { PrismaClient, Stage } from "@prisma/client";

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

function mapStage(input?: string): Stage {
  const s = (input || "").toLowerCase();
  if (/^attempt/.test(s)) return Stage.ATTEMPTING;
  if (/connect/.test(s)) return Stage.CONNECTED;
  if (/interes/.test(s)) return Stage.INTERESTED;
  if (/demo\s*book/.test(s)) return Stage.DEMO_BOOKED;
  if (/demo\s*complete|attend/.test(s)) return Stage.DEMO_COMPLETED;
  if (/won|close/.test(s)) return Stage.WON;
  if (/lost|not\s*interested/.test(s)) return Stage.LOST;
  if (/nurture|follow\s*up/.test(s)) return Stage.NURTURE;
  return Stage.NEW;
}

async function upsertAccount(name: string, city?: string, phone?: string, website?: string, vertical?: string, source?: string) {
  const existing = await prisma.account.findFirst({ where: { name, city: city || undefined } });
  if (existing) return existing;
  return prisma.account.create({ data: { name, city: city || undefined, phone, website, vertical, source } });
}

async function ensureContact(accountId: string, name?: string, role?: string, phone?: string, email?: string) {
  if (!name && !email && !phone) return null;
  const existing = await prisma.contact.findFirst({
    where: { accountId, OR: [{ email: email || undefined }, { phone: phone || undefined }] },
  });
  if (existing) return existing;
  return prisma.contact.create({ data: { accountId, name: name || undefined, role: role || undefined, phone: phone || undefined, email: email || undefined } });
}

async function ownerIdFor(owner?: string) {
  if (!owner) return undefined;
  // Try email first
  let user = await prisma.user.findUnique({ where: { email: owner } }).catch(() => null);
  if (user) return user.id;
  // Try by name
  user = await prisma.user.findFirst({ where: { name: owner } });
  return user?.id;
}

async function upsertDeal(accountId: string, stage: Stage, ownerId?: string | null) {
  const existing = await prisma.deal.findFirst({ where: { accountId } });
  if (existing) {
    return prisma.deal.update({ where: { id: existing.id }, data: { stage, ownerId: ownerId || undefined } });
  }
  return prisma.deal.create({ data: { accountId, stage, ownerId: ownerId || undefined } });
}

async function main() {
  const candidates = [
    path.join(ROOT, "forsythe_crm_pipeline_template.csv"),
    path.join(ROOT, "forsythe_crm_pipeline_template(1).csv"),
  ].filter((p) => fs.existsSync(p));

  if (candidates.length === 0) {
    console.log("No pipeline CSV found.");
    return;
  }

  let total = 0;
  for (const file of candidates) {
    console.log(`Importing pipeline from: ${file}`);
    const rows = await readCsv(file);
    for (const row of rows) {
      try {
        const company = pick(row, "CompanyName") || pick(row, "Account") || "";
        if (!company) continue;
        const account = await upsertAccount(
          company,
          pick(row, "City"),
          pick(row, "Phone"),
          pick(row, "Website"),
          pick(row, "Industry"),
          pick(row, "Source")
        );

        await ensureContact(account.id, pick(row, "ContactName"), pick(row, "Role"), pick(row, "Phone"), pick(row, "Email"));
        const stage = mapStage(pick(row, "Stage"));
        const ownerId = await ownerIdFor(pick(row, "Owner"));
        await upsertDeal(account.id, stage, ownerId);

        const notes = pick(row, "Notes") || pick(row, "Substatus");
        if (notes) {
          await prisma.activity.create({ data: { type: "NOTE", accountId: account.id, meta: { note: notes } } });
        }

        const lastContacted = pick(row, "LastContactedAt");
        const attemptCount = pick(row, "AttemptCount");
        const nextAction = pick(row, "NextAction");
        const nextActionDate = pick(row, "NextActionDate");
        if (lastContacted || attemptCount || nextAction || nextActionDate) {
          await prisma.activity.create({
            data: {
              type: "PIPELINE_META",
              accountId: account.id,
              meta: { lastContacted, attemptCount: attemptCount ? Number(attemptCount) : undefined, nextAction, nextActionDate },
            },
          });
        }
        total++;
      } catch (e) {
        console.warn("Row failed:", e);
      }
    }
  }
  console.log(`Imported/updated pipeline rows: ${total}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

