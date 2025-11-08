"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Home,
  Phone,
  Workflow,
  Users,
  Calendar,
  FileText,
  DollarSign,
  BarChart3,
  Brain,
  Settings,
  Target,
  Menu,
  X,
  ChevronRight,
  TrendingUp
} from "lucide-react";

const navigation = [
  { name: 'Overview', href: '/unified-dashboard', icon: Home },
  { name: 'Lead Management', href: '/unified-dashboard#leads', icon: Users },
  { name: 'Lead Discovery', href: '/unified-dashboard#lead-discovery', icon: Target },
  { name: 'Call Queue', href: '/call-queue', icon: Phone },
  { name: 'Pipeline', href: '/pipeline', icon: Workflow },
  { name: 'Calendar', href: '/clients', icon: Calendar },
  { name: 'Advisor', href: '/advisor', icon: Brain },
  { name: 'Analytics', href: '/reports', icon: BarChart3 },
  { name: 'Payouts', href: '/payouts', icon: DollarSign },
  { name: 'Resources', href: '/resources', icon: FileText },
  { name: 'Settings', href: '/settings', icon: Settings },
];

interface MobileNavigationProps {
  className?: string;
}

export function MobileNavigation({ className }: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  // Client-side only initialization
  useEffect(() => {
    setIsOpen(false);
  }, []);

  const pathname = usePathname();

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={toggleMenu}
        className={cn(
          "lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg",
          "bg-card border border-border shadow-lg",
          "hover:bg-accent transition-colors",
          className
        )}
        aria-label="Toggle navigation menu"
        suppressHydrationWarning
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Menu className="h-6 w-6" />
        )}
      </button>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={toggleMenu}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        </div>
      )}

      {/* Mobile Menu */}
      <div
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-80 bg-card border-r border-border",
          "transform transition-transform duration-300 ease-in-out lg:hidden",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center ring-2 ring-gold/20">
              <span className="text-gold-foreground font-display font-bold text-lg">F</span>
            </div>
            <span className="text-xl font-display font-bold text-text">Forsythe</span>
          </div>
          <button
            onClick={toggleMenu}
            className="p-2 rounded-lg hover:bg-accent transition-colors"
            suppressHydrationWarning
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={(e) => {
                    // Close menu when navigating
                    setIsOpen(false);
                  }}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 rounded-lg",
                    "transition-all duration-200 group",
                    isActive
                      ? "bg-gold text-gold-foreground shadow-md"
                      : "text-text hover:bg-surface-2 hover:text-text"
                  )}
                >
                  <div className="flex items-center space-x-3">
                    <item.icon className={cn(
                      "h-5 w-5 transition-colors",
                      isActive ? "text-gold-foreground" : "text-text-muted group-hover:text-text"
                    )} />
                    <span className="font-medium">{item.name}</span>
                  </div>
                  <ChevronRight className={cn(
                    "h-4 w-4 transition-all",
                    isActive ? "text-gold-foreground" : "text-text-muted group-hover:text-text group-hover:translate-x-1"
                  )} />
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <div className="text-xs text-text-muted text-center">
            Forsythe Dashboard v1.0
          </div>
          <div className="text-xs text-text-muted text-center mt-1">
            Speed from AI, loyalty from humans.
          </div>
        </div>
      </div>
    </>
  );
}

interface MobileBottomNavigationProps {
  className?: string;
}

export function MobileBottomNavigation({ className }: MobileBottomNavigationProps) {
  const pathname = usePathname();

  const bottomNavItems = [
    { name: 'Overview', href: '/unified-dashboard', icon: Home },
    { name: 'Calls', href: '/call-queue', icon: Phone },
    { name: 'Pipeline', href: '/pipeline', icon: Workflow },
    { name: 'Analytics', href: '/reports', icon: BarChart3 },
    { name: 'More', href: '/settings', icon: Settings },
  ];

  return (
    <div className={cn(
      "fixed bottom-0 left-0 right-0 z-50 lg:hidden",
      "bg-surface border-t border-border",
      "safe-area-pb",
      className
    )}>
      <div className="flex items-center justify-around py-2">
        {bottomNavItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex flex-col items-center space-y-1 p-2 rounded-lg",
                "transition-all duration-200 min-w-0 flex-1",
                isActive
                  ? "text-gold"
                  : "text-text-muted hover:text-text"
              )}
            >
              <item.icon className={cn(
                "h-5 w-5 transition-all",
                isActive && "scale-110"
              )} />
              <span className="text-xs font-medium truncate max-w-full">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
      <div className="text-xs text-text-muted text-center py-1">
        Speed from AI, loyalty from humans.
      </div>
    </div>
  );
}
