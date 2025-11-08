"use client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useEffect, useState } from "react";

interface PerformanceData {
  x: string;
  y: number;
  connects: number;
  demos: number;
}

interface PerformanceTrendsChartProps {
  data: PerformanceData[];
  loading?: boolean;
}

export function PerformanceTrendsChart({ data, loading = false }: PerformanceTrendsChartProps) {
  const [containerReady, setContainerReady] = useState(false);

  useEffect(() => {
    // Ensure container is ready before rendering chart
    const timer = setTimeout(() => setContainerReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="h-64 w-full flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-32 mb-4"></div>
          <div className="h-48 w-full bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="h-64 w-full flex items-center justify-center text-gray-500">
        <div className="text-center">
          <div className="text-lg font-medium mb-2">No Data Available</div>
          <div className="text-sm">Start making calls to see performance trends</div>
        </div>
      </div>
    );
  }

  if (!containerReady) {
    return (
      <div className="h-64 w-full flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-48 w-full bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-64 w-full min-w-[300px]">
      <ResponsiveContainer width="100%" height="100%" minWidth={300} minHeight={200}>
        <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,.08)" strokeDasharray="3 3" />
          <XAxis
            dataKey="x"
            stroke="rgba(255,255,255,.55)"
            tickLine={false}
            axisLine={{ stroke: "rgba(255,255,255,.1)" }}
            fontSize={12}
          />
          <YAxis
            stroke="rgba(255,255,255,.55)"
            tickLine={false}
            axisLine={{ stroke: "rgba(255,255,255,.1)" }}
            fontSize={12}
          />
          <Tooltip
            contentStyle={{
              background: "#111316",
              border: "1px solid var(--border)",
              borderRadius: 12,
              color: "var(--text)"
            }}
            labelStyle={{ color: "var(--gold)" }}
            formatter={(value: number, name: string) => [
              value,
              name === 'y' ? 'Calls' : name === 'connects' ? 'Connects' : 'Demos'
            ]}
          />
          <Legend
            wrapperStyle={{
              color: "rgba(255,255,255,.7)",
              fontSize: "12px",
              paddingTop: "10px"
            }}
          />
          <Line
            type="monotone"
            dataKey="y"
            stroke="#C6A462"
            strokeWidth={2.5}
            dot={false}
            name="Calls"
          />
          <Line
            type="monotone"
            dataKey="connects"
            stroke="#10b981"
            strokeWidth={2.5}
            dot={false}
            name="Connects"
          />
          <Line
            type="monotone"
            dataKey="demos"
            stroke="#f59e0b"
            strokeWidth={2.5}
            dot={false}
            name="Demos"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}







