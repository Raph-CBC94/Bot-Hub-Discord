import React, { useState } from "react";
import { useListWarnings, useListModLogs } from "@workspace/api-client-react";
import { ShieldAlert, Search } from "lucide-react";
import * as Tabs from "@radix-ui/react-tabs";

export default function ModerationTab({ guildId }: { guildId: string }) {
  const { data: warnings, isLoading: warningsLoading } = useListWarnings(guildId, {
    query: { enabled: !!guildId, queryKey: ["/api/guilds/", guildId, "/warnings"] }
  });
  
  const { data: modLogs, isLoading: logsLoading } = useListModLogs(guildId, {
    query: { enabled: !!guildId, queryKey: ["/api/guilds/", guildId, "/mod-logs"] }
  });

  const [search, setSearch] = useState("");

  const filteredWarnings = warnings?.filter(w => 
    w.userTag?.toLowerCase().includes(search.toLowerCase()) || 
    w.userId.includes(search) ||
    w.reason.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const filteredLogs = modLogs?.filter(l => 
    l.userTag?.toLowerCase().includes(search.toLowerCase()) || 
    l.userId.includes(search) ||
    l.reason.toLowerCase().includes(search.toLowerCase()) ||
    l.action.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-primary" />
          Audit Logs
        </h2>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search by user or reason..." 
            className="w-full pl-9 pr-4 py-1.5 bg-background border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Tabs.Root defaultValue="logs" className="bg-card border border-border rounded-lg overflow-hidden flex flex-col">
        <Tabs.List className="flex items-center border-b border-border bg-muted/20">
          <Tabs.Trigger value="logs" className="px-6 py-3 text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary transition-all outline-none">
            Action Logs
          </Tabs.Trigger>
          <Tabs.Trigger value="warnings" className="px-6 py-3 text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary transition-all outline-none">
            Warnings
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="logs" className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/10 border-b border-border">
                <tr>
                  <th className="px-6 py-3 font-medium">Action</th>
                  <th className="px-6 py-3 font-medium">User</th>
                  <th className="px-6 py-3 font-medium">Moderator</th>
                  <th className="px-6 py-3 font-medium">Reason</th>
                  <th className="px-6 py-3 font-medium">Duration</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logsLoading ? (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Loading audit logs...</td></tr>
                ) : filteredLogs.length > 0 ? (
                  filteredLogs.map(log => (
                    <tr key={log.id} className="hover:bg-muted/10 transition-colors">
                      <td className="px-6 py-3"><ActionBadge action={log.action} /></td>
                      <td className="px-6 py-3 font-mono">{log.userTag || log.userId}</td>
                      <td className="px-6 py-3 font-mono text-muted-foreground">{log.moderatorTag || log.moderatorId}</td>
                      <td className="px-6 py-3 max-w-[200px] truncate" title={log.reason}>{log.reason}</td>
                      <td className="px-6 py-3 text-muted-foreground">{log.duration || "-"}</td>
                      <td className="px-6 py-3 whitespace-nowrap text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">No logs found matching criteria.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Tabs.Content>

        <Tabs.Content value="warnings" className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/10 border-b border-border">
                <tr>
                  <th className="px-6 py-3 font-medium">ID</th>
                  <th className="px-6 py-3 font-medium">User</th>
                  <th className="px-6 py-3 font-medium">Moderator</th>
                  <th className="px-6 py-3 font-medium">Reason</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {warningsLoading ? (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Loading warnings...</td></tr>
                ) : filteredWarnings.length > 0 ? (
                  filteredWarnings.map(warn => (
                    <tr key={warn.id} className="hover:bg-muted/10 transition-colors">
                      <td className="px-6 py-3 font-mono text-muted-foreground text-xs">#{warn.id}</td>
                      <td className="px-6 py-3 font-mono">{warn.userTag || warn.userId}</td>
                      <td className="px-6 py-3 font-mono text-muted-foreground">{warn.moderatorTag || warn.moderatorId}</td>
                      <td className="px-6 py-3 max-w-[300px] truncate" title={warn.reason}>{warn.reason}</td>
                      <td className="px-6 py-3 whitespace-nowrap text-muted-foreground">{new Date(warn.createdAt).toLocaleString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">No warnings found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}

function ActionBadge({ action }: { action: string }) {
  const colors: Record<string, string> = {
    ban: "bg-red-500/10 text-red-500 border-red-500/20",
    kick: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    mute: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    warn: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  };
  
  const colorClass = colors[action.toLowerCase()] || "bg-muted text-muted-foreground border-border";
  
  return (
    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${colorClass}`}>
      {action}
    </span>
  );
}
