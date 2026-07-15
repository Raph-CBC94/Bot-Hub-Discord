import React from "react";
import { Link } from "wouter";
import { useGetBotStats, useListGuilds } from "@workspace/api-client-react";
import { Activity, Users, Zap, Server } from "lucide-react";
import { formatUptime, getAvatarUrl } from "@/lib/utils";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetBotStats();
  const { data: guilds, isLoading: guildsLoading } = useListGuilds();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Command Center</h1>
        <p className="text-muted-foreground">Real-time telemetry and system overview.</p>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-card rounded-lg border border-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="Active Guilds" 
            value={stats?.guildCount.toLocaleString() || "0"} 
            icon={Server} 
            trend="Connected"
          />
          <StatCard 
            title="Total Users" 
            value={stats?.userCount.toLocaleString() || "0"} 
            icon={Users} 
            trend="Monitored"
          />
          <StatCard 
            title="System Uptime" 
            value={stats ? formatUptime(stats.uptime) : "0d 0h 0m"} 
            icon={Activity} 
            trend="Continuous"
          />
          <StatCard 
            title="API Latency" 
            value={`${stats?.ping || 0}ms`} 
            icon={Zap} 
            trend="Healthy"
            valueColor={stats && stats.ping < 100 ? "text-emerald-400" : "text-amber-400"}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Managed Guilds</h2>
            <Link href="/guilds" className="text-sm text-primary hover:underline">
              View all
            </Link>
          </div>
          
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            {guildsLoading ? (
              <div className="p-8 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : guilds && guilds.length > 0 ? (
              <div className="divide-y divide-border">
                {guilds.slice(0, 5).map(guild => (
                  <Link key={guild.id} href={`/guilds/${guild.id}`} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden border border-border group-hover:border-primary/50 transition-colors">
                        {guild.icon ? (
                          <img src={getAvatarUrl(guild.id, guild.icon)!} alt={guild.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-sm font-semibold">{guild.name.charAt(0)}</span>
                        )}
                      </div>
                      <div>
                        <div className="font-medium group-hover:text-primary transition-colors">{guild.name}</div>
                        <div className="text-xs text-muted-foreground">{guild.memberCount.toLocaleString()} members</div>
                      </div>
                    </div>
                    <Server className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
                <Server className="w-12 h-12 mb-4 opacity-20" />
                <p>No guilds connected to the system.</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Quick Actions</h2>
          <div className="grid gap-4">
            <div className="bg-card border border-border rounded-lg p-5">
              <h3 className="font-medium mb-2 text-sm text-muted-foreground uppercase tracking-wider">System Status</h3>
              <div className="flex justify-between items-end">
                <span className="text-2xl font-mono">{stats?.status || "UNKNOWN"}</span>
                <span className="text-xs text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">Operational</span>
              </div>
            </div>
            
            <div className="bg-card border border-border rounded-lg p-5">
              <h3 className="font-medium mb-2 text-sm text-muted-foreground uppercase tracking-wider">Commands Executed</h3>
              <div className="flex justify-between items-end">
                <span className="text-3xl font-mono text-primary">{stats?.commandsRun.toLocaleString() || "0"}</span>
                <span className="text-xs text-muted-foreground">Since boot</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, valueColor }: { title: string, value: string, icon: React.ElementType, trend: string, valueColor?: string }) {
  return (
    <div className="bg-card border border-border rounded-lg p-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-500">
        <Icon className="w-16 h-16" />
      </div>
      <div className="flex justify-between items-start mb-4 relative z-10">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div className="relative z-10">
        <div className={`text-3xl font-bold font-mono tracking-tight ${valueColor || ""}`}>{value}</div>
        <p className="text-xs text-muted-foreground mt-2">{trend}</p>
      </div>
      <div className="absolute bottom-0 left-0 h-1 bg-primary/20 w-full">
        <div className="h-full bg-primary w-1/3" />
      </div>
    </div>
  );
}
