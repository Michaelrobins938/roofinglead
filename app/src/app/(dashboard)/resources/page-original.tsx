import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const resources = [
  { title: "Pricing Calculator (XLSX)", slug: "pricing-calculator", action: "Open" },
  { title: "Recruiting Ad Landing (HTML)", slug: "recruiting-ad-landing", action: "Open" },
  { title: "Setter Onboarding Loom Script (TXT)", slug: "loom-script", action: "Open" },
  { title: "Demo Setter OnePager (PDF)", slug: "demo-setter-onepager", action: "Open" },
];

export default function ResourcesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Resources</h1>
        <div className="text-sm text-muted-foreground">
          Files are served securely from the project workspace.
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {resources.map((r) => (
          <Card key={r.slug}>
            <CardHeader>
              <CardTitle>{r.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">/resources/{r.slug}</div>
              <Button asChild>
                <Link href={`/resources/${r.slug}`}>
                  {r.action}
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Imports</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            Use the scripts below to import all CSV datasets (accounts, pipeline, payouts):
          </p>
          <div className="space-y-2 font-mono text-sm">
            <div>pnpm --filter app tsx app/scripts/import-all.ts</div>
            <div className="text-muted-foreground">or run individually:</div>
            <div>pnpm --filter app tsx app/scripts/import-master-csv.ts</div>
            <div>pnpm --filter app tsx app/scripts/import-pipeline-template.ts</div>
            <div>pnpm --filter app tsx app/scripts/import-commission-payouts.ts</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
