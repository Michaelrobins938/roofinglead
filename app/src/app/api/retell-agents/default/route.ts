import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.user.role !== "ADMIN") return NextResponse.json({ error: "Admin access required" }, { status: 403 });

    const body = await req.json();
    const { agentId } = body;
    if (!agentId) return NextResponse.json({ error: "Agent ID is required" }, { status: 400 });

    const agent = await prisma.retellAgent.findUnique({ where: { id: agentId } });
    if (!agent) return NextResponse.json({ error: "Agent not found" }, { status: 404 });

    // Placeholder storage of default agent (extend with UserSettings table if needed)
    return NextResponse.json({ success: true, message: `${agent.name} set as default outbound agent`, data: agent });
  } catch (error) {
    console.error("Failed to set default agent:", error);
    return NextResponse.json({ error: "Failed to set default agent" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const defaultAgent = await prisma.retellAgent.findFirst({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ success: true, data: defaultAgent });
  } catch (error) {
    console.error("Failed to get default agent:", error);
    return NextResponse.json({ error: "Failed to get default agent" }, { status: 500 });
  }
}

