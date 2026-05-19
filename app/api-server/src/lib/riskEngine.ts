import { db } from "@workspace/db";
import {
  clientsTable,
  equitiesTable,
  holdingsTable,
  pricesTable,
  alertsTable,
} from "@workspace/db";
import { eq, and, gte } from "drizzle-orm";
import { eventBus } from "./eventBus";
import { logger } from "./logger";

const DRIFT_THRESHOLD = 0.05;
const CONCENTRATION_THRESHOLD = 0.20;
const DAILY_DROP_THRESHOLD = 0.03;

function classifySeverity(breachAmount: number, threshold: number): string {
  const ratio = breachAmount / threshold;
  if (ratio >= 2.0) return "High";
  if (ratio >= 1.3) return "Medium";
  return "Low";
}

async function evaluateClientRisk(clientId: number): Promise<void> {
  const holdings = await db
    .select({
      equityId: holdingsTable.equityId,
      shares: holdingsTable.shares,
      ticker: equitiesTable.ticker,
      name: equitiesTable.name,
      sector: equitiesTable.sector,
      modelWeight: equitiesTable.modelWeight,
      currentPrice: pricesTable.price,
      openPrice: pricesTable.openPrice,
    })
    .from(holdingsTable)
    .innerJoin(equitiesTable, eq(holdingsTable.equityId, equitiesTable.id))
    .innerJoin(pricesTable, eq(pricesTable.equityId, equitiesTable.id))
    .where(eq(holdingsTable.clientId, clientId));

  if (holdings.length === 0) return;

  const positions = holdings.map((h) => ({
    equityId: h.equityId,
    ticker: h.ticker,
    name: h.name,
    sector: h.sector,
    modelWeight: parseFloat(h.modelWeight),
    currentPrice: parseFloat(h.currentPrice),
    openPrice: parseFloat(h.openPrice),
    shares: parseFloat(h.shares),
    currentValue: parseFloat(h.shares) * parseFloat(h.currentPrice),
    openValue: parseFloat(h.shares) * parseFloat(h.openPrice),
  }));

  const totalValue = positions.reduce((sum, p) => sum + p.currentValue, 0);
  const totalOpenValue = positions.reduce((sum, p) => sum + p.openValue, 0);

  if (totalValue <= 0) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const pos of positions) {
    const actualWeight = pos.currentValue / totalValue;
    const drift = Math.abs(actualWeight - pos.modelWeight);

    if (drift > DRIFT_THRESHOLD) {
      const direction = actualWeight > pos.modelWeight ? "overweight" : "underweight";
      const severity = classifySeverity(drift, DRIFT_THRESHOLD);
      const details = `${pos.ticker} is ${direction} by ${(drift * 100).toFixed(1)}% (actual: ${(actualWeight * 100).toFixed(1)}%, model: ${(pos.modelWeight * 100).toFixed(1)}%)`;

      const recentAlert = await db
        .select()
        .from(alertsTable)
        .where(
          and(
            eq(alertsTable.clientId, clientId),
            eq(alertsTable.ruleType, "allocation_drift"),
            gte(alertsTable.triggeredAt, today)
          )
        )
        .limit(1);

      if (recentAlert.length === 0) {
        const [alert] = await db
          .insert(alertsTable)
          .values({
            clientId,
            ruleType: "allocation_drift",
            severity,
            details,
            portfolioValue: totalValue.toFixed(4),
          })
          .returning();

        if (alert) {
          eventBus.publish({
            type: "RiskThresholdBreached",
            alertId: alert.id,
            clientId,
            ruleType: "allocation_drift",
            severity,
            details,
            portfolioValue: totalValue,
            timestamp: new Date().toISOString(),
          });
        }
      }
    }
  }

  for (const pos of positions) {
    const concentration = pos.currentValue / totalValue;

    if (concentration > CONCENTRATION_THRESHOLD) {
      const severity = classifySeverity(concentration, CONCENTRATION_THRESHOLD);
      const details = `${pos.ticker} represents ${(concentration * 100).toFixed(1)}% of portfolio (limit: ${(CONCENTRATION_THRESHOLD * 100).toFixed(0)}%)`;

      const recentAlert = await db
        .select()
        .from(alertsTable)
        .where(
          and(
            eq(alertsTable.clientId, clientId),
            eq(alertsTable.ruleType, "concentration_risk"),
            gte(alertsTable.triggeredAt, today)
          )
        )
        .limit(1);

      if (recentAlert.length === 0) {
        const [alert] = await db
          .insert(alertsTable)
          .values({
            clientId,
            ruleType: "concentration_risk",
            severity,
            details,
            portfolioValue: totalValue.toFixed(4),
          })
          .returning();

        if (alert) {
          eventBus.publish({
            type: "RiskThresholdBreached",
            alertId: alert.id,
            clientId,
            ruleType: "concentration_risk",
            severity,
            details,
            portfolioValue: totalValue,
            timestamp: new Date().toISOString(),
          });
        }
      }
    }
  }

  if (totalOpenValue > 0) {
    const dailyDrop = (totalOpenValue - totalValue) / totalOpenValue;

    if (dailyDrop > DAILY_DROP_THRESHOLD) {
      const severity = classifySeverity(dailyDrop, DAILY_DROP_THRESHOLD);
      const details = `Portfolio dropped ${(dailyDrop * 100).toFixed(2)}% today (loss: $${(totalOpenValue - totalValue).toLocaleString("en-US", { maximumFractionDigits: 0 })})`;

      const recentAlert = await db
        .select()
        .from(alertsTable)
        .where(
          and(
            eq(alertsTable.clientId, clientId),
            eq(alertsTable.ruleType, "daily_drop"),
            gte(alertsTable.triggeredAt, today)
          )
        )
        .limit(1);

      if (recentAlert.length === 0) {
        const [alert] = await db
          .insert(alertsTable)
          .values({
            clientId,
            ruleType: "daily_drop",
            severity,
            details,
            portfolioValue: totalValue.toFixed(4),
          })
          .returning();

        if (alert) {
          eventBus.publish({
            type: "RiskThresholdBreached",
            alertId: alert.id,
            clientId,
            ruleType: "daily_drop",
            severity,
            details,
            portfolioValue: totalValue,
            timestamp: new Date().toISOString(),
          });
        }
      }
    }
  }
}

let evaluationInProgress = false;
let evaluationQueue: Set<number> = new Set();

async function processQueue(): Promise<void> {
  if (evaluationInProgress) return;
  if (evaluationQueue.size === 0) return;

  evaluationInProgress = true;
  const toProcess = [...evaluationQueue];
  evaluationQueue = new Set();

  for (const clientId of toProcess) {
    try {
      await evaluateClientRisk(clientId);
    } catch (err) {
      logger.error({ err, clientId }, "Risk evaluation error");
    }
  }

  evaluationInProgress = false;

  if (evaluationQueue.size > 0) {
    void processQueue();
  }
}

async function getAllClientIds(): Promise<number[]> {
  const clients = await db.select({ id: clientsTable.id }).from(clientsTable);
  return clients.map((c) => c.id);
}

export function startRiskEngine(): void {
  logger.info("Starting risk engine");

  eventBus.subscribe("PriceUpdated", async () => {
    try {
      const clientIds = await getAllClientIds();
      for (const id of clientIds) {
        evaluationQueue.add(id);
      }
      void processQueue();
    } catch (err) {
      logger.error({ err }, "Risk engine queue error");
    }
  });
}
