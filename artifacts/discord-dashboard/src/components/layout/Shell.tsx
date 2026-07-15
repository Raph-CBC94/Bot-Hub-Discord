import React from "react";
import { Link, useLocation } from "wouter";
import { Terminal, Shield, Server, Settings, Activity } from "lucide-react";
import { useHealthCheck } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  const [location] = useLocation();
  const { data: health } = useHealthCheck();

  const isOnline = health?.status === "ok";

  const navItems = [
    { href: "/", label: "Overview", icon: Activity },
    { href: "/guilds", label: "Servers", icon: Server },
  ];

  return (
    <div className="flex min-h-screen w-full bg-background flex-col md:flex-row">
      <aside className="w-full md:w-64 border-b md:border-r md:border-b-0 border-border bg-card flex flex-col shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-border shrink-0">
          <Terminal className="h-6 w-6 text-primary mr-3" />
          <span className="font-semibold text-lg tracking-tight uppercase">Vanguard Ops</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 text-sm font-medium",
              location === item.href 
                ? "bg-primary/10 text-primary" 
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}>
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-border shrink-0">
          <div className="flex items-center justify-between px-2 py-2 bg-muted/30 rounded-md border border-border/50">
            <span className="text-xs font-mono text-muted-foreground">SYSTEM_STATUS</span>
            <div className="flex items-center gap-2">
              {isOnline ? (
                <>
                  <div className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </div>
                  <span className="text-xs font-mono text-emerald-500">ONLINE</span>
                </>
              ) : (
                <>
                  <div className="h-2 w-2 rounded-full bg-destructive" />
                  <span className="text-xs font-mono text-destructive">OFFLINE</span>
                </>
              )}
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto max-w-6xl w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
