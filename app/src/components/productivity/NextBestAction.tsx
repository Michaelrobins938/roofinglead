"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface NextAction {
  account: {
    id: string;
    name: string;
    phone: string;
    vertical: string;
  };
  score: number;
  reason: string;
  suggestedAction: string;
}

export function NextBestAction() {
  const [actions, setActions] = useState<NextAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNextActions();
  }, []);

  async function fetchNextActions() {
    try {
      const res = await fetch("/api/next-best-action");
      const data = await res.json();
      setActions(data);
    } catch (error) {
      console.error("Failed to fetch next best actions:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-[rgba(255,255,255,0.08)] rounded w-1/3 mb-4"></div>
          <div className="h-24 bg-[rgba(36,42,48,0.35)] rounded"></div>
        </div>
      </Card>
    );
  }

  const topAction = actions[0];

  if (!topAction) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-2">Next Best Action</h3>
        <p className="text-muted-foreground">No recommended actions right now.</p>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-[rgba(30,35,40,0.9)] via-[rgba(17,26,30,0.95)] to-[rgba(11,13,22,0.95)] border border-border/60 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">Your Next Best Lead</h3>
          <p className="text-sm text-muted-foreground/90">AI-recommended priority call</p>
          <p className="text-xs text-muted-foreground mt-1">AI identifies your next best action, so you can focus your energy where it matters most: building relationships.</p>
        </div>
        <div className="px-3 py-1 bg-[rgba(198,164,98,0.15)] text-[rgb(198,164,98)] rounded-full text-sm font-medium border border-[rgba(198,164,98,0.3)]">
          Score: {topAction.score}
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <div className="text-xl font-bold">{topAction.account.name}</div>
          <div className="text-sm text-muted-foreground">{topAction.account.vertical}</div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">📞</span>
          <span className="font-mono">{topAction.account.phone}</span>
        </div>

        <div className="p-3 rounded-lg border border-border/60 bg-[rgba(36,42,48,0.65)]">
          <div className="text-xs font-medium text-muted-foreground mb-1">WHY CALL NOW:</div>
          <div className="text-sm">{topAction.reason}</div>
        </div>

        <div className="p-3 rounded-lg border border-[rgba(198,164,98,0.35)] bg-[rgba(198,164,98,0.1)]">
          <div className="text-xs font-medium text-[rgba(198,164,98,0.8)] mb-1">SUGGESTED ACTION:</div>
          <div className="text-sm font-medium text-[rgba(198,164,98,1)]">{topAction.suggestedAction}</div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button asChild className="flex-1">
            <Link href={`/accounts/${topAction.account.id}`}>View Account</Link>
          </Button>
          <Button
            variant="outline"
            className="flex-1 border-border/60 text-foreground hover:bg-[rgba(36,42,48,0.75)]"
            onClick={() => window.open(`tel:${topAction.account.phone}`)}
          >
            📞 Call Now
          </Button>
        </div>
      </div>

      {actions.length > 1 && (
        <div className="mt-4 pt-4 border-t">
          <div className="text-xs font-medium text-muted-foreground mb-2">OTHER PRIORITY LEADS:</div>
          <div className="space-y-1">
            {actions.slice(1, 4).map((action) => (
              <Link
                key={action.account.id}
                href={`/accounts/${action.account.id}`}
                className="block text-sm p-2 rounded transition-colors hover:bg-[rgba(36,42,48,0.7)]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{action.account.name}</span>
                  <span className="text-xs text-muted-foreground">Score: {action.score}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
