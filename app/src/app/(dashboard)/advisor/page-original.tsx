"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Account { id: string; name: string; city?: string; vertical?: string; priorityTier?: string; }

export default function AdvisorPage() {
  const [q, setQ] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selected, setSelected] = useState<Account | null>(null);
  const [advisor, setAdvisor] = useState<any | null>(null);
  const [bestTimes, setBestTimes] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    async function search() {
      if (!q || q.length < 2) { setAccounts([]); return; }
      try {
        const res = await fetch(`/api/accounts?q=${encodeURIComponent(q)}&limit=20`, { cache: 'no-store', signal: ctrl.signal });
        const json = await res.json();
        setAccounts(json?.data || []);
      } catch {}
    }
    const t = setTimeout(search, 250);
    return () => { clearTimeout(t); ctrl.abort(); }
  }, [q]);

  const header = useMemo(() => selected ? `${selected.name} — ${selected.city || ''}` : 'Advisor', [selected]);

  async function loadAdvisor(a: Account) {
    setLoading(true);
    setSelected(a);
    try {
      const [advRes, btRes] = await Promise.all([
        fetch(`/api/accounts/${a.id}/advisor`, { cache: 'no-store' }),
        fetch(`/api/accounts/${a.id}/best-times`, { cache: 'no-store' }),
      ]);
      const adv = await advRes.json();
      const bt = await btRes.json();
      setAdvisor(adv?.data || null);
      setBestTimes(bt?.data || null);
    } catch (e) {
      setAdvisor(null); setBestTimes(null);
    } finally { setLoading(false); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{header}</h1>
      </div>

      <div className="flex items-center space-x-3">
        <Input placeholder="Search accounts…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-md" />
        <div className="text-sm text-muted-foreground">Type 2+ characters</div>
      </div>

      {accounts.length > 0 && (
        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map(a => (
            <Card key={a.id} className="cursor-pointer hover:shadow" onClick={() => loadAdvisor(a)}>
              <CardContent className="p-4">
                <div className="font-medium">{a.name}</div>
                <div className="text-xs text-muted-foreground">{a.city} • {a.vertical} • {a.priorityTier}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {loading && (
        <Card><CardContent className="p-6">Loading advisor…</CardContent></Card>
      )}

      {advisor && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Who to Speak To</CardTitle></CardHeader>
            <CardContent>
              <ul className="text-sm list-disc pl-5">
                {(advisor.whoToSpeakTo || []).map((c: any, i: number) => (
                  <li key={i}>{c.name || c.role} {c.role && c.name ? `- ${c.role}` : ''}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Best Times to Call</CardTitle></CardHeader>
            <CardContent>
              <ul className="text-sm list-disc pl-5">
                {(bestTimes?.suggestions || []).map((s: any, i: number) => (
                  <li key={i}>{s.label}{s.successRate ? ` • ${s.successRate}% success` : ''}</li>
                ))}
                {(!bestTimes || (bestTimes?.suggestions || []).length === 0) && (
                  <li className="text-muted-foreground">Insufficient data — using generic suggestions</li>
                )}
              </ul>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader><CardTitle>Suggested Approach</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{advisor.suggestedApproach}</p>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader><CardTitle>Script</CardTitle></CardHeader>
            <CardContent>
              <pre className="text-sm whitespace-pre-wrap">{advisor.script}</pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Hints & Tips</CardTitle></CardHeader>
            <CardContent>
              <ul className="text-sm list-disc pl-5">
                {(advisor.hints || []).map((h: string, i: number) => (<li key={i}>{h}</li>))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Pitfalls</CardTitle></CardHeader>
            <CardContent>
              <ul className="text-sm list-disc pl-5">
                {(advisor.pitfalls || []).map((h: string, i: number) => (<li key={i}>{h}</li>))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

