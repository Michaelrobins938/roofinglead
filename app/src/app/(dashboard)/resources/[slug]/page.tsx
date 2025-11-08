"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function sanitizeHtml(html: string) {
  // Remove script/style tags and on* handlers for a simple in-app preview
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/ on[a-z]+="[^"]*"/gi, "");
}

export default function ResourceViewer() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug as string;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // XLSX state
  const [sheets, setSheets] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState<string | null>(null);
  const [rows, setRows] = useState<any[][]>([]);

  // Text/HTML/PDF state
  const [text, setText] = useState<string>("");
  const [html, setHtml] = useState<string>("");

  const title = useMemo(() => {
    switch (slug) {
      case "pricing-calculator":
        return "Pricing Calculator";
      case "recruiting-ad-landing":
        return "Recruiting Ad Landing";
      case "loom-script":
        return "Setter Onboarding Loom Script";
      case "demo-setter-onepager":
        return "Demo Setter OnePager";
      default:
        return slug;
    }
  }, [slug]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        if (slug === "pricing-calculator") {
          // Fetch XLSX and parse client-side using xlsx
          const res = await fetch(`/api/resources/pricing-calculator`);
          if (!res.ok) throw new Error("Failed to load XLSX");
          const buf = await res.arrayBuffer();
          const XLSX = await import("xlsx");
          const wb = XLSX.read(buf, { type: "array" });
          const sheetNames = wb.SheetNames || [];
          const first = sheetNames[0];
          const ws = first ? wb.Sheets[first] : undefined;
          const data: any[][] = ws ? XLSX.utils.sheet_to_json(ws, { header: 1 }) : [];
          if (!cancelled) {
            setSheets(sheetNames);
            setActiveSheet(first || null);
            setRows(data);
          }
        } else if (slug === "loom-script") {
          const res = await fetch(`/api/resources/loom-script`);
          if (!res.ok) throw new Error("Failed to load script");
          const t = await res.text();
          if (!cancelled) setText(t);
        } else if (slug === "recruiting-ad-landing") {
          const res = await fetch(`/api/resources/recruiting-ad-landing`);
          if (!res.ok) throw new Error("Failed to load HTML");
          let h = await res.text();
          // Rewrite local media references to API endpoints
          h = h.replace(/(src\s*=\s*")([^"']*Forsythe_Recruiting_Ad\.mp4)(")/gi, `$1/api/resources/recruiting-ad-video$3`);
          if (!cancelled) setHtml(sanitizeHtml(h));
        }
      } catch (e: any) {
        if (!cancelled) setError(e?.message || "Failed to load resource");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const downloadHref = useMemo(() => {
    switch (slug) {
      case "pricing-calculator":
        return "/api/resources/pricing-calculator";
      case "recruiting-ad-landing":
        return "/api/resources/recruiting-ad-landing";
      case "loom-script":
        return "/api/resources/loom-script";
      case "demo-setter-onepager":
        return "/api/resources/demo-setter-onepager";
      default:
        return "#";
    }
  }, [slug]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{title}</h1>
        <Button asChild>
          <a href={downloadHref} download>
            Download
          </a>
        </Button>
      </div>

      {loading && (
        <Card>
          <CardContent className="p-12 text-center">Loading…</CardContent>
        </Card>
      )}
      {error && (
        <Card>
          <CardContent className="p-6 text-red-600">{error}</CardContent>
        </Card>
      )}

      {!loading && !error && slug === "pricing-calculator" && (
        <Card>
          <CardHeader>
            <CardTitle>Workbook Preview</CardTitle>
          </CardHeader>
          <CardContent>
            {sheets.length > 1 && (
              <div className="mb-4">
                <select
                  className="px-3 py-2 border rounded-md text-sm"
                  value={activeSheet || ""}
                  onChange={async (e) => {
                    const XLSX = await import("xlsx");
                    const res = await fetch(`/api/resources/pricing-calculator`);
                    const buf = await res.arrayBuffer();
                    const wb = XLSX.read(buf, { type: "array" });
                    const ws = wb.Sheets[e.target.value];
                    const data: any[][] = ws ? XLSX.utils.sheet_to_json(ws, { header: 1 }) : [];
                    setActiveSheet(e.target.value);
                    setRows(data);
                  }}
                >
                  {sheets.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="overflow-auto border rounded-md">
              <table className="min-w-full text-sm">
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className={i === 0 ? "bg-muted/50 font-medium" : ""}>
                      {r.map((c, j) => (
                        <td key={j} className="px-3 py-2 border-b">
                          {String(c ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td className="p-4 text-muted-foreground">No data</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && !error && slug === "recruiting-ad-landing" && (
        <Card>
          <CardHeader>
            <CardTitle>Landing Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
          </CardContent>
        </Card>
      )}

      {!loading && !error && slug === "loom-script" && (
        <Card>
          <CardHeader>
            <CardTitle>Loom Script</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap text-sm">{text}</pre>
          </CardContent>
        </Card>
      )}

      {!loading && !error && slug === "demo-setter-onepager" && (
        <Card>
          <CardHeader>
            <CardTitle>PDF Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-[3/4] w-full border rounded-md overflow-hidden">
              <iframe src="/api/resources/demo-setter-onepager" className="w-full h-full" />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
