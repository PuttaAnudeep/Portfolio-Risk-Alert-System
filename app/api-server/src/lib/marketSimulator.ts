import { db } from "@workspace/db";
import { equitiesTable, pricesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { eventBus } from "./eventBus";
import { logger } from "./logger";

let simulatorInterval: NodeJS.Timeout | null = null;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

async function tickPrices(): Promise<void> {
  try {
    const currentPrices = await db
      .select({
        id: pricesTable.id,
        equityId: pricesTable.equityId,
        price: pricesTable.price,
        openPrice: pricesTable.openPrice,
        ticker: equitiesTable.ticker,
      })
      .from(pricesTable)
      .innerJoin(equitiesTable, eq(pricesTable.equityId, equitiesTable.id));

    for (const row of currentPrices) {
      const previousPrice = parseFloat(row.price);
      const openPrice = parseFloat(row.openPrice);

      const changePct = (Math.random() - 0.49) * 0.012;
      const rawNew = previousPrice * (1 + changePct);

      const newPrice = parseFloat(
        clamp(rawNew, openPrice * 0.88, openPrice * 1.18).toFixed(4)
      );

      await db
        .update(pricesTable)
        .set({
          price: newPrice.toFixed(4),
          recordedAt: new Date(),
        })
        .where(eq(pricesTable.equityId, row.equityId));

      eventBus.publish({
        type: "PriceUpdated",
        equityId: row.equityId,
        ticker: row.ticker,
        price: newPrice,
        previousPrice,
        openPrice,
        timestamp: new Date().toISOString(),
      });
    }
  } catch (err) {
    logger.error({ err }, "Market tick error");
  }
}

export function startMarketSimulator(): void {
  if (simulatorInterval) return;

  logger.info("Starting market price simulator");

  const intervalMs = 7000 + Math.random() * 3000;
  simulatorInterval = setInterval(() => {
    void tickPrices();
  }, intervalMs);

  void tickPrices();
}

export function stopMarketSimulator(): void {
  if (simulatorInterval) {
    clearInterval(simulatorInterval);
    simulatorInterval = null;
    logger.info("Market simulator stopped");
  }
}
