import React, { useState, useEffect, useRef } from "react";
import { useGetGuildConfig, useUpdateGuildConfig } from "@workspace/api-client-react";
import { Settings2, Save, ShieldAlert, AlertTriangle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
// In a real implementation we would import standard UI components
// For now, we'll use raw tailwind structure to match the vibe

export default function ConfigTab({ guildId }: { guildId: string }) {
  const queryClient = useQueryClient();
  const { data: config, isLoading } = useGetGuildConfig(guildId, {
    query: { enabled: !!guildId, queryKey: ["/api/guilds/", guildId, "/config"] }
  });

  const updateConfig = useUpdateGuildConfig();
  
  // Local state for the form
  const [formData, setFormData] = useState<any>(null);
  
  useEffect(() => {
    if (config) {
      setFormData({
        prefix: config.prefix || "!",
        language: config.language || "en",
        modLogChannelId: config.modLogChannelId || "",
        welcomeChannelId: config.welcomeChannelId || "",
        rulesChannelId: config.rulesChannelId || "",
        antiRaidEnabled: config.antiRaidEnabled || false,
        antiRaidThreshold: config.antiRaidThreshold || 5,
        antiRaidAction: config.antiRaidAction || "kick",
        autoRoleId: config.autoRoleId || "",
        muteRoleId: config.muteRoleId || "",
        rulesMessage: config.rulesMessage || ""
      });
    }
  }, [config]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;
    
    updateConfig.mutate({ 
      guildId, 
      data: formData
    }, {
      onSuccess: () => {
        // Show success visual feedback (would use Toast here ideally)
        const btn = document.getElementById('save-btn');
        if (btn) {
          const original = btn.innerText;
          btn.innerText = "Saved!";
          btn.classList.add("bg-emerald-500", "text-black");
          setTimeout(() => {
            btn.innerText = original;
            btn.classList.remove("bg-emerald-500", "text-black");
          }, 2000);
        }
        queryClient.invalidateQueries({ queryKey: ["/api/guilds/", guildId, "/config"] });
      }
    });
  };

  if (isLoading || !formData) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-64 bg-card rounded-lg border border-border" />
        <div className="h-64 bg-card rounded-lg border border-border" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in duration-300 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-primary" />
            System Configuration
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Core settings and security parameters for this guild.</p>
        </div>
        <button 
          id="save-btn"
          type="submit" 
          disabled={updateConfig.isPending}
          className="flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-all disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {updateConfig.isPending ? "Saving..." : "Save Configuration"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Core Settings */}
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/10 font-medium">Core Settings</div>
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Command Prefix</label>
                <input 
                  type="text" 
                  value={formData.prefix}
                  onChange={e => setFormData({...formData, prefix: e.target.value})}
                  className="w-full px-3 py-2 bg-background border border-border rounded-md font-mono focus:ring-1 focus:ring-primary focus:outline-none" 
                  maxLength={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Language</label>
                <select 
                  value={formData.language}
                  onChange={e => setFormData({...formData, language: e.target.value})}
                  className="w-full px-3 py-2 bg-background border border-border rounded-md focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="en">English (US)</option>
                  <option value="es">Spanish (ES)</option>
                  <option value="fr">French (FR)</option>
                  <option value="de">German (DE)</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Auto Role ID</label>
              <input 
                type="text" 
                value={formData.autoRoleId}
                onChange={e => setFormData({...formData, autoRoleId: e.target.value})}
                className="w-full px-3 py-2 bg-background border border-border rounded-md font-mono text-sm focus:ring-1 focus:ring-primary focus:outline-none" 
                placeholder="Leave blank to disable"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Mute Role ID</label>
              <input 
                type="text" 
                value={formData.muteRoleId}
                onChange={e => setFormData({...formData, muteRoleId: e.target.value})}
                className="w-full px-3 py-2 bg-background border border-border rounded-md font-mono text-sm focus:ring-1 focus:ring-primary focus:outline-none" 
              />
            </div>
          </div>
        </div>

        {/* Channel Bindings */}
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/10 font-medium">Channel Bindings</div>
          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Mod Log Channel ID</label>
              <input 
                type="text" 
                value={formData.modLogChannelId}
                onChange={e => setFormData({...formData, modLogChannelId: e.target.value})}
                className="w-full px-3 py-2 bg-background border border-border rounded-md font-mono text-sm focus:ring-1 focus:ring-primary focus:outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Welcome Channel ID</label>
              <input 
                type="text" 
                value={formData.welcomeChannelId}
                onChange={e => setFormData({...formData, welcomeChannelId: e.target.value})}
                className="w-full px-3 py-2 bg-background border border-border rounded-md font-mono text-sm focus:ring-1 focus:ring-primary focus:outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Rules Channel ID</label>
              <input 
                type="text" 
                value={formData.rulesChannelId}
                onChange={e => setFormData({...formData, rulesChannelId: e.target.value})}
                className="w-full px-3 py-2 bg-background border border-border rounded-md font-mono text-sm focus:ring-1 focus:ring-primary focus:outline-none" 
              />
            </div>
          </div>
        </div>

        {/* Security & Anti-Raid */}
        <div className={`bg-card border ${formData.antiRaidEnabled ? 'border-destructive shadow-[0_0_15px_rgba(225,29,72,0.15)]' : 'border-border'} rounded-lg overflow-hidden lg:col-span-2 transition-all duration-500`}>
          <div className={`px-6 py-4 border-b ${formData.antiRaidEnabled ? 'border-destructive/30 bg-destructive/10 text-destructive' : 'border-border bg-muted/10'} font-medium flex justify-between items-center transition-colors`}>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" />
              Advanced Security (Anti-Raid)
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={formData.antiRaidEnabled}
                onChange={e => setFormData({...formData, antiRaidEnabled: e.target.checked})}
              />
              <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-destructive"></div>
            </label>
          </div>
          
          <div className="p-6 space-y-6">
            {formData.antiRaidEnabled && (
              <div className="bg-destructive/10 border border-destructive/30 text-destructive p-4 rounded-md flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold mb-1">WARNING: Strict security measures active.</p>
                  <p>When enabled, the bot will aggressively monitor join rates. False positives may occur during organic traffic spikes. Ensure your threshold matches expected growth.</p>
                </div>
              </div>
            )}
            
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 transition-opacity duration-300 ${!formData.antiRaidEnabled ? 'opacity-50 pointer-events-none' : ''}`}>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Trigger Threshold (joins per 10s)</label>
                <input 
                  type="number" 
                  min="3" max="50"
                  value={formData.antiRaidThreshold}
                  onChange={e => setFormData({...formData, antiRaidThreshold: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 bg-background border border-border rounded-md focus:ring-1 focus:ring-destructive focus:border-destructive focus:outline-none transition-colors" 
                  disabled={!formData.antiRaidEnabled}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Automated Action</label>
                <select 
                  value={formData.antiRaidAction}
                  onChange={e => setFormData({...formData, antiRaidAction: e.target.value})}
                  className="w-full px-3 py-2 bg-background border border-border rounded-md focus:ring-1 focus:ring-destructive focus:border-destructive focus:outline-none transition-colors"
                  disabled={!formData.antiRaidEnabled}
                >
                  <option value="kick">Kick all matches</option>
                  <option value="ban">Ban all matches</option>
                  <option value="mute">Mute all matches</option>
                  <option value="lockdown">Lockdown Server (Disable Invites)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Rules Editor */}
        <div className="bg-card border border-border rounded-lg overflow-hidden lg:col-span-2">
          <div className="px-6 py-4 border-b border-border bg-muted/10 font-medium flex justify-between items-center">
            Rules Message Payload
            <span className="text-xs font-mono text-muted-foreground font-normal">Markdown Supported</span>
          </div>
          <div className="p-0">
            <textarea 
              value={formData.rulesMessage || ""}
              onChange={e => setFormData({...formData, rulesMessage: e.target.value})}
              placeholder="Welcome to the server! Please read the rules below..."
              className="w-full h-48 p-6 bg-transparent border-0 focus:ring-0 resize-none font-mono text-sm leading-relaxed focus:outline-none"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
