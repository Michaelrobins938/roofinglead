"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SmsComposer({ to: initialTo = "", accountId, contactId, onSent }: { to?: string; accountId?: string; contactId?: string; onSent?: () => void }) {
  const [to, setTo] = useState(initialTo);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/sms/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, text, accountId, contactId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Send failed");
      setText("");
      onSent?.();
    } catch (e: any) {
      setError(e?.message || "Failed to send");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="text-sm text-muted-foreground">Send SMS</div>
      <Input placeholder="To (+1...)" value={to} onChange={(e) => setTo(e.target.value)} />
      <textarea className="w-full border rounded-md p-2 h-28 bg-background" placeholder="Message..." value={text} onChange={(e) => setText(e.target.value)} />
      {error && <div className="text-xs text-red-600">{error}</div>}
      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={sending || !to || !text} onClick={send}>
          {sending ? "Sending..." : "Send"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setText("")}>Clear</Button>
      </div>
    </div>
  );
}

