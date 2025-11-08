export function CallDrawer({ account }: { account: { name?: string; city?: string | null; vertical?: string | null; priorityTier?: string | null } }) {
  return (
    <div className="card p-5 w-[440px]">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-medium">{account.name}</div>
          <div className="text-xs text-text-muted">
            {account.city} {" "}
            {account.vertical} {" "}
            {account.priorityTier}
          </div>
        </div>
        <a href="/quick-links/retell" className="text-sm text-gold hover:underline">
          Open Retell
        </a>
      </div>

      <div className="mt-5 space-y-3">
        <button className="w-full rounded-xl border px-3 py-2 hover:bg-muted/40">Run Live Demo</button>
        <textarea placeholder="Notes" className="w-full rounded-xl border bg-surface2 p-3 h-24"></textarea>
        <div className="grid grid-cols-3 gap-2">
          {["No Answer", "Voicemail", "Connected", "Qualified", "Demo Set", "DNC"].map((d) => (
            <button key={d} className="rounded-xl border px-2 py-2 text-sm hover:bg-muted/40">
              {d}
            </button>
          ))}
        </div>
        <button className="mt-2 w-full rounded-xl px-3 py-2 bg-gold text-black hover:opacity-90">Log Call</button>
      </div>
    </div>
  );
}

