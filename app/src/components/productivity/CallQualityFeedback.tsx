"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

interface CallQuality {
  id: string;
  overallScore: number;
  talkListenScore: number;
  questionScore: number;
  outcomeScore: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  createdAt: string;
}

export function CallQualityFeedback({ callLogId }: { callLogId: string }) {
  const [quality, setQuality] = useState<CallQuality | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuality();
  }, [callLogId]);

  async function fetchQuality() {
    try {
      const res = await fetch("/api/call-quality", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callLogId }),
      });
      const data = await res.json();
      setQuality(data);
    } catch (error) {
      console.error("Failed to fetch call quality:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Card className="p-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-16 bg-gray-100 rounded"></div>
        </div>
      </Card>
    );
  }

  if (!quality) {
    return null;
  }

  const scoreColor =
    quality.overallScore >= 8
      ? "text-green-600"
      : quality.overallScore >= 6
      ? "text-yellow-600"
      : "text-red-600";

  const scoreBg =
    quality.overallScore >= 8
      ? "bg-green-50 border-green-200"
      : quality.overallScore >= 6
      ? "bg-yellow-50 border-yellow-200"
      : "bg-red-50 border-red-200";

  return (
    <Card className={`p-4 ${scoreBg}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Call Quality Score</h3>
        <div className={`text-3xl font-bold ${scoreColor}`}>
          {quality.overallScore.toFixed(1)}/10
        </div>
      </div>

      <div className="text-sm mb-4">{quality.feedback}</div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <ScoreBadge label="Talk/Listen" score={quality.talkListenScore} />
        <ScoreBadge label="Questions" score={quality.questionScore} />
        <ScoreBadge label="Outcome" score={quality.outcomeScore} />
      </div>

      {quality.strengths && quality.strengths.length > 0 && (
        <div className="mb-3">
          <div className="text-xs font-medium text-green-700 mb-1">✅ STRENGTHS:</div>
          <ul className="text-sm space-y-1">
            {quality.strengths.map((strength, i) => (
              <li key={i} className="text-green-700">
                • {strength}
              </li>
            ))}
          </ul>
        </div>
      )}

      {quality.improvements && quality.improvements.length > 0 && (
        <div>
          <div className="text-xs font-medium text-amber-700 mb-1">💡 IMPROVEMENTS:</div>
          <ul className="text-sm space-y-1">
            {quality.improvements.map((improvement, i) => (
              <li key={i} className="text-amber-700">
                • {improvement}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

function ScoreBadge({ label, score }: { label: string; score: number }) {
  const scoreColor =
    score >= 8 ? "bg-green-500" : score >= 6 ? "bg-yellow-500" : "bg-red-500";

  return (
    <div className="text-center">
      <div className="text-xs text-gray-600 mb-1">{label}</div>
      <div className={`${scoreColor} text-white text-sm font-bold py-1 px-2 rounded`}>
        {score.toFixed(1)}
      </div>
    </div>
  );
}
