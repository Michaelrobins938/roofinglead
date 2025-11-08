export type RetellAgentPayload = {
  agentId: string;
  to?: string;
  meta?: Record<string, unknown>;
};

const RETELL_API_KEY = process.env.RETELL_API_KEY || "";
const RETELL_BASE = process.env.RETELL_API_BASE || "https://api.retellai.com";

function authHeaders() {
  if (!RETELL_API_KEY) throw new Error("RETELL_API_KEY missing");
  return {
    Authorization: `Bearer ${RETELL_API_KEY}`,
    "Content-Type": "application/json",
  } as const;
}

/** Start a test/preview call. Replace path with your Retell endpoint. */
export async function retellStartTestCall(payload: RetellAgentPayload) {
  const res = await fetch(`${RETELL_BASE}/v1/calls:test`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Retell start call failed: ${res.status} ${text}`);
  }
  return res.json();
}

