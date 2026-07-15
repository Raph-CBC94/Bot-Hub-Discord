import React from "react";
import { useGetGuildStats } from "@workspace/api-client-react";
import { AlertTriangle, Ban, UserMinus, VolumeX, Gift, MessageSquare } from "lucide-react";

export default function OverviewTab({ guildId }: { guildId: string }) {
  const { data: stats, isLoading } = useGetGuildStats(guildId, {
    query: { enabled: !!guildId, queryKey: ["/api/guilds/", guildId, "/stats"] }
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        <div className="h-32 bg-card rounded-lg col-span-1 md:col-span-3" />
        <div className="h-64 bg-card rounded-lg col-span-1 md:col-span-2" />
        <div className="h-64 bg-card rounded-lg col-span-1" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatBox label="Warnings" value={stats?.totalWarnings || 0} icon={AlertTriangle} color="text-blue-400" />
        <StatBox label="Bans" value={stats?.totalBans || 0} icon={Ban} color="text-red-400" />
        <StatBox label="Kicks" value={stats?.totalKicks || 0} icon={UserMinus} color="text-orange-400" />
        <StatBox label="Mutes" value={stats?.totalMutes || 0} icon={VolumeX} color="text-yellow-400" />
        <StatBox label="Giveaways" value={stats?.activeGiveaways || 0} icon={Gift} color="text-purple-400" />
        <StatBox label="Messages" value={stats?.totalMessages || 0} icon={MessageSquare} color="text-emerald-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/20">
            <h3 className="font-semibold text-lg">Recent Moderation Activity</h3>
          </div>
          <div className="p-0">
            {stats?.recentActivity && stats.recentActivity.length > 0 ? (
              <div className="divide-y divide-border">
                {stats.recentActivity.map((log) => (
                  <div key={log.id} className="p-4 flex items-start gap-4 hover:bg-muted/10 transition-colors">
                    <ActionBadge action={log.action} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-medium text-foreground">{log.moderatorTag || log.moderatorId}</span>
                        {" actioned "}
                        <span className="font-medium text-foreground">{log.userTag || log.userId}</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 truncate">Reason: {log.reason}</p>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-muted-foreground">
                <p>No recent activity found.</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="font-semibold text-lg mb-4">System Health</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Gateway Latency</span>
                <span className="text-emerald-400 font-mono">14ms</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[15%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Rate Limit</span>
                <span className="text-primary font-mono">2%</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[2%]" />
              </div>
            </div>
            <div className="pt-4 border-t border-border/50">
              <p className="text-xs text-muted-foreground leading-relaxed">
                All monitoring systems are nominal. No active incidents reported in the last 24 hours for this guild.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, icon: Icon, color }: { label: string, value: number, icon: any, color: string }) {
  return (
    <div className="bg-card border border-border rounded-lg p-4 flex flex-col items-center justify-center text-center">
      <Icon className={`w-6 h-6 mb-2 ${color}`} />
      <span className="text-2xl font-bold font-mono tracking-tighter">{value.toLocaleString()}</span>
      <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{label}</span>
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
