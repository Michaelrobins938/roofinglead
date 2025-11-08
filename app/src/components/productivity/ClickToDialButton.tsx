"use client";

import { Button } from "@/components/ui/button";

interface ClickToDialButtonProps {
  phoneNumber: string;
  accountId?: string;
  accountName?: string;
  variant?: "default" | "outline" | "ghost" | "link";
  size?: "sm" | "md";
  className?: string;
  children?: React.ReactNode;
}

export function ClickToDialButton({
  phoneNumber,
  accountId,
  accountName,
  variant = "outline",
  size = "sm",
  className = "",
  children,
}: ClickToDialButtonProps) {
  const handleDial = async () => {
    window.open(`tel:${phoneNumber}`);

    if (accountId) {
      try {
        await fetch("/api/calls/log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId,
            phoneDialed: phoneNumber,
            outcome: "ATTEMPTING",
            timestamp: new Date().toISOString(),
          }),
        });
      } catch (error) {
        console.error("Failed to log call:", error);
      }
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleDial}
      className={className}
      title={`Call ${accountName || phoneNumber}`}
    >
      {children || (
        <>
          <span className="mr-1">📞</span>
          <span>{phoneNumber}</span>
        </>
      )}
    </Button>
  );
}

