import fs from "fs";
import path from "path";
import { parse } from "csv-parse";
import { PrismaClient } from "@prisma/client";
import Fuse from "fuse.js";
import { spawnSync } from "child_process";

const prisma = new PrismaClient();
const ROOT = path.resolve(__dirname, "..", "..");

type Row = Record<string, string>;

function normalizeName(name: string) {
  return (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\b(llc|inc|co|corp|corporation|ltd|pllc|pc|the)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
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

async function ensureRetellDir(): Promise<string | null> {
  const folder = path.join(ROOT, "retell_configs_all");
  const zip = path.join(ROOT, "retell_configs_all.zip");
  if (fs.existsSync(folder)) return folder;
  if (fs.existsSync(zip)) {
    const outDir = path.join(ROOT, ".tmp", "retell");
    fs.mkdirSync(outDir, { recursive: true });
    // Use PowerShell Expand-Archive to avoid npm unzip deps
    const res = spawnSync("powershell.exe", [
      "-NoProfile",
      "-Command",
      `Expand-Archive -Path \"${zip}\" -DestinationPath \"${outDir}\" -Force`
    ], { stdio: "inherit" });
    if (res.status === 0) {
      const maybe = path.join(outDir, "retell_configs_all");
      if (fs.existsSync(maybe)) return maybe;
      return outDir;
    }
  }
  return null;
}

async function main() {
  const indexFiles = [
    path.join(ROOT, "retell_configs_all_index.csv"),
    path.join(ROOT, "retell_configs_a_plus_index.csv"),
  ].filter(f => fs.existsSync(f));

  if (indexFiles.length === 0) {
    console.log("No retell index CSV found. Skipping retell import.");
    return;
  }

  const baseDir = await ensureRetellDir();
  if (!baseDir) {
    console.log("No retell directory or zip available. Skipping.");
    return;
  }

  // Combine all rows from all index files
  let allRows: Row[] = [];
  for (const indexCsv of indexFiles) {
    console.log(`Reading retell index: ${path.basename(indexCsv)}`);
    const rows = await readCsv(indexCsv);
    allRows = allRows.concat(rows);
  }

  const rows = allRows;

  const accounts = await prisma.account.findMany({ select: { id: true, name: true } });
  const fuse = new Fuse(accounts, {
    keys: ["name"],
    threshold: 0.3,
  });

  let linked = 0;
  for (const row of rows) {
    const name = row["Company"] || row["Account"] || row["Name"] || row["AccountName"] || "";
    const file = row["ConfigFile"] || row["File"] || row["Path"] || "";
    if (!name || !file) continue;
    let jsonPath = path.isAbsolute(file) ? file : path.join(baseDir, file);
    if (!fs.existsSync(jsonPath)) {
      // Normalize Linux-like absolute to relative under baseDir
      const idx = file.indexOf("retell_configs_");
      if (idx >= 0) {
        const rel = file.slice(idx).replace(/^[\\/]+/, "");
        jsonPath = path.join(baseDir, rel);
      }
    }
    if (!fs.existsSync(jsonPath)) {
      // try inside nested directories
      const candidate = path.join(baseDir, "retell_configs_a_plus", path.basename(file));
      if (fs.existsSync(candidate)) {
        jsonPath = candidate;
      } else {
        console.warn("Missing config file:", jsonPath);
        continue;
      }
    }
    const content = fs.readFileSync(jsonPath, "utf8");
    let data: any;
    try {
      data = JSON.parse(content);
    } catch (e) {
      console.warn("Bad JSON:", jsonPath);
      continue;
    }

    const norm = normalizeName(name);
    let account = accounts.find((a) => normalizeName(a.name) === norm);
    if (!account) {
      const res = fuse.search(name)[0];
      if (res) account = res.item as any;
    }
    if (!account) {
      console.warn("No account match for:", name);
      continue;
    }

    const greeting = data.greeting || data.opening || data.promptGreeting || null;
    const systemPrompt = data.systemPrompt || data.prompt || JSON.stringify(data, null, 2);
    const transferNumber = data.transferNumber || data.transfer || data.forwardTo || null;
    const category = data.category || data.vertical || null;
    const sourceSite = data.sourceSite || data.site || null;
    const sourcePhone = data.sourcePhone || data.sourcePhoneNumber || null;

    await prisma.retellConfig.upsert({
      where: { accountId: account.id },
      update: { greeting, systemPrompt, transferNumber, category, sourceSite, sourcePhone },
      create: {
        accountId: account.id,
        greeting: greeting || undefined,
        systemPrompt,
        transferNumber: transferNumber || undefined,
        category: category || undefined,
        sourceSite: sourceSite || undefined,
        sourcePhone: sourcePhone || undefined,
      },
    });
    linked++;
  }

  console.log(`Retell configs linked: ${linked}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
