"use client";

import { RealTimeLeaderboard } from "@/components/productivity/RealTimeLeaderboard";
import { ActivityStreamer } from "@/components/productivity/ActivityStreamer";
import { NextBestAction } from "@/components/productivity/NextBestAction";
import { DailyGoalsWidget } from "@/components/productivity/DailyGoalsWidget";
import { Card } from "@/components/ui/card";

export default function StandupDashboard() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Daily Standup</h1>
        <p className="text-gray-600">Your morning briefing - everything you need to crush today</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Goals + Next Action */}
        <div className="space-y-6">
          <DailyGoalsWidget />
          <Card className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
            <h3 className="font-semibold mb-2">Today's Focus</h3>
            <div className="text-sm space-y-2">
              <div className="flex items-start gap-2">
                <span className="text-lg">📞</span>
                <div>
                  <div className="font-medium">Make 25 quality calls</div>
                  <div className="text-gray-600">Focus on A+ priority leads first</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-lg">🎯</span>
                <div>
                  <div className="font-medium">70% connect rate goal</div>
                  <div className="text-gray-600">Use best call times from AI advisor</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-lg">📅</span>
                <div>
                  <div className="font-medium">Book 2+ demos</div>
                  <div className="text-gray-600">Use battle cards for objections</div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Middle Column: Next Best Action */}
        <div>
          <NextBestAction />
        </div>

        {/* Right Column: Activity Stream */}
        <div>
          <ActivityStreamer />
        </div>
      </div>

      {/* Leaderboard */}
      <div>
        <RealTimeLeaderboard period="TODAY" />
      </div>

      {/* Quick Tips */}
      <Card className="p-6 bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
        <h3 className="font-semibold mb-3">💡 Pro Tips for Today</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="font-medium text-sm">Start with Power Hour</div>
            <div className="text-sm text-gray-600">
              Knock out 15 calls in the first hour - build momentum
            </div>
          </div>
          <div>
            <div className="font-medium text-sm">Use SMS Quick Responses</div>
            <div className="text-sm text-gray-600">
              Follow up voicemails with SMS in under 2 minutes
            </div>
          </div>
          <div>
            <div className="font-medium text-sm">Check Battle Cards</div>
            <div className="text-sm text-gray-600">
              Refresh objection handlers before calling competitive accounts
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

