import fs from "fs";
import path from "path";
import { parse } from "csv-parse";
import { PrismaClient, AccountStatus } from "@prisma/client";

const prisma = new PrismaClient();

type Row = Record<string, string>;

const ROOT = path.resolve(__dirname, "..", "..");

function normalizeName(name: string) {
  return (name || "")
    .toLowerCase()
    .replace(/\.(com|org|net)$/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\b(llc|inc|co|corp|corporation|ltd|pllc|pc|the)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function chooseCsvs(): string[] {
  const preferred = [
    "DFW_Master_Call_List_Prioritized.csv",
    "dfw_prioritized_targets.csv",
    "dfw_front_desk_targets.csv",
    "dfw_from_indeed_targets.csv",
    "dfw_call_list_batch_automotive_medical_mix_2025-10-18.csv",
    "dfw_targets_batch2.csv",
    "forsythe_call_list_batch_03.csv",
    "forsythe_indeed_lead_list_template.csv",
  ];
  const existingPreferred = preferred
    .map((name) => path.join(ROOT, name))
    .filter((p) => fs.existsSync(p));

  // Also include any other CSVs in root that are not templates for payouts/pipeline/retell configs
  const allCsvs = fs
    .readdirSync(ROOT)
    .filter((f) => f.toLowerCase().endsWith(".csv"))
    .map((f) => path.join(ROOT, f))
    .filter(
      (p) =>
        !/commission_payouts/i.test(p) &&
        !/crm_pipeline/i.test(p) &&
        !/retell_configs/i.test(p)
    );

  const combined = Array.from(new Set([...existingPreferred, ...allCsvs]));
  return combined;
}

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

function pick<T = string>(row: Row, keys: string[]): string | undefined {
  for (const k of keys) {
    const match = Object.keys(row).find((h) => h.toLowerCase() === k.toLowerCase());
    if (match) return row[match]?.toString()?.trim();
  }
  return undefined;
}

async function upsertAccountFromRow(row: Row) {
  const name = pick(row, ["Company", "CompanyName", "CompanyAccount.name", "Business Name", "Account", "Name"]) || "";
  if (!name) return null;
  const city = pick(row, ["City", "CityAccount.city"]) || undefined;
  const phone = pick(row, ["Phone", "PhoneAccount.phone", "Phone Number", "CompanyPhone"]) || undefined;
  const website = pick(row, ["Website", "WebsiteAccount.website", "Site", "CompanyWebsite"]) || undefined;
  const vertical = pick(row, ["Vertical", "VerticalDetected", "Category", "Industry", "Account.vertical"]) || undefined;
  const source = pick(row, ["Source", "LeadSource", "LeadSourceAccount.source"]) || undefined;
  const scoreStr = pick(row, ["Score", "ScoreAccount.score"]) || undefined;
  const priorityTier = pick(row, ["Priority", "Tier", "PriorityTier", "PriorityTierAccount.priorityTier", "Lead Priority (1-5)"]) || undefined;
  const ticketValueStr = pick(row, ["TicketValue", "EstimatedValue", "DealSize", "TicketSize"]) || undefined;
  const conversionProbabilityStr = pick(row, ["ConversionProbability", "ConversionRate", "Conversion"]) || undefined;
  const prospectTier = pick(row, ["ProspectTier", "ProspectLevel", "ProspectCategory"]) || undefined;
  const serviceType = pick(row, ["ServiceType", "Service", "ProductInterest", "ServiceInterest"]) || undefined;
  const hook = pick(row, ["Hook", "Hook Angle", "Hook/Angle", "Why fit (short)", "Why Store", "Hook/Whystore", "Notes"]) || undefined;

  const normName = normalizeName(name);
  const existing = await prisma.account.findFirst({ where: { name: { equals: name }, city: city || undefined } });
  const data = {
    name,
    city,
    phone,
    website,
    vertical,
    source,
    priorityTier,
    score: scoreStr ? Number(scoreStr) : undefined,
    ticketValue: ticketValueStr ? Number(ticketValueStr) : undefined,
    conversionProbability: conversionProbabilityStr ? Number(conversionProbabilityStr) : undefined,
    prospectTier,
    serviceType,
    status: AccountStatus.ACTIVE,
  } as const;

  const account = existing
    ? await prisma.account.update({ where: { id: existing.id }, data })
    : await prisma.account.create({ data });

  if (hook) {
    await prisma.activity.create({
      data: {
        type: "NOTE",
        accountId: account.id,
        meta: { note: hook },
      },
    });
  }
  return account;
}

async function main() {
  const csvPaths = chooseCsvs();
  if (csvPaths.length === 0) {
    console.log("No CSV files found. Skipping master import.");
    return;
  }

  let total = 0;
  for (const csvPath of csvPaths) {
    try {
      console.log(`Importing: ${csvPath}`);
      const rows = await readCsv(csvPath);
      let count = 0;
      for (const row of rows) {
        try {
          const acc = await upsertAccountFromRow(row);
          if (acc) count++;
        } catch (e) {
          console.warn("Row failed:", e);
        }
      }
      total += count;
      console.log(`Imported/updated from ${path.basename(csvPath)}: ${count}`);
    } catch (err) {
      console.warn(`Failed to import ${csvPath}:`, err);
    }
  }
  console.log(`Imported/updated accounts total: ${total}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
