"use client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function DemoPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-background to-muted">
      <div className="w-full max-w-md card p-8 space-y-6 text-center">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="h-12 w-12 rounded-full grid place-items-center border-2" style={{ borderColor: "var(--gold)" }}>
            <span className="font-display text-2xl text-gold">F</span>
          </div>
          <div>
            <h1 className="font-display text-2xl tracking-wide">Forsythe</h1>
            <div className="text-sm text-text-muted">Employee Dashboard</div>
          </div>
        </div>
        
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Demo Access</h2>
          <p className="text-text-muted">
            Access the dashboard without authentication for demo purposes.
          </p>
        </div>

        <div className="space-y-3">
          <Button 
            onClick={() => router.push("/dashboard")}
            variant="primary" 
            className="w-full"
            size="lg"
          >
            Enter Dashboard
          </Button>
          
          <Button 
            onClick={() => router.push("/payouts")}
            variant="outline" 
            className="w-full"
            size="lg"
          >
            View Payouts
          </Button>
          
          <Button 
            onClick={() => router.push("/pipeline")}
            variant="outline" 
            className="w-full"
            size="lg"
          >
            View Pipeline
          </Button>
        </div>

        <div className="text-xs text-text-muted pt-4 border-t">
          This is a demo version with authentication temporarily disabled.
        </div>
      </div>
    </div>
  );
}




