import React, { useState, useEffect } from "react";
import { useListGiveaways, useCreateGiveaway, useEndGiveaway, useRerollGiveaway } from "@workspace/api-client-react";
import { Gift, Plus, Clock, Trophy, Users, CheckCircle, RotateCcw } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useQueryClient } from "@tanstack/react-query";
import { getListGiveawaysQueryKey } from "@workspace/api-client-react";

export default function GiveawaysTab({ guildId }: { guildId: string }) {
  const queryClient = useQueryClient();
  const { data: giveaways, isLoading } = useListGiveaways(guildId, {
    query: { enabled: !!guildId, queryKey: ["/api/guilds/", guildId, "/giveaways"] }
  });

  const createGiveaway = useCreateGiveaway();
  const endGiveaway = useEndGiveaway();
  const rerollGiveaway = useRerollGiveaway();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    channelId: "",
    prize: "",
    winnerCount: 1,
    durationMinutes: 60,
    hostId: "System" // Usually derived from logged in user, mock for now
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createGiveaway.mutate({ 
      guildId, 
      data: {
        channelId: formData.channelId,
        prize: formData.prize,
        winnerCount: Number(formData.winnerCount),
        durationMinutes: Number(formData.durationMinutes),
        hostId: formData.hostId
      }
    }, {
      onSuccess: () => {
        setIsCreateOpen(false);
        queryClient.invalidateQueries({ queryKey: ["/api/guilds/", guildId, "/giveaways"] });
      }
    });
  };

  const handleEnd = (giveawayId: number) => {
    endGiveaway.mutate({ guildId, giveawayId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/guilds/", guildId, "/giveaways"] })
    });
  };

  const handleReroll = (giveawayId: number) => {
    rerollGiveaway.mutate({ guildId, giveawayId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/guilds/", guildId, "/giveaways"] })
    });
  };

  const activeGiveaways = giveaways?.filter(g => g.status === "active") || [];
  const endedGiveaways = giveaways?.filter(g => g.status === "ended") || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Gift className="w-5 h-5 text-primary" />
            Giveaways
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Manage active and past community giveaways.</p>
        </div>
        
        <Dialog.Root open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <Dialog.Trigger className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors shadow-sm">
            <Plus className="w-4 h-4" />
            New Giveaway
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50" />
            <Dialog.Content className="fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] w-full max-w-md bg-card border border-border p-6 rounded-lg shadow-xl z-50 animate-in fade-in zoom-in-95 duration-200">
              <Dialog.Title className="text-xl font-bold mb-4">Create Giveaway</Dialog.Title>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Prize</label>
                  <input required type="text" className="w-full px-3 py-2 bg-background border border-border rounded-md focus:ring-1 focus:ring-primary focus:outline-none" 
                    value={formData.prize} onChange={e => setFormData({...formData, prize: e.target.value})} placeholder="e.g. Nitro Classic" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Channel ID</label>
                  <input required type="text" className="w-full px-3 py-2 bg-background border border-border rounded-md font-mono text-sm focus:ring-1 focus:ring-primary focus:outline-none" 
                    value={formData.channelId} onChange={e => setFormData({...formData, channelId: e.target.value})} placeholder="123456789012345678" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Winner Count</label>
                    <input required type="number" min="1" className="w-full px-3 py-2 bg-background border border-border rounded-md focus:ring-1 focus:ring-primary focus:outline-none" 
                      value={formData.winnerCount} onChange={e => setFormData({...formData, winnerCount: parseInt(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
                    <input required type="number" min="1" className="w-full px-3 py-2 bg-background border border-border rounded-md focus:ring-1 focus:ring-primary focus:outline-none" 
                      value={formData.durationMinutes} onChange={e => setFormData({...formData, durationMinutes: parseInt(e.target.value)})} />
                  </div>
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <Dialog.Close type="button" className="px-4 py-2 border border-border rounded-md hover:bg-muted/50 transition-colors">Cancel</Dialog.Close>
                  <button type="submit" disabled={createGiveaway.isPending} className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50">
                    {createGiveaway.isPending ? "Starting..." : "Start Giveaway"}
                  </button>
                </div>
              </form>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-lg border-b border-border pb-2">Active Giveaways</h3>
        {isLoading ? (
          <div className="h-32 bg-card rounded-lg border border-border animate-pulse" />
        ) : activeGiveaways.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeGiveaways.map(g => (
              <GiveawayCard key={g.id} giveaway={g} onEnd={() => handleEnd(g.id)} />
            ))}
          </div>
        ) : (
          <div className="p-8 border border-border border-dashed rounded-lg text-center text-muted-foreground bg-card/50">
            No active giveaways right now.
          </div>
        )}
      </div>

      <div className="space-y-4 pt-8">
        <h3 className="font-semibold text-lg border-b border-border pb-2">Past Giveaways</h3>
        {isLoading ? (
           <div className="h-32 bg-card rounded-lg border border-border animate-pulse" />
        ) : endedGiveaways.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 opacity-80">
            {endedGiveaways.map(g => (
              <GiveawayCard key={g.id} giveaway={g} isEnded onReroll={() => handleReroll(g.id)} />
            ))}
          </div>
        ) : (
          <div className="p-8 border border-border border-dashed rounded-lg text-center text-muted-foreground bg-card/50">
            No past giveaways.
          </div>
        )}
      </div>
    </div>
  );
}

