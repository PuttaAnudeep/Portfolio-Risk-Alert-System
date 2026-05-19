import { useState } from "react";
import { useListAlerts, getListAlertsQueryKey } from "@workspace/api-client-react";
import { formatCurrency, formatRuleType, getSeverityBgClass } from "@/lib/utils";
import { Link } from "wouter";
import { ShieldAlert, Filter, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AlertDetailDialog } from "@/components/alerts/alert-detail-dialog";

export default function AlertsFeed() {
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [selectedAlertId, setSelectedAlertId] = useState<number | null>(null);
  
  const { data: alerts, isLoading } = useListAlerts(
    undefined,
    { query: { refetchInterval: 8000, queryKey: getListAlertsQueryKey() } }
  );

  const filteredAlerts = alerts?.filter(a => severityFilter === "all" || a.severity.toLowerCase() === severityFilter) || [];

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif flex items-center gap-2">
            <BellRingIcon className="w-6 h-6" /> Alerts Feed
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-mono">Live stream of portfolio breaches</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="text-xs font-mono text-muted-foreground flex items-center gap-2 px-3 py-1.5 border bg-card rounded-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-risk-high opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-risk-high"></span>
            </span>
            Live Updates
          </div>
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-[140px] font-mono text-xs bg-card">
              <Filter className="w-3 h-3 mr-2" />
              <SelectValue placeholder="All Severities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="high">High Severity</SelectItem>
              <SelectItem value="medium">Medium Severity</SelectItem>
              <SelectItem value="low">Low Severity</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card border rounded-lg overflow-hidden shadow-sm flex-1 flex flex-col">
        <div className="overflow-auto flex-1">
          {isLoading ? (
            <div className="p-4 space-y-4">
              {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <CheckCircleIcon className="w-6 h-6 text-risk-ok" />
              </div>
              <div className="font-mono">No alerts found.</div>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredAlerts.map((alert) => (
                <div 
                  key={alert.id} 
                  className="p-4 hover:bg-muted/30 transition-colors animate-in slide-in-from-top-2 duration-300 cursor-pointer"
                  onClick={() => setSelectedAlertId(alert.id)}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${getSeverityBgClass(alert.severity)}`}>
                          {alert.severity}
                        </span>
                        <span className="font-bold hover:underline font-serif text-lg">
                          {alert.clientName}
                        </span>
                        <span className="text-xs font-mono px-2 py-0.5 bg-muted rounded-md text-muted-foreground border">
                          {formatRuleType(alert.ruleType)}
                        </span>
                      </div>
                      <p className="text-sm text-foreground/90">{alert.details}</p>
                    </div>
                    
                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 md:gap-1 shrink-0">
                      <div className="text-xs text-muted-foreground font-mono">
                        {formatDistanceToNow(new Date(alert.triggeredAt), { addSuffix: true })}
                      </div>
                      {alert.portfolioValue && (
                        <div className="text-sm font-mono font-medium">
                          {formatCurrency(alert.portfolioValue)}
                        </div>
                      )}
                      <Button variant="ghost" size="sm" className="h-8 text-xs font-mono mt-1 pointer-events-none">
                        View Details &rarr;
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <AlertDetailDialog 
        alertId={selectedAlertId} 
        onOpenChange={(open) => !open && setSelectedAlertId(null)} 
      />
    </div>
  );
}

function BellRingIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/><path d="M22 8c0-2.3-.8-4.3-2-6"/></svg>
  );
}

function CheckCircleIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
  );
}
