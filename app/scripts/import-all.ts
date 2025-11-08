import { spawn } from "child_process";

function run(tsFile: string) {
  return new Promise<void>((resolve, reject) => {
    const p = spawn(process.execPath, [require.resolve("tsx"), tsFile], {
      stdio: "inherit",
      env: process.env,
    });
    p.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${tsFile} exited with code ${code}`));
    });
  });
}

async function main() {
  console.log("Starting full data import...\n");

  // Import accounts from all CSVs
  console.log("Step 1/4: Importing accounts from CSV files...");
  await run(require.resolve("../scripts/import-master-csv.ts"));

  // Import retell configs
  console.log("\nStep 2/4: Importing Retell AI configurations...");
  await run(require.resolve("../scripts/import-retell-configs.ts"));

  // Import pipeline template
  console.log("\nStep 3/4: Importing CRM pipeline data...");
  await run(require.resolve("../scripts/import-pipeline-template.ts"));

  // Import payouts
  console.log("\nStep 4/4: Importing commission payouts...");
  await run(require.resolve("../scripts/import-commission-payouts.ts"));

  console.log("\n✓ Data import completed successfully!");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

