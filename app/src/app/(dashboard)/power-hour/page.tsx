"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface PowerHourSession {
  id: string;
  isActive: boolean;
  startedAt: string;
  targetCallsPerHour: number;
  actualCalls: number;
  connects: number;
  demos: number;
}

export default function PowerHourPage() {
  const [session, setSession] = useState<PowerHourSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    fetchSession();
    const interval = setInterval(fetchSession, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (session?.isActive) {
      const interval = setInterval(() => {
        const start = new Date(session.startedAt).getTime();
        const now = Date.now();
        setElapsedTime(Math.floor((now - start) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [session]);

  async function fetchSession() {
    try {
      const res = await fetch("/api/power-hour");
      const data = await res.json();
      setSession(data);
    } catch (error) {
      console.error("Failed to fetch power hour session:", error);
    } finally {
      setLoading(false);
    }
  }

  async function startSession() {
    try {
      const res = await fetch("/api/power-hour", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", targetCallsPerHour: 15 }),
      });
      const data = await res.json();
      setSession(data);
    } catch (error) {
      console.error("Failed to start power hour:", error);
    }
  }

  async function endSession() {
    try {
      await fetch("/api/power-hour", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "end" }),
      });
      setSession(null);
    } catch (error) {
      console.error("Failed to end power hour:", error);
    }
  }

  const minutes = Math.floor(elapsedTime / 60);
  const seconds = elapsedTime % 60;
  const callsPerHour = session?.actualCalls
    ? Math.round((session.actualCalls / (elapsedTime / 3600)) * 10) / 10
    : 0;
  const isOnPace = callsPerHour >= (session?.targetCallsPerHour || 15);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">⚡ Power Hour Mode</h1>
        <p className="text-gray-600">Maximum focus. Maximum output. Let's crush it.</p>
      </div>

      {!session?.isActive ? (
        <Card className="p-8 text-center bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
          <div className="max-w-md mx-auto space-y-4">
            <div className="text-6xl">⚡</div>
            <h2 className="text-2xl font-bold">Ready to dial?</h2>
            <p className="text-gray-600">
              Power Hour mode locks you into call-only interface. Goal: 15 calls in 60 minutes.
            </p>
            <div className="bg-white rounded-lg p-4">
              <h3 className="font-semibold mb-2">What happens:</h3>
              <ul className="text-sm text-left space-y-1">
                <li>✅ Minimal distractions - focus mode activated</li>
                <li>✅ Auto-loads next best lead after each call</li>
                <li>✅ Live stats and pacing tracker</li>
                <li>✅ Bonus commission multiplier (if team-wide)</li>
              </ul>
            </div>
            <Button size="lg" onClick={startSession} className="w-full">
              Start Power Hour
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Timer and Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className={`p-6 text-center ${isOnPace ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
              <div className="text-sm text-gray-600 mb-1">ELAPSED TIME</div>
              <div className="text-4xl font-bold">
                {minutes}:{seconds.toString().padStart(2, "0")}
              </div>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-sm text-gray-600 mb-1">CALLS</div>
              <div className="text-4xl font-bold">{session.actualCalls}</div>
              <div className="text-xs text-gray-500">Target: {session.targetCallsPerHour}/hr</div>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-sm text-gray-600 mb-1">CONNECTS</div>
              <div className="text-4xl font-bold text-blue-600">{session.connects}</div>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-sm text-gray-600 mb-1">DEMOS</div>
              <div className="text-4xl font-bold text-green-600">{session.demos}</div>
            </Card>
          </div>

          {/* Pace Indicator */}
          <Card className={`p-6 ${isOnPace ? "bg-green-50 border-green-200" : "bg-yellow-50 border-yellow-200"}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium mb-1">CURRENT PACE</div>
                <div className="text-3xl font-bold">
                  {callsPerHour.toFixed(1)} calls/hour
                </div>
              </div>
              <div className="text-right">
                {isOnPace ? (
                  <div>
                    <div className="text-4xl">🔥</div>
                    <div className="text-green-600 font-medium">On Pace!</div>
                  </div>
                ) : (
                  <div>
                    <div className="text-4xl">⏰</div>
                    <div className="text-yellow-600 font-medium">Speed Up!</div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Quick Actions */}
          <div className="flex gap-4">
            <Button variant="outline" className="flex-1" onClick={() => window.location.href = "/call-queue"}>
              📞 Call Next Lead
            </Button>
            <Button variant="destructive" onClick={endSession}>
              End Session
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