function GiveawayCard({ giveaway, isEnded, onEnd, onReroll }: { giveaway: any, isEnded?: boolean, onEnd?: () => void, onReroll?: () => void }) {
  return (
    <div className={`bg-card border ${isEnded ? 'border-border' : 'border-primary/50'} rounded-lg p-5 flex flex-col relative overflow-hidden group`}>
      {!isEnded && (
        <div className="absolute top-0 right-0 p-3">
           <span className="flex h-3 w-3 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
          </span>
        </div>
      )}
      
      <h4 className="font-bold text-lg mb-1 pr-6 truncate" title={giveaway.prize}>{giveaway.prize}</h4>
      <div className="text-xs font-mono text-muted-foreground mb-4">ID: {giveaway.id} • Ch: {giveaway.channelId}</div>
      
      <div className="grid grid-cols-2 gap-y-2 text-sm mb-6 flex-1">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Users className="w-4 h-4" />
          <span>{giveaway.winnerCount} Winners</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          {isEnded ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
          <span>{isEnded ? "Ended" : <Countdown endsAt={giveaway.endsAt} />}</span>
        </div>
        {isEnded && giveaway.winnerIds && (
          <div className="col-span-2 flex items-start gap-2 mt-2 bg-muted/30 p-2 rounded border border-border/50">
            <Trophy className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
            <span className="font-mono text-xs text-muted-foreground break-all">
              {giveaway.winnerIds || "None"}
            </span>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-auto">
        {!isEnded ? (
          <button 
            onClick={onEnd}
            className="w-full py-2 bg-destructive/10 text-destructive hover:bg-destructive/20 text-sm font-medium rounded transition-colors"
          >
            End Now
          </button>
        ) : (
          <button 
            onClick={onReroll}
            className="w-full py-2 bg-muted hover:bg-muted/80 text-foreground flex items-center justify-center gap-2 text-sm font-medium rounded transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reroll Winners
          </button>
        )}
      </div>
    </div>
  );
}

function Countdown({ endsAt }: { endsAt: string }) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    const target = new Date(endsAt).getTime();
    
    const update = () => {
      const now = new Date().getTime();
      const diff = target - now;
      
      if (diff <= 0) {
        setTimeLeft("Ending soon...");
        return;
      }
      
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeLeft(`${h}h ${m}m ${s}s`);
    };
    
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  return <span>{timeLeft}</span>;
}
