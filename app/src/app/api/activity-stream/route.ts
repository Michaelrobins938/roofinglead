import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subHours } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const hours = parseInt(searchParams.get("hours") || "24");
    const since = subHours(new Date(), hours);

    // Get recent activities across all users (team-wide stream)
    const activities = await prisma.activity.findMany({
      where: {
        createdAt: {
          gte: since,
        },
        type: {
          in: ["DEMO_SET", "WON", "CALL_LOGGED", "NOTE"], // Filter important activities
        },
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
        account: {
          select: { id: true, name: true },
        },
        deal: {
          select: { id: true, stage: true, amount: true, plan: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    // Enrich with human-readable messages
    const enriched = activities.map((activity) => {
      let message = "";
      let icon = "";
      let color = "gray";

      switch (activity.type) {
        case "DEMO_SET":
          message = `booked a demo with ${activity.account?.name}`;
          icon = "📅";
          color = "blue";
          break;
        case "WON":
          message = `closed ${activity.account?.name} - ${activity.deal?.plan || "deal"} plan`;
          icon = "🎉";
          color = "green";
          if (activity.deal?.amount) {
            message += ` ($${(activity.deal.amount / 100).toLocaleString()})`;
          }
          break;
        case "CALL_LOGGED":
          message = `called ${activity.account?.name}`;
          icon = "📞";
          color = "gray";
          break;
        case "NOTE":
          message = `added note to ${activity.account?.name}`;
          icon = "📝";
          color = "gray";
          break;
        default:
          message = activity.type.toLowerCase().replace("_", " ");
          icon = "•";
      }

      return {
        ...activity,
        message,
        icon,
        color,
      };
    });

    return NextResponse.json(enriched);
  } catch (error) {
    console.error("Error fetching activities:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}