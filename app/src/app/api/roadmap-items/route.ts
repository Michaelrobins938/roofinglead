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
    const visibility = searchParams.get("visibility");

    const items = await prisma.roadmapItem.findMany({
      where: visibility ? { visibility } : undefined,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ success: true, data: items });
  } catch (error: any) {
    console.error("Error fetching roadmap items:", error);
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
    const { title, theme, visibility, jiraEpic, status, quarter } = body;

    if (!title || !theme) {
      return NextResponse.json(
        { error: "title and theme are required" },
        { status: 400 }
      );
    }

    const item = await prisma.roadmapItem.create({
      data: {
        title,
        theme,
        visibility: visibility || "INTERNAL",
        jiraEpic,
        status: status || "PLANNED",
        quarter,
      },
    });

    return NextResponse.json({ success: true, data: item });
  } catch (error: any) {
    console.error("Error creating roadmap item:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
