import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Users, Settings, ShieldAlert } from 'lucide-react';

export const DashboardPreview = () => {
  return (
    <section className="py-32 relative overflow-hidden">
      <div className="absolute inset-0 bg-secondary/30 skew-y-3 transform origin-top-left -z-10" />
      
      <div className="container px-4 mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="lg:w-1/2">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary border border-border text-sm font-mono mb-6">
                WEB INTERFACE
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Command via Dashboard, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Not just commands.</span>
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Tired of memorizing complex syntaxes? Our web dashboard gives you a visual interface for everything. Configure auto-mod rules, schedule giveaways, and monitor server health in real-time.
              </p>
              
              <ul className="space-y-4 mb-10">
                {[
                  'Visual rule builder for Auto-Mod',
                  'Live server analytics & audit logs',
                  'One-click permission management',
                  'Custom embed & welcome message builder'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                    </div>
                    <span className="text-foreground font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          <div className="lg:w-1/2 w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, rotateY: 10 }}
              whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative perspective-1000"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl blur opacity-30" />
              <div className="relative rounded-xl border border-border bg-[#0B0F19] overflow-hidden shadow-2xl">
                {/* Mock Browser Bar */}
                <div className="h-10 border-b border-border bg-card flex items-center px-4 gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                    <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
                  </div>
                  <div className="mx-auto w-1/2 h-6 bg-background rounded-md flex items-center justify-center text-[10px] text-muted-foreground font-mono">
                    dash.bot.config / settings
                  </div>
                </div>
                
                {/* Mock Dashboard Layout */}
                <div className="flex h-[400px]">
                  {/* Sidebar */}
                  <div className="w-48 border-r border-border bg-card/50 p-4 flex flex-col gap-2">
                    <div className="flex items-center gap-2 p-2 rounded bg-primary/10 text-primary font-medium text-sm">
                      <Activity className="w-4 h-4" /> Overview
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded text-muted-foreground hover:bg-secondary text-sm">
                      <Users className="w-4 h-4" /> Members
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded text-muted-foreground hover:bg-secondary text-sm">
                      <ShieldAlert className="w-4 h-4" /> Moderation
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded text-muted-foreground hover:bg-secondary text-sm">
                      <Settings className="w-4 h-4" /> Settings
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 p-6 flex flex-col gap-6">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold">Server Health</h3>
                      <div className="px-2 py-1 rounded bg-green-500/10 text-green-400 text-xs font-mono border border-green-500/20">
                        ALL SYSTEMS NOMINAL
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-secondary border border-border">
                        <div className="text-xs text-muted-foreground mb-1">Messages Today</div>
                        <div className="text-2xl font-bold font-mono text-blue-400">24,592</div>
                      </div>
                      <div className="p-4 rounded-lg bg-secondary border border-border">
                        <div className="text-xs text-muted-foreground mb-1">Actions Taken</div>
                        <div className="text-2xl font-bold font-mono text-indigo-400">142</div>
                      </div>
                    </div>
                    
                    <div className="flex-1 rounded-lg border border-border bg-secondary/50 p-4">
                      <div className="text-xs text-muted-foreground mb-4 font-mono">RECENT AUDIT LOG</div>
                      <div className="space-y-3">
                        {[
                          { action: 'MUTE', target: 'User#1234', reason: 'Spam' },
                          { action: 'ROLE', target: 'User#9999', reason: 'Level up' },
                          { action: 'WARN', target: 'User#5555', reason: 'Profanity' }
                        ].map((log, i) => (
                          <div key={i} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs px-1.5 py-0.5 bg-background rounded text-primary">{log.action}</span>
                              <span>{log.target}</span>
                            </div>
                            <span className="text-muted-foreground text-xs">{log.reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
