import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  clientsTable,
  equitiesTable,
  holdingsTable,
  pricesTable,
  alertsTable,
} from "@workspace/db";
import { eq, gte, sql } from "drizzle-orm";
import { GetStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats", async (_req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [clientCountResult, todayAlerts, totalAlertsResult, allHoldings] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(clientsTable),
    db
      .select({
        clientId: alertsTable.clientId,
        severity: alertsTable.severity,
      })
      .from(alertsTable)
      .where(gte(alertsTable.triggeredAt, today)),
    db.select({ count: sql<number>`count(*)` }).from(alertsTable),
    db
      .select({
        clientId: holdingsTable.clientId,
        modelWeight: equitiesTable.modelWeight,
        shares: holdingsTable.shares,
        currentPrice: pricesTable.price,
      })
      .from(holdingsTable)
      .innerJoin(equitiesTable, eq(holdingsTable.equityId, equitiesTable.id))
      .innerJoin(pricesTable, eq(pricesTable.equityId, equitiesTable.id))
  ]);

  const clientCount = clientCountResult[0];
  const breachedClientIds = new Set(todayAlerts.map((a) => a.clientId));
  const highSeverityCount = todayAlerts.filter((a) => a.severity === "High").length;
  
  let totalDrift = 0;
  let driftCount = 0;

  const clientHoldings = new Map<number, { modelWeight: number; value: number }[]>();

  for (const h of allHoldings) {
    const value = parseFloat(h.shares) * parseFloat(h.currentPrice);
    const existing = clientHoldings.get(h.clientId) ?? [];
    existing.push({ modelWeight: parseFloat(h.modelWeight), value });
    clientHoldings.set(h.clientId, existing);
  }

  for (const [, positions] of clientHoldings) {
    const total = positions.reduce((s, p) => s + p.value, 0);
    if (total <= 0) continue;
    for (const pos of positions) {
      const actual = pos.value / total;
      totalDrift += Math.abs(actual - pos.modelWeight);
      driftCount++;
    }
  }

  const avgDrift = driftCount > 0 ? totalDrift / driftCount : 0;

  res.json(
    GetStatsResponse.parse({
      totalPortfolios: Number(clientCount?.count ?? 0),
      breachedToday: breachedClientIds.size,
      highSeverityCount,
      avgDrift,
      totalAlerts: Number(totalAlertsResult[0]?.count ?? 0),
      lastUpdated: new Date().toISOString(),
    })
  );
});

export default router;
