import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "secondary" | "outline";

export function Badge({ className, children, variant = "default" }: { className?: string; children: React.ReactNode; variant?: BadgeVariant }) {
  const variants: Record<BadgeVariant, string> = {
    default: "bg-muted/30 text-text border-border",
    secondary: "bg-surface-2 text-text border-border",
    outline: "bg-transparent text-text border-border",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs border", variants[variant], className)}>
      {children}
    </span>
  );
}
