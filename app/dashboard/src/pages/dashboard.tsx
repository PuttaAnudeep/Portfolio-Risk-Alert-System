import { useState } from "react";
import { useGetStats, useListAlerts, useGetCurrentPrices, getGetStatsQueryKey, getListAlertsQueryKey, getGetCurrentPricesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSeverityBgClass, formatRuleType, formatCurrency, formatPct, getRiskColorClass } from "@/lib/utils";
import { Activity, AlertTriangle, ArrowRight, ShieldAlert, TrendingDown, X } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const [showChart, setShowChart] = useState(false);
  
  const { data: stats, isLoading: statsLoading } = useGetStats({
    query: { refetchInterval: 10000, queryKey: getGetStatsQueryKey() }
  });
  const { data: alerts, isLoading: alertsLoading } = useListAlerts(
    { limit: 10 },
    { query: { refetchInterval: 8000, queryKey: getListAlertsQueryKey({ limit: 10 }) } }
  );
  const { data: prices } = useGetCurrentPrices({
    query: { refetchInterval: 5000, queryKey: getGetCurrentPricesQueryKey() }
  });

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif">Command Center</h1>
          <p className="text-muted-foreground mt-1 text-sm font-mono">Real-time portfolio intelligence</p>
        </div>
        <button 
          onClick={() => setShowChart(!showChart)}
          className="text-xs font-mono text-muted-foreground flex items-center gap-2 bg-card px-3 py-1.5 border rounded-md shadow-sm hover:bg-muted transition-colors cursor-pointer outline-none focus:ring-2 focus:ring-ring"
        >
          <Activity className="w-4 h-4 text-risk-ok animate-pulse" />
          Live feed active
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Monitored Portfolios" 
          value={stats?.totalPortfolios} 
          loading={statsLoading} 
          icon={<BriefcaseIcon className="w-4 h-4 text-muted-foreground" />} 
        />
        <StatCard 
          title="Breached Today" 
          value={stats?.breachedToday} 
          loading={statsLoading} 
          icon={<AlertTriangle className="w-4 h-4 text-risk-medium" />}
          trend={stats?.breachedToday ? `out of ${stats?.totalPortfolios}` : ""}
        />
        <StatCard 
          title="High Severity Alerts" 
          value={stats?.highSeverityCount} 
          loading={statsLoading} 
          icon={<ShieldAlert className="w-4 h-4 text-risk-high" />} 
          className={stats?.highSeverityCount ? "border-risk-high/50 bg-risk-high/5" : ""}
          valueClassName={stats?.highSeverityCount ? "text-risk-high" : ""}
        />
        <StatCard 
          title="Average Drift" 
          value={stats?.avgDrift ? formatPct(stats.avgDrift) : undefined} 
          loading={statsLoading} 
          icon={<TrendingDown className="w-4 h-4 text-muted-foreground" />} 
        />
      </div>

      {showChart && prices && (
        <Card className="border-muted shadow-sm animate-in slide-in-from-top-4 fade-in duration-300">
          <CardHeader className="pb-3 border-b bg-muted/20 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-mono font-bold uppercase tracking-wider text-muted-foreground">
              Live Market Heatmap
            </CardTitle>
            <button onClick={() => setShowChart(false)} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {prices.map(p => {
                const isUp = p.change > 0;
                const isDown = p.change < 0;
                return (
                  <div key={p.equityId} className={`p-3 rounded border flex flex-col justify-between h-20 transition-colors ${isUp ? 'bg-risk-ok/10 border-risk-ok/30' : isDown ? 'bg-risk-high/10 border-risk-high/30' : 'bg-muted border-border'}`}>
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-sm">{p.ticker}</span>
                      <span className={`text-xs font-mono font-bold ${isUp ? 'text-risk-ok' : isDown ? 'text-risk-high' : 'text-muted-foreground'}`}>
                        {isUp ? '+' : ''}{formatPct(Math.abs(p.changePct))}
                      </span>
                    </div>
                    <div className="text-right font-mono text-sm font-medium">
                      {formatCurrency(p.price)}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-serif tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-risk-high" /> 
              Active Breaches
            </h2>
            <Link href="/alerts" className="text-sm text-muted-foreground hover:text-foreground font-mono flex items-center gap-1 transition-colors">
              View all feed <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <Card className="border-muted shadow-sm overflow-hidden">
            <div className="bg-card">
              {alertsLoading ? (
                <div className="p-4 space-y-4">
                  {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : !alerts?.length ? (
                <div className="p-8 text-center text-muted-foreground font-mono">
                  No active alerts. All systems nominal.
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {alerts.map((alert) => (
                    <Link key={alert.id} href={`/portfolios/${alert.clientId}`}>
                      <div className="p-4 hover:bg-muted/50 transition-colors cursor-pointer group flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${getSeverityBgClass(alert.severity)}`}>
                              {alert.severity}
                            </span>
                            <span className="font-semibold text-sm hover:underline">{alert.clientName}</span>
                            <span className="text-xs text-muted-foreground font-mono">{formatRuleType(alert.ruleType)}</span>
                          </div>
                          <p className="text-sm text-foreground/80">{alert.details}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground font-mono">
                            {formatDistanceToNow(new Date(alert.triggeredAt), { addSuffix: true })}
                          </div>
                          {alert.portfolioValue && (
                            <div className="text-sm font-mono mt-1 group-hover:text-foreground transition-colors">
                              {formatCurrency(alert.portfolioValue)}
                            </div>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-serif tracking-tight">System Log</h2>
          </div>
          <Card className="bg-card">
            <CardContent className="p-0">
              <div className="p-4 space-y-4 font-mono text-xs text-muted-foreground">
                <p>&gt; Initialization complete.</p>
                <p>&gt; Monitoring {stats?.totalPortfolios || 0} portfolios.</p>
                <p>&gt; Market data stream connected.</p>
                <p>&gt; Last system update: {stats?.lastUpdated ? new Date(stats.lastUpdated).toLocaleTimeString() : '---'}</p>
                <p className={stats?.highSeverityCount ? "text-risk-high" : "text-risk-ok"}>
                  &gt; STATUS: {stats?.highSeverityCount ? "CRITICAL ALERTS PRESENT" : "NOMINAL"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function BriefcaseIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}

function StatCard({ title, value, icon, loading, trend, className = "", valueClassName = "" }: any) {
  return (
    <Card className={`overflow-hidden ${className}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/20">
        <CardTitle className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent className="pt-4 pb-6">
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="flex flex-col gap-1">
            <div className={`text-3xl font-bold tracking-tighter ${valueClassName}`}>
              {value ?? "-"}
            </div>
            {trend && <p className="text-xs text-muted-foreground font-mono">{trend}</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
