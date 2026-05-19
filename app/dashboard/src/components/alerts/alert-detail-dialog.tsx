import { useState } from "react";
import { useGetAlert, getGetAlertQueryKey } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { formatCurrency, formatRuleType, getSeverityBgClass } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { BrainCircuit, ExternalLink, Zap } from "lucide-react";
import { Link } from "wouter";

interface AlertDetailDialogProps {
  alertId: number | null;
  onOpenChange: (open: boolean) => void;
}

export function AlertDetailDialog({ alertId, onOpenChange }: AlertDetailDialogProps) {
  const { data: alertDetail, isLoading } = useGetAlert(alertId || 0, {
    query: { 
      enabled: !!alertId,
      queryKey: getGetAlertQueryKey(alertId || 0)
    }
  });

  return (
    <Dialog open={!!alertId} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-card border-border">
        {isLoading || !alertDetail ? (
          <div className="space-y-4 p-4">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-32 w-full mt-4" />
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3 mb-2">
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${getSeverityBgClass(alertDetail.severity)}`}>
                  {alertDetail.severity} SEVERITY
                </span>
                <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded border">
                  {formatRuleType(alertDetail.ruleType)}
                </span>
              </div>
              <DialogTitle className="text-2xl font-serif">{alertDetail.clientName}</DialogTitle>
              <DialogDescription className="font-mono text-xs mt-1">
                Triggered {formatDistanceToNow(new Date(alertDetail.triggeredAt), { addSuffix: true })}
                {alertDetail.portfolioValue && ` • Portfolio Value: ${formatCurrency(alertDetail.portfolioValue)}`}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 mt-4">
              <div>
                <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Alert Details</h4>
                <div className="text-sm bg-muted/30 p-4 rounded-md border">{alertDetail.details}</div>
              </div>

              {alertDetail.insight && (
                <div className="space-y-4 border-t pt-4 mt-4">
                  <h4 className="text-sm font-bold font-serif flex items-center gap-2">
                    <BrainCircuit className="w-5 h-5 text-primary" /> AI Intelligence Report
                  </h4>
                  
                  <div className="space-y-4">
                    <div>
                      <h5 className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">Explanation</h5>
                      <p className="text-sm">{alertDetail.insight.explanation}</p>
                    </div>
                    
                    <div className="bg-muted/50 p-4 rounded-md border">
                      <h5 className="text-[10px] font-mono text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Zap className="w-3 h-3 text-primary" /> Suggested Action
                      </h5>
                      <p className="text-sm font-medium">{alertDetail.insight.suggestedAction}</p>
                    </div>
                    
                    <p className="text-[10px] font-mono text-muted-foreground/60 uppercase tracking-widest mt-4 text-center">
                      {alertDetail.insight.disclaimer}
                    </p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-6 flex justify-end">
              <Link href={`/portfolios/${alertDetail.clientId}`}>
                <a className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2" onClick={() => onOpenChange(false)}>
                  Go to Portfolio <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </Link>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
