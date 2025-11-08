import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// Map friendly slugs to actual filenames in the project root
const ROOT = path.resolve(process.cwd(), "..");
const FILE_MAP: Record<string, { path: string; type: string; downloadName?: string }> = {
  "pricing-calculator": {
    path: path.join(ROOT, "Forsythe_Pricing_Calculator.xlsx"),
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    downloadName: "Forsythe_Pricing_Calculator.xlsx",
  },
  "recruiting-ad-landing": {
    path: path.join(ROOT, "Forsythe_Recruiting_Ad_Landing.html"),
    type: "text/html; charset=utf-8",
  },
  "loom-script": {
    path: path.join(ROOT, "Forsythe_Setter_Onboarding_Loom_Script.txt"),
    type: "text/plain; charset=utf-8",
  },
  "demo-setter-onepager": {
    path: path.join(ROOT, "Forsythe_Demo_Setter_OnePager.pdf"),
    type: "application/pdf",
    downloadName: "Forsythe_Demo_Setter_OnePager.pdf",
  },
  "recruiting-ad-video": {
    path: path.join(ROOT, "Forsythe_Recruiting_Ad.mp4"),
    type: "video/mp4",
    downloadName: "Forsythe_Recruiting_Ad.mp4",
  },
};

export async function GET(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const entry = FILE_MAP[slug];
  if (!entry) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!fs.existsSync(entry.path)) return NextResponse.json({ error: "File missing" }, { status: 404 });

  const stat = fs.statSync(entry.path);
  const headers: Record<string, string> = {
    "content-type": entry.type,
    "content-length": String(stat.size),
  };
  if (entry.downloadName) headers["content-disposition"] = `inline; filename="${entry.downloadName}"`;

  const data = fs.readFileSync(entry.path);
  return new NextResponse(data, { headers });
}
