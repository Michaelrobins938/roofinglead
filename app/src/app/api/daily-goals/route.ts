import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date")
    ? new Date(searchParams.get("date")!)
    : startOfDay(new Date());

  const goal = await prisma.dailyGoal.findUnique({
    where: {
      userId_date: {
        userId: session.user.id,
        date: startOfDay(date),
      },
    },
  });

  return NextResponse.json(goal);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const {
    date,
    targetCalls = 25,
    targetConnects = 8,
    targetDemos = 2,
  } = await req.json();

  const goalDate = date ? new Date(date) : startOfDay(new Date());

  const goal = await prisma.dailyGoal.upsert({
    where: {
      userId_date: {
        userId: session.user.id,
        date: startOfDay(goalDate),
      },
    },
    update: {
      targetCalls,
      targetConnects,
      targetDemos,
    },
    create: {
      userId: session.user.id,
      date: startOfDay(goalDate),
      targetCalls,
      targetConnects,
      targetDemos,
    },
  });

  return NextResponse.json(goal);
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { date, actualCalls, actualConnects, actualDemos } = await req.json();

  const goalDate = date ? new Date(date) : startOfDay(new Date());

  const goal = await prisma.dailyGoal.update({
    where: {
      userId_date: {
        userId: session.user.id,
        date: startOfDay(goalDate),
      },
    },
    data: {
      actualCalls: actualCalls !== undefined ? actualCalls : undefined,
      actualConnects: actualConnects !== undefined ? actualConnects : undefined,
      actualDemos: actualDemos !== undefined ? actualDemos : undefined,
      achieved:
        actualCalls !== undefined && actualConnects !== undefined && actualDemos !== undefined
          ? actualCalls >= (await prisma.dailyGoal.findUnique({
              where: {
                userId_date: {
                  userId: session.user.id,
                  date: startOfDay(goalDate),
                },
              },
            }))!.targetCalls &&
            actualConnects >= (await prisma.dailyGoal.findUnique({
              where: {
                userId_date: {
                  userId: session.user.id,
                  date: startOfDay(goalDate),
                },
              },
            }))!.targetConnects &&
            actualDemos >= (await prisma.dailyGoal.findUnique({
              where: {
                userId_date: {
                  userId: session.user.id,
                  date: startOfDay(goalDate),
                },
              },
            }))!.targetDemos
          : undefined,
    },
  });

  return NextResponse.json(goal);
}
