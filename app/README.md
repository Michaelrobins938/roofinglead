This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Forsythe Data Imports

Use the following scripts to import provided datasets into the app database:

```
pnpm --filter app tsx app/scripts/import-all.ts
```

Or individually:

```
pnpm --filter app tsx app/scripts/import-master-csv.ts
pnpm --filter app tsx app/scripts/import-pipeline-template.ts
pnpm --filter app tsx app/scripts/import-commission-payouts.ts
```

Supported CSVs in the repository root include:

- dfw_prioritized_targets.csv
- dfw_front_desk_targets.csv
- dfw_from_indeed_targets.csv
- dfw_call_list_batch_automotive_medical_mix_2025-10-18.csv
- dfw_targets_batch2.csv
- forsythe_call_list_batch_03.csv
- forsythe_indeed_lead_list_template.csv
- forsythe_crm_pipeline_template.csv
- forsythe_commission_payouts_template.csv

## Resources

Common resources are available under the dashboard at `/resources` and downloadable via API endpoints:

- /api/resources/pricing-calculator
- /api/resources/recruiting-ad-landing
- /api/resources/loom-script
- /api/resources/demo-setter-onepager
