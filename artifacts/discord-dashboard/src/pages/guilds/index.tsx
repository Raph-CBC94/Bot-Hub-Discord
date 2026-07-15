import React, { useState } from "react";
import { Link } from "wouter";
import { useListGuilds } from "@workspace/api-client-react";
import { Search, Server, Users } from "lucide-react";
import { getAvatarUrl } from "@/lib/utils";

export default function GuildsList() {
  const { data: guilds, isLoading } = useListGuilds();
  const [search, setSearch] = useState("");

  const filteredGuilds = guilds?.filter(g => 
    g.name.toLowerCase().includes(search.toLowerCase()) || g.id.includes(search)
  ) || [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Guild Directory</h1>
          <p className="text-muted-foreground">Manage and configure connected servers.</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search guilds..." 
            className="w-full pl-9 pr-4 py-2 bg-card border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 bg-card rounded-lg border border-border animate-pulse" />
          ))}
        </div>
      ) : filteredGuilds.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredGuilds.map((guild) => (
            <Link key={guild.id} href={`/guilds/${guild.id}`}>
              <div className="bg-card hover:bg-muted/20 border border-border hover:border-primary/50 rounded-lg p-6 transition-all duration-200 cursor-pointer group h-full flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center overflow-hidden border border-border group-hover:shadow-[0_0_15px_rgba(99,102,241,0.3)] transition-all">
                    {guild.icon ? (
                      <img src={getAvatarUrl(guild.id, guild.icon)!} alt={guild.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-lg font-bold">{guild.name.charAt(0)}</span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-muted-foreground px-2 py-1 bg-muted/50 rounded">{guild.id}</span>
                </div>
                
                <div className="mt-auto">
                  <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">{guild.name}</h3>
                  <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-4 h-4" />
                      <span>{guild.memberCount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg p-16 text-center flex flex-col items-center">
          <Server className="w-16 h-16 text-muted-foreground opacity-20 mb-4" />
          <h3 className="text-xl font-medium mb-2">No Guilds Found</h3>
          <p className="text-muted-foreground">
            {search ? "No guilds match your search query." : "The bot is not connected to any guilds."}
          </p>
        </div>
      )}
    </div>
  );
}
