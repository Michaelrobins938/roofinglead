import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");

  const templates = await prisma.smsTemplate.findMany({
    where: {
      isActive: true,
      ...(category && { category }),
    },
    orderBy: [{ category: "asc" }, { usageCount: "desc" }],
  });

  return NextResponse.json(templates);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, category, content, variables } = await req.json();

  const template = await prisma.smsTemplate.create({
    data: {
      name,
      category,
      content,
      variables: variables || [],
      createdBy: session.user.id,
      isActive: true,
    },
  });

  return NextResponse.json(template);
}
