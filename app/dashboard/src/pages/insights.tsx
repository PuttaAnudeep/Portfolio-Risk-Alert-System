import { useListInsights } from "@workspace/api-client-react";
import { formatRuleType, getSeverityBgClass } from "@/lib/utils";
import { Link } from "wouter";
import { BrainCircuit, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function InsightsFeed() {
  const { data: insights, isLoading } = useListInsights({ limit: 50 });

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-serif flex items-center gap-3">
          <BrainCircuit className="w-8 h-8 text-primary" /> AI Intelligence Feed
        </h1>
        <p className="text-muted-foreground mt-2 text-sm font-mono max-w-2xl">
          Automated analysis of portfolio breaches. The AI translates raw numerical drift and drops into actionable plain-English context.
        </p>
      </div>

      <div className="space-y-6">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="bg-card overflow-hidden border-border">
              <CardHeader className="bg-muted/30 pb-4">
                <Skeleton className="h-6 w-1/3 mb-2" />
                <Skeleton className="h-4 w-1/4" />
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          ))
        ) : !insights?.length ? (
          <div className="text-center p-12 bg-card border rounded-lg font-mono text-muted-foreground">
            No insights generated yet.
          </div>
        ) : (
          insights.map((insight) => (
            <Card key={insight.id} className="bg-card overflow-hidden border-border group transition-all hover:border-muted-foreground/30">
              <CardHeader className="bg-muted/20 border-b border-border pb-4 flex flex-row items-start justify-between space-y-0">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${getSeverityBgClass(insight.severity)}`}>
                      {insight.severity}
                    </span>
                    <span className="font-mono text-xs bg-card px-2 py-0.5 rounded border">
                      {formatRuleType(insight.ruleType)}
                    </span>
                    <span className="text-xs text-muted-foreground font-mono ml-2">
                      {formatDistanceToNow(new Date(insight.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <div className="pt-1">
                    <Link href={`/portfolios/${insight.clientId}`} className="font-serif text-xl font-bold hover:underline">
                      {insight.clientName}
                    </Link>
                  </div>
                </div>
                <Link href={`/portfolios/${insight.clientId}`}>
                  <Button variant="outline" size="sm" className="font-mono text-xs">
                    View Portfolio <ExternalLink className="w-3 h-3 ml-1.5" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="pt-6 pb-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Analysis</h4>
                    <p className="text-sm leading-relaxed">{insight.explanation}</p>
                  </div>
                  <div className="bg-muted/30 p-4 rounded-md border border-border/50">
                    <h4 className="text-xs font-mono text-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                      <ZapIcon className="w-3 h-3 text-primary" /> Suggested Action
                    </h4>
                    <p className="text-sm font-medium">{insight.suggestedAction}</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/10 border-t border-border/50 py-3">
                <p className="text-[10px] font-mono text-muted-foreground/70 uppercase tracking-widest">
                  {insight.disclaimer}
                </p>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function ZapIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
  );
}
