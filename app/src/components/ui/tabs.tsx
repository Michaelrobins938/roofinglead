"use client";
import React from "react";

export function Tabs({ children, className }: { children: React.ReactNode; className?: string; defaultValue?: string }) {
  return <div className={className}>{children}</div>;
}

export function TabsList({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function TabsTrigger({ children, className, value }: { children: React.ReactNode; className?: string; value: string }) {
  return <button type="button" className={className}>{children}</button>;
}

export function TabsContent({ children, className, value }: { children: React.ReactNode; className?: string; value: string }) {
  return <div className={className}>{children}</div>;
}

