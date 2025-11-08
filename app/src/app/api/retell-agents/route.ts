import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const agents = await prisma.retellAgent.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ success: true, data: agents });
  } catch (error) {
    console.error("Failed to fetch Retell agents:", error);
    return NextResponse.json({ error: "Failed to fetch agents" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.user.role !== "ADMIN") return NextResponse.json({ error: "Admin access required" }, { status: 403 });

    const body = await req.json();
    const { name, agentType, voice, phone, phoneDisplay } = body;
    if (!name || !agentType) return NextResponse.json({ error: "Name and agent type are required" }, { status: 400 });

    const agent = await prisma.retellAgent.create({
      data: { name, agentType, voice, phone, phoneDisplay, editedBy: session.user.name || session.user.email },
    });
    return NextResponse.json({ success: true, data: agent, message: "Agent created successfully" });
  } catch (error) {
    console.error("Failed to create Retell agent:", error);
    return NextResponse.json({ error: "Failed to create agent" }, { status: 500 });
  }
}

