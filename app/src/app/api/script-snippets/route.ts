import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    const snippets = await prisma.scriptSnippet.findMany({
      where: category ? { category } : undefined,
      orderBy: [{ usageCount: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ success: true, data: snippets });
  } catch (error: any) {
    console.error("Error fetching snippets:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, category, snippet, kpiImpact } = body;

    if (!title || !category || !snippet) {
      return NextResponse.json(
        { error: "title, category, and snippet are required" },
        { status: 400 }
      );
    }

    const newSnippet = await prisma.scriptSnippet.create({
      data: {
        title,
        category,
        snippet,
        kpiImpact,
        createdBy: (session.user as any)?.id || null,
      },
    });

    return NextResponse.json({ success: true, data: newSnippet });
  } catch (error: any) {
    console.error("Error creating snippet:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
