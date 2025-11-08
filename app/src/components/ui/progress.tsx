"use client";
import React from "react";
import { cn } from "@/lib/utils";

export function Progress({ value = 0, className, style }: { value?: number; className?: string; style?: React.CSSProperties }) {
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return (
    <div style={style} className={cn("w-full h-2 rounded-full bg-[color:var(--border,#e5e7eb)] overflow-hidden", className)}>
      <div
        className="h-full bg-[color:var(--gold,#C6A462)] transition-[width] duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
