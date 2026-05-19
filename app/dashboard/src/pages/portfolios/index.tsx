import { useState, useMemo } from "react";
import { useListPortfolios, getListPortfoliosQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { formatCurrency, getRiskColorClass } from "@/lib/utils";
import { Link } from "wouter";
import { Search, AlertCircle, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function PortfoliosList() {
  const { data: portfolios, isLoading } = useListPortfolios({
    query: { refetchInterval: 15000, queryKey: getListPortfoliosQueryKey() }
  });
  
  const [search, setSearch] = useState("");

  const filteredPortfolios = useMemo(() => {
    if (!portfolios) return [];
    if (!search) return portfolios;
    const lowerSearch = search.toLowerCase();
    return portfolios.filter(p => 
      p.clientName.toLowerCase().includes(lowerSearch) || 
      p.clientId.toString().includes(lowerSearch)
    );
  }, [portfolios, search]);

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif">Client Portfolios</h1>
          <p className="text-muted-foreground mt-1 text-sm font-mono">Monitoring {portfolios?.length || 0} active accounts</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or ID..." 
            className="pl-9 font-mono text-sm bg-card"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-card border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground font-mono text-xs uppercase">
              <tr>
                <th className="px-6 py-4 font-medium">Client</th>
                <th className="px-6 py-4 font-medium text-right">Total Value</th>
                <th className="px-6 py-4 font-medium">Risk Profile</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Alerts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i} className="hover:bg-muted/30">
                    <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                    <td className="px-6 py-4 flex justify-end"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                    <td className="px-6 py-4 flex justify-end"><Skeleton className="h-4 w-8" /></td>
                  </tr>
                ))
              ) : filteredPortfolios.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground font-mono">
                    No portfolios found matching "{search}"
                  </td>
                </tr>
              ) : (
                filteredPortfolios.map((portfolio) => (
                  <tr 
                    key={portfolio.id} 
                    className="hover:bg-muted/50 transition-colors group cursor-pointer"
                    onClick={() => window.location.assign(`/portfolios/${portfolio.clientId}`)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link href={`/portfolios/${portfolio.clientId}`} onClick={(e) => e.stopPropagation()} className="font-medium group-hover:underline">
                        {portfolio.clientName}
                      </Link>
                      <div className="text-xs text-muted-foreground font-mono mt-0.5">ID: {portfolio.clientId}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right font-mono font-medium">
                      {formatCurrency(portfolio.totalValue)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-xs">
                      {portfolio.riskProfile}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${portfolio.riskClassification === 'OK' ? 'bg-risk-ok' : getRiskColorClass(portfolio.riskClassification).replace('text-', 'bg-')}`} />
                        <span className={`font-mono text-xs font-semibold ${getRiskColorClass(portfolio.riskClassification)}`}>
                          {portfolio.riskClassification}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {portfolio.alertCount > 0 ? (
                        <span className="inline-flex items-center justify-center px-2 py-1 rounded bg-risk-high/10 text-risk-high text-xs font-mono font-bold border border-risk-high/20">
                          {portfolio.alertCount} Active
                        </span>
                      ) : (
                        <span className="text-muted-foreground/50 text-xs font-mono">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
