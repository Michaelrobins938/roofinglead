"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { showToast } from "@/components/ui/toast";

interface CallViaMyPhoneProps {
  defaultNumber?: string;
  accountId?: string;
  userId?: string;
}

export default function CallViaMyPhone({ defaultNumber, accountId, userId }: CallViaMyPhoneProps) {
  const [to, setTo] = useState(defaultNumber || "");
  const [busy, setBusy] = useState(false);
  const [callSid, setCallSid] = useState<string | null>(null);

  async function dial() {
    if (!to) {
      showToast({
        type: "error",
        title: "Phone number required",
        description: "Please enter a phone number to call"
      });
      return;
    }

    setBusy(true);
    
    try {
      const res = await fetch("/api/click-to-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, accountId, userId })
      });
      
      const result = await res.json();
      
      if (result.ok) {
        setCallSid(result.sid);
        showToast({
          type: "success",
          title: "Call initiated",
          description: "Your phone is ringing. Answer to connect to the customer."
        });
      } else {
        showToast({
          type: "error",
          title: "Call failed",
          description: result.error || "Failed to initiate call"
        });
      }
    } catch (error) {
      showToast({
        type: "error",
        title: "Call failed",
        description: "Network error. Please try again."
      });
    } finally {
      setBusy(false);
    }
  }

  async function logOutcome(outcome: string, notes?: string) {
    if (!callSid) return;

    try {
      await fetch("/api/call-outcome", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          callId: callSid,
          outcome,
          notes,
          accountId,
          userId
        })
      });
    } catch (error) {
      console.error("Failed to log call outcome:", error);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Input value={to} onChange={e => setTo(e.target.value)} placeholder="+1817…" className="w-48" />
      <Button onClick={dial} variant="outline" size="sm" disabled={busy}>
        {busy ? "Dialing…" : "Call via My Phone"}
      </Button>
    </div>
  );
}
