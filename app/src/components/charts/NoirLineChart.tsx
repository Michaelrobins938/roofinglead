"use client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useEffect, useState } from "react";

type Point = { x: string; y: number };

export function NoirLineChart({ data, label }: { data: Point[]; label?: string }) {
  const [containerReady, setContainerReady] = useState(false);

  useEffect(() => {
    // Ensure container is ready before rendering chart
    const timer = setTimeout(() => setContainerReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!containerReady) {
    return (
      <div className="card p-5 h-[360px] flex items-center justify-center">
        <div className="animate-pulse h-48 w-full bg-gray-100 rounded"></div>
      </div>
    );
  }

  return (
    <div className="card p-5 h-[360px]">
      <div className="text-xs uppercase tracking-[0.2em] text-text-muted mb-2">{label}</div>
      <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
        <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,.08)" strokeDasharray="3 3" />
          <XAxis dataKey="x" stroke="rgba(255,255,255,.55)" tickLine={false} axisLine={{ stroke: "rgba(255,255,255,.1)" }} />
          <YAxis stroke="rgba(255,255,255,.55)" tickLine={false} axisLine={{ stroke: "rgba(255,255,255,.1)" }} />
          <Tooltip
            contentStyle={{ background: "#111316", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text)" }}
            labelStyle={{ color: "var(--gold)" }}
          />
          <Line type="monotone" dataKey="y" stroke="#C6A462" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

