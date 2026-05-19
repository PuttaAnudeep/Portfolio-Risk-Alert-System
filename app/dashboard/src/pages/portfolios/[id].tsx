import { useGetPortfolio, getGetPortfolioQueryKey, useListAlerts } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { formatCurrency, formatPct, getRiskColorClass, formatRuleType, getSeverityBgClass } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldAlert, TrendingDown, TrendingUp, AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function PortfolioDetail() {
  const { id } = useParams();
  const numericId = parseInt(id || "0", 10);
  
  const { data: portfolio, isLoading } = useGetPortfolio(numericId, {
    query: { enabled: !!numericId, queryKey: getGetPortfolioQueryKey(numericId) }
  });

  const { data: alerts } = useListAlerts({ clientId: numericId });

  if (isLoading) {
    return (
      <div className="p-8 space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-48 lg:col-span-1" />
          <Skeleton className="h-48 lg:col-span-2" />
        </div>
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  if (!portfolio) {
    return <div className="p-8 text-center text-muted-foreground font-mono">Portfolio not found</div>;
  }

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight font-serif">{portfolio.clientName}</h1>
            <span className={`px-2 py-1 rounded text-xs font-mono font-bold border ${portfolio.riskClassification === 'OK' ? 'bg-risk-ok/10 text-risk-ok border-risk-ok/20' : 'bg-risk-high/10 text-risk-high border-risk-high/20'}`}>
              {portfolio.riskClassification} STATUS
            </span>
          </div>
          <p className="text-muted-foreground mt-1 text-sm font-mono">Client ID: {portfolio.clientId} • Profile: {portfolio.riskProfile}</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground font-mono mb-1 uppercase tracking-wider">Total Value</div>
          <div className="text-4xl font-bold font-mono tracking-tighter">{formatCurrency(portfolio.totalValue)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-serif font-bold tracking-tight">Holdings & Allocation</h2>
          <div className="bg-card border rounded-lg overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50 text-muted-foreground font-mono text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3 font-medium">Asset</th>
                    <th className="px-4 py-3 font-medium text-right">Shares</th>
                    <th className="px-4 py-3 font-medium text-right">Price</th>
                    <th className="px-4 py-3 font-medium text-right">Value</th>
                    <th className="px-4 py-3 font-medium text-right">Actual</th>
                    <th className="px-4 py-3 font-medium text-right">Target</th>
                    <th className="px-4 py-3 font-medium text-right">Drift</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {portfolio.allocations.map((alloc) => (
                    <tr key={alloc.equityId} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="font-bold">{alloc.ticker}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">{alloc.sector}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono">{alloc.shares.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatCurrency(alloc.currentPrice)}</td>
                      <td className="px-4 py-3 text-right font-mono font-medium">{formatCurrency(alloc.currentValue)}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatPct(alloc.actualWeight)}</td>
                      <td className="px-4 py-3 text-right font-mono text-muted-foreground">{formatPct(alloc.modelWeight)}</td>
                      <td className="px-4 py-3 text-right font-mono">
                        <div className="flex items-center justify-end gap-1">
                          <span className={Math.abs(alloc.drift) > 5 ? "text-risk-high font-bold" : Math.abs(alloc.drift) > 2 ? "text-risk-medium" : ""}>
                            {alloc.drift > 0 ? "+" : ""}{formatPct(alloc.drift)}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-serif font-bold tracking-tight">Active Alerts</h2>
          
          <div className="space-y-3">
            {!alerts?.length ? (
              <Card className="bg-card/50 border-dashed">
                <CardContent className="p-6 text-center text-muted-foreground font-mono text-sm">
                  No active alerts for this portfolio.
                </CardContent>
              </Card>
            ) : (
              alerts.map(alert => (
                <Card key={alert.id} className={`overflow-hidden ${alert.severity === 'High' ? 'border-risk-high/30' : ''}`}>
                  <div className={`h-1 w-full ${alert.severity === 'High' ? 'bg-risk-high' : alert.severity === 'Medium' ? 'bg-risk-medium' : 'bg-risk-low'}`} />
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase tracking-wider ${getSeverityBgClass(alert.severity)}`}>
                          {alert.severity}
                        </span>
                        <span className="font-mono text-xs font-semibold">{formatRuleType(alert.ruleType)}</span>
                      </div>
                      <span className="text-xs text-muted-foreground font-mono">
                        {formatDistanceToNow(new Date(alert.triggeredAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm">{alert.details}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
