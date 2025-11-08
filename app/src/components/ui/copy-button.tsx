"use client";
import { Button } from "@/components/ui/button";

export default function CopyButton({ value, ariaLabel = "Copy" }: { value: string; ariaLabel?: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-label={ariaLabel}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
      }}
      title="Copy to clipboard"
    >
      Copy
    </Button>
  );
}

