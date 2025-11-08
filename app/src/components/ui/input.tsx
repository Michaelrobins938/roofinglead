"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "bg-surface2 text-sm rounded-xl px-3 py-2 border w-full placeholder:text-text-muted",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
