"use client";
import { LayoutDashboard, Phone, ChartLine, Calendar, FileText, Settings, LinkIcon, Brain } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const nav = [
  { href: "/advisor", icon: Brain, label: "Advisor" },
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/call-queue", icon: Phone, label: "Call Queue" },
  { href: "/pipeline", icon: ChartLine, label: "Pipeline" },
  { href: "/clients", icon: Calendar, label: "Booking Calendar" },
  { href: "/reports", icon: FileText, label: "Reports" },
  { href: "/quick-links", icon: LinkIcon, label: "Quick Links" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="damask-luxury min-h-screen">
      <aside className="fixed left-0 top-0 h-full w-[260px] border-r bg-surface/95 backdrop-blur-xl">
        <div className="px-5 py-6 flex items-center gap-3">
          <div className="relative h-10 w-10 rounded-full grid place-items-center border-2 shadow-elegant" style={{ borderColor: "var(--gold)" }}>
            <span className="font-display text-xl text-luxury">F</span>
          </div>
          <div>
            <div className="font-display tracking-wide heading-luxury">Forsythe</div>
            <div className="text-xs text-text-muted font-elegant">Publishing & Marketing</div>
          </div>
        </div>
        <nav className="px-3 space-y-1">
          {nav.map((item) => {
            const active = pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 focus-ring",
                  active 
                    ? "bg-gradient-to-r from-gold/20 to-gold/10 text-gold border border-gold/30 shadow-elegant" 
                    : "hover:bg-muted/40 text-text-muted hover:text-gold/80 hover:border hover:border-gold/20"
                )}
              >
                <Icon className={clsx("h-[18px] w-[18px] transition-colors", active ? "text-gold" : "text-text-muted")} />
                <span className={clsx("text-sm font-medium", active ? "text-gold" : "text-text-muted")}>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-6 left-0 w-full px-5">
          <div className="text-[10px] uppercase tracking-[0.2em] text-text-muted">DFW  Internal</div>
        </div>
      </aside>

      <main className="ml-[260px]">
        <header className="sticky top-0 z-10 border-b bg-surface/80 backdrop-blur-xl shadow-elegant">
          <div className="flex items-center justify-between px-6 py-4">
            <h1 className="font-display text-xl tracking-wide heading-luxury">Operator Workstation</h1>
            <div className="flex items-center gap-3">
              <input
                placeholder="Search accounts, calls, notes"
                className="bg-surface2 text-sm rounded-xl px-3 py-2 border border-gold/20 focus:border-gold/40 focus:ring-2 focus:ring-gold/20 transition-all duration-200 w-[340px]"
                suppressHydrationWarning
              />
              <button className="btn-elegant" suppressHydrationWarning>New Note</button>
            </div>
          </div>
        </header>

        <div className="px-8 py-8 space-y-8">{children}</div>
      </main>
    </div>
  );
}
