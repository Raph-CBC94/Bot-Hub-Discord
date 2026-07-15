import React from "react";
import { useRoute, Link } from "wouter";
import { useGetGuild } from "@workspace/api-client-react";
import { ChevronRight, Server } from "lucide-react";
import { getAvatarUrl } from "@/lib/utils";
import * as Tabs from "@radix-ui/react-tabs";

import OverviewTab from "./tabs/OverviewTab";
import ModerationTab from "./tabs/ModerationTab";
import GiveawaysTab from "./tabs/GiveawaysTab";
import ConfigTab from "./tabs/ConfigTab";

export default function GuildDetail() {
  const [match, params] = useRoute("/guilds/:guildId");
  const guildId = params?.guildId || "";
  
  const { data: guild, isLoading } = useGetGuild(guildId, { 
    query: { enabled: !!guildId, queryKey: ["/api/guilds/", guildId] } 
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-card rounded" />
        <div className="h-24 w-full bg-card rounded" />
        <div className="h-64 w-full bg-card rounded" />
      </div>
    );
  }

  if (!guild && !isLoading) {
    return (
      <div className="text-center p-12 bg-card border border-border rounded-lg">
        <Server className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h2 className="text-xl font-medium mb-2">Guild Not Found</h2>
        <p className="text-muted-foreground mb-6">The requested guild could not be located or the bot does not have access.</p>
        <Link href="/guilds" className="text-primary hover:underline">Return to Directory</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center text-sm text-muted-foreground mb-4">
        <Link href="/guilds" className="hover:text-foreground transition-colors">Guilds</Link>
        <ChevronRight className="w-4 h-4 mx-1" />
        <span className="text-foreground font-medium">{guild?.name}</span>
      </div>

      <div className="flex items-center gap-6 bg-card border border-border p-6 rounded-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
        <div className="w-20 h-20 rounded-xl bg-muted flex items-center justify-center overflow-hidden border-2 border-border z-10 shadow-lg">
          {guild?.icon ? (
            <img src={getAvatarUrl(guild.id, guild.icon)!} alt={guild?.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-2xl font-bold">{guild?.name.charAt(0)}</span>
          )}
        </div>
        <div className="z-10">
          <h1 className="text-3xl font-bold tracking-tight">{guild?.name}</h1>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span className="font-mono bg-muted/50 px-2 py-0.5 rounded">{guild?.id}</span>
            <span>{guild?.memberCount.toLocaleString()} members</span>
            {guild?.joinedAt && <span>Joined {new Date(guild.joinedAt).toLocaleDateString()}</span>}
          </div>
        </div>
      </div>

      <Tabs.Root defaultValue="overview" className="flex flex-col">
        <Tabs.List className="flex items-center border-b border-border mb-6 overflow-x-auto hide-scrollbar">
          {['overview', 'moderation', 'giveaways', 'config'].map((tab) => (
            <Tabs.Trigger 
              key={tab}
              value={tab}
              className="px-6 py-3 text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary transition-all capitalize tracking-wider outline-none"
            >
              {tab}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="overview" className="outline-none focus:ring-2 focus:ring-primary/20 rounded-md">
          <OverviewTab guildId={guildId} />
        </Tabs.Content>
        
        <Tabs.Content value="moderation" className="outline-none focus:ring-2 focus:ring-primary/20 rounded-md">
          <ModerationTab guildId={guildId} />
        </Tabs.Content>

        <Tabs.Content value="giveaways" className="outline-none focus:ring-2 focus:ring-primary/20 rounded-md">
          <GiveawaysTab guildId={guildId} />
        </Tabs.Content>

        <Tabs.Content value="config" className="outline-none focus:ring-2 focus:ring-primary/20 rounded-md">
          <ConfigTab guildId={guildId} />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
