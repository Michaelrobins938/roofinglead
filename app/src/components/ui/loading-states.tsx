"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface LoadingSkeletonProps {
  className?: string;
  height?: string;
  width?: string;
  rounded?: boolean;
}

export function LoadingSkeleton({ 
  className, 
  height = "h-4", 
  width = "w-full", 
  rounded = true 
}: LoadingSkeletonProps) {
  return (
    <div
      className={cn(
        "loading-shimmer animate-pulse",
        height,
        width,
        rounded && "rounded-md",
        className
      )}
    />
  );
}

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LoadingSpinner({ size = "md", className }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8"
  };

  return (
    <div
      className={cn(
        "loading-spin rounded-full border-2 border-current border-t-transparent",
        sizeClasses[size],
        className
      )}
    />
  );
}

interface LoadingDotsProps {
  className?: string;
}

export function LoadingDots({ className }: LoadingDotsProps) {
  return (
    <div className={cn("flex space-x-1", className)}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-2 w-2 rounded-full bg-current animate-bounce"
          style={{
            animationDelay: `${i * 0.1}s`,
            animationDuration: "0.6s"
          }}
        />
      ))}
    </div>
  );
}

interface LoadingCardProps {
  className?: string;
  lines?: number;
}

export function LoadingCard({ className, lines = 3 }: LoadingCardProps) {
  return (
    <div className={cn("space-y-3 p-4", className)}>
      <LoadingSkeleton height="h-6" width="w-3/4" />
      {Array.from({ length: lines - 1 }).map((_, i) => (
        <LoadingSkeleton key={i} height="string" width="w-full" />
      ))}
    </div>
  );
}

interface LoadingButtonProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function LoadingButton({ className, size = "md" }: LoadingButtonProps) {
  const sizeClasses = {
    sm: "h-8 px-3",
    md: "h-10 px-4",
    lg: "h-12 px-6"
  };

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-md border border-input bg-background",
        "loading-shimmer",
        sizeClasses[size],
        className
      )}
    >
      <LoadingSpinner size="sm" className="mr-2" />
      Loading...
    </div>
  );
}

interface LoadingTableProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export function LoadingTable({ rows = 5, columns = 4, className }: LoadingTableProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {/* Header */}
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: columns }).map((_, i) => (
          <LoadingSkeleton key={i} height="h-4" />
        ))}
      </div>
      
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <LoadingSkeleton key={colIndex} height="h-4" />
          ))}
        </div>
      ))}
    </div>
  );
}

interface LoadingChartProps {
  className?: string;
}

export function LoadingChart({ className }: LoadingChartProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex justify-between items-center">
        <LoadingSkeleton height="h-6" width="w-32" />
        <LoadingSkeleton height="h-4" width="w-24" />
      </div>
      
      <div className="h-64 flex items-end justify-between space-x-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="loading-shimmer rounded-t-md flex-1"
            style={{
              height: `${Math.random() * 60 + 40}%`,
              animationDelay: `${i * 0.1}s`
            }}
          />
        ))}
      </div>
      
      <div className="flex justify-between">
        {Array.from({ length: 8 }).map((_, i) => (
          <LoadingSkeleton key={i} height="h-3" width="w-8" />
        ))}
      </div>
    </div>
  );
}

interface LoadingGridProps {
  items?: number;
  className?: string;
}

export function LoadingGrid({ items = 6, className }: LoadingGridProps) {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", className)}>
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="space-y-3 p-4 border rounded-lg">
          <LoadingSkeleton height="h-6" width="w-3/4" />
          <LoadingSkeleton height="h-4" width="w-full" />
          <LoadingSkeleton height="h-4" width="w-1/2" />
          <div className="pt-2">
            <LoadingSkeleton height="h-8" width="w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
  className?: string;
}

export function LoadingOverlay({ isVisible, message = "Loading...", className }: LoadingOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className={cn(
      "fixed inset-0 bg-background/80 backdrop-blur-sm z-50",
      "flex items-center justify-center",
      className
    )}>
      <div className="bg-card border rounded-lg p-6 shadow-lg">
        <div className="flex items-center space-x-3">
          <LoadingSpinner size="md" />
          <span className="text-sm font-medium">{message}</span>
        </div>
      </div>
    </div>
  );
}

interface LoadingStateProps {
  isLoading: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
}

export function LoadingState({ 
  isLoading, 
  children, 
  fallback,
  className 
}: LoadingStateProps) {
  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)}>
        {fallback || <LoadingCard />}
      </div>
    );
  }

  return <>{children}</>;
}

