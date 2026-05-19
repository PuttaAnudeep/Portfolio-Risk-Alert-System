import { Link, useLocation } from "wouter";
import { LayoutDashboard, Briefcase, BellRing, BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHealthCheck } from "@workspace/api-client-react";

export function Sidebar() {
  const [location] = useLocation();
  const { data: health } = useHealthCheck();

  const links = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/portfolios", label: "Portfolios", icon: Briefcase },
    { href: "/alerts", label: "Alerts Feed", icon: BellRing },
    { href: "/insights", label: "AI Insights", icon: BrainCircuit },
  ];

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border text-sidebar-foreground flex flex-col h-[100dvh] flex-shrink-0 sticky top-0">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-lg font-bold tracking-tight">PRAS<span className="text-risk-high">_</span></h1>
        <p className="text-xs text-sidebar-foreground/60 font-mono mt-1">Portfolio Risk Alert System</p>
      </div>
      
      <nav className="flex-1 py-4 px-3 space-y-1">
        {links.map((link) => {
          const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
          return (
            <Link 
              key={link.href} 
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <link.icon className="w-4 h-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border text-xs flex items-center justify-between">
        <span className="text-sidebar-foreground/60 font-mono">System Status</span>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sidebar-foreground/80">{health?.status === "ok" ? "ONLINE" : "OFFLINE"}</span>
          <div className={cn("w-2 h-2 rounded-full", health?.status === "ok" ? "bg-risk-ok shadow-[0_0_8px_hsla(var(--risk-ok),0.8)]" : "bg-risk-high animate-pulse")} />
        </div>
      </div>
    </div>
  );
}
