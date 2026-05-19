import { useGetCurrentPrices, getGetCurrentPricesQueryKey } from "@workspace/api-client-react";
import { formatCurrency, formatPct, cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

export function Ticker() {
  const { data: prices } = useGetCurrentPrices({
    query: { refetchInterval: 5000, queryKey: getGetCurrentPricesQueryKey() }
  });

  if (!prices) return null;

  return (
    <div className="bg-card border-b flex overflow-hidden h-10 items-center">
      <div className="bg-primary text-primary-foreground px-4 py-2 text-xs font-bold shrink-0 z-10 shadow-md h-full flex items-center">
        LIVE MARKET
      </div>
      <div className="flex-1 overflow-hidden relative">
        <div className="flex animate-ticker whitespace-nowrap h-full items-center gap-8 px-8 w-max">
          {prices.map((p) => (
            <TickerItem key={p.equityId} price={p} />
          ))}
          {/* Duplicate for infinite scroll feel */}
          {prices.map((p) => (
            <TickerItem key={`dup-${p.equityId}`} price={p} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TickerItem({ price }: { price: any }) {
  const prevPriceRef = useRef(price.price);
  const [flash, setFlash] = useState<"up" | "down" | null>(null);

  useEffect(() => {
    if (price.price > prevPriceRef.current) {
      setFlash("up");
    } else if (price.price < prevPriceRef.current) {
      setFlash("down");
    }
    prevPriceRef.current = price.price;
    
    const timer = setTimeout(() => setFlash(null), 1000);
    return () => clearTimeout(timer);
  }, [price.price]);

  const isUp = price.change > 0;
  const isDown = price.change < 0;

  return (
    <div className={cn(
      "flex items-center gap-2 font-mono text-sm transition-colors duration-500 rounded px-2 py-1",
      flash === "up" ? "bg-risk-ok/20" : flash === "down" ? "bg-risk-high/20" : ""
    )}>
      <span className="font-bold">{price.ticker}</span>
      <span>{formatCurrency(price.price)}</span>
      <span className={cn(
        "flex items-center text-xs",
        isUp ? "text-risk-ok" : isDown ? "text-risk-high" : "text-muted-foreground"
      )}>
        {isUp ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : isDown ? <ArrowDownRight className="w-3 h-3 mr-0.5" /> : <Minus className="w-3 h-3 mr-0.5" />}
        {formatPct(Math.abs(price.changePct))}
      </span>
    </div>
  );
}
