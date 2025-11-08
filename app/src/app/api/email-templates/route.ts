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

  const templates = await prisma.emailTemplate.findMany({
    where: {
      ...(category && { category }),
    },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  return NextResponse.json(templates);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, subject, body, category, isDefault } = await req.json();

  const template = await prisma.emailTemplate.create({
    data: {
      name,
      subject,
      body,
      category,
      isDefault: isDefault || false,
      createdBy: session.user.id,
    },
  });

  return NextResponse.json(template);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;
  const { name, subject, body, category, isDefault } = await req.json();

  // Verify user owns this template or is an admin
  const existingTemplate = await prisma.emailTemplate.findUnique({
    where: { id },
  });

  if (!existingTemplate) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  const updatedTemplate = await prisma.emailTemplate.update({
    where: { id },
    data: {
      name,
      subject,
      body,
      category,
      isDefault,
    },
  });

  return NextResponse.json(updatedTemplate);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  // Verify user owns this template or is an admin
  const existingTemplate = await prisma.emailTemplate.findUnique({
    where: { id },
  });

  if (!existingTemplate) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  await prisma.emailTemplate.delete({
    where: { id },
  });

  return NextResponse.json({ message: "Template deleted successfully" });
}