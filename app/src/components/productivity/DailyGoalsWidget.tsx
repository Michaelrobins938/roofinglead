"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

interface DailyGoal {
  targetCalls: number;
  targetConnects: number;
  targetDemos: number;
  actualCalls: number;
  actualConnects: number;
  actualDemos: number;
  achieved: boolean;
}

export function DailyGoalsWidget() {
  const [goal, setGoal] = useState<DailyGoal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGoal();
    const interval = setInterval(fetchGoal, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  async function fetchGoal() {
    try {
      const res = await fetch("/api/daily-goals");
      const data = await res.json();
      setGoal(data);
    } catch (error) {
      console.error("Failed to fetch daily goals:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Card className="p-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-[rgba(255,255,255,0.08)] rounded w-1/2"></div>
          <div className="h-16 bg-[rgba(36,42,48,0.35)] rounded"></div>
        </div>
      </Card>
    );
  }

  if (!goal) {
    return (
      <Card className="p-4">
        <h3 className="font-semibold mb-2">Daily Goals</h3>
        <p className="text-sm text-muted-foreground">No goals set for today</p>
      </Card>
    );
  }

  const callsProgress = (goal.actualCalls / goal.targetCalls) * 100;
  const connectsProgress = (goal.actualConnects / goal.targetConnects) * 100;
  const demosProgress = (goal.actualDemos / goal.targetDemos) * 100;

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Today's Goals</h3>
        {goal.achieved && <span className="text-2xl">🎯</span>}
      </div>

      <div className="space-y-3">
        <GoalProgress
          label="Calls"
          current={goal.actualCalls}
          target={goal.targetCalls}
          progress={callsProgress}
          icon="📞"
        />
        <GoalProgress
          label="Connects"
          current={goal.actualConnects}
          target={goal.targetConnects}
          progress={connectsProgress}
          icon="✅"
        />
        <GoalProgress
          label="Demos"
          current={goal.actualDemos}
          target={goal.targetDemos}
          progress={demosProgress}
          icon="📅"
        />
      </div>

      {goal.achieved && (
        <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded text-center">
          <div className="text-sm font-medium text-green-700">Goals Achieved! 🎉</div>
        </div>
      )} 
      <p className="text-xs text-muted-foreground mt-4 text-center">AI helps you hit targets faster, freeing time for meaningful connections.</p>
    </Card>
  );
}

function GoalProgress({
  label,
  current,
  target,
  progress,
  icon,
}: {
  label: string;
  current: number;
  target: number;
  progress: number;
  icon: string;
}) {
  const isComplete = current >= target;
  const cappedProgress = Math.min(progress, 100);

  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="flex items-center gap-1">
          <span>{icon}</span>
          <span className="font-medium">{label}</span>
        </span>
        <span className={isComplete ? "text-[rgba(198,164,98,0.9)] font-semibold" : "text-muted-foreground"}>
          {current}/{target}
        </span>
      </div>
      <div className="w-full bg-[rgba(36,42,48,0.6)] rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${
            isComplete ? "bg-[rgba(198,164,98,0.85)]" : "bg-[rgba(16,185,129,0.75)]"
          }`}
          style={{ width: `${cappedProgress}%` }}
        ></div>
      </div>
    </div>
  );
}
