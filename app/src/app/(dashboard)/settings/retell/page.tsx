import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import CopyButton from "@/components/ui/copy-button";

export const dynamic = "force-dynamic";

// Mock data for testing
const mockAgents = [
  {
    id: "1",
    name: "forsythe outbound",
    agentType: "SINGLE_PROMPT",
    voice: "Alloy",
    phone: "+18172855295",
    phoneDisplay: "(817) 285-5295",
    editedAt: new Date(),
    editedBy: "Admin",
    isDefaultOutbound: true,
  },
  {
    id: "2", 
    name: "forsythe inbound",
    agentType: "CONVERSATION_FLOW",
    voice: "Nova",
    phone: "+18172855296",
    phoneDisplay: "(817) 285-5296",
    editedAt: null,
    editedBy: null,
    isDefaultOutbound: false,
  }
];

export default async function RetellSettingsPage() {
  const agents = mockAgents;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Retell Agents</h1>
        <p className="text-sm text-muted-foreground">Manage your call agents, defaults, and imports.</p>
      </div>

      {/* Import CSV */}
      <div className="flex items-center gap-3 p-4 rounded-xl border">
        <Input type="file" name="file" accept=".csv" className="max-w-sm" />
        <Button type="button">Import CSV</Button>
      </div>

      {/* Agents Table */}
      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Agent</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Voice</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Edited</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {agents.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <span>{a.name}</span>
                    {a.isDefaultOutbound && <Badge variant="secondary">Default Outbound</Badge>}
                  </div>
                </TableCell>
                <TableCell>{a.agentType.replace("_", " ")}</TableCell>
                <TableCell>{a.voice || "—"}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums">{a.phoneDisplay || "—"}</span>
                    {a.phone && <CopyButton value={a.phone} ariaLabel="Copy E.164" />}
                  </div>
                </TableCell>
                <TableCell>
                  {a.editedAt ? (
                    <time dateTime={a.editedAt.toISOString()}>
                      {new Date(a.editedAt).toLocaleString()}
                    </time>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {/* Set Default */}
                    {!a.isDefaultOutbound && (
                      <Button type="button" variant="outline" size="sm">Set default</Button>
                    )}
                    {/* Test Call */}
                    <Button type="button" variant="outline" size="sm">Test call</Button>
                    {/* Delete */}
                    <Button type="button" variant="destructive" size="sm">Delete</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {agents.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No agents yet. Import a CSV to get started.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

