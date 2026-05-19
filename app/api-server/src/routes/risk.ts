import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  clientsTable,
  alertsTable,
  insightsTable,
} from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import {
  ListAlertsQueryParams,
  GetAlertParams,
  ListAlertsResponse,
  GetAlertResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/risk/alerts", async (req, res): Promise<void> => {
  const query = ListAlertsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const limit = query.data.limit ?? 50;
  const clientId = query.data.clientId;

  const whereClause = clientId
    ? eq(alertsTable.clientId, clientId)
    : undefined;

  const alerts = await db
    .select({
      id: alertsTable.id,
      clientId: alertsTable.clientId,
      clientName: clientsTable.name,
      ruleType: alertsTable.ruleType,
      severity: alertsTable.severity,
      details: alertsTable.details,
      portfolioValue: alertsTable.portfolioValue,
      triggeredAt: alertsTable.triggeredAt,
    })
    .from(alertsTable)
    .innerJoin(clientsTable, eq(alertsTable.clientId, clientsTable.id))
    .where(whereClause)
    .orderBy(desc(alertsTable.triggeredAt))
    .limit(limit);

  const result = alerts.map((a) => ({
    id: a.id,
    clientId: a.clientId,
    clientName: a.clientName,
    ruleType: a.ruleType,
    severity: a.severity,
    details: a.details,
    portfolioValue: a.portfolioValue ? parseFloat(a.portfolioValue) : null,
    triggeredAt: a.triggeredAt?.toISOString() ?? new Date().toISOString(),
  }));

  res.json(ListAlertsResponse.parse(result));
});

router.get("/risk/alerts/:id", async (req, res): Promise<void> => {
  const params = GetAlertParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [alert] = await db
    .select({
      id: alertsTable.id,
      clientId: alertsTable.clientId,
      clientName: clientsTable.name,
      ruleType: alertsTable.ruleType,
      severity: alertsTable.severity,
      details: alertsTable.details,
      portfolioValue: alertsTable.portfolioValue,
      triggeredAt: alertsTable.triggeredAt,
    })
    .from(alertsTable)
    .innerJoin(clientsTable, eq(alertsTable.clientId, clientsTable.id))
    .where(eq(alertsTable.id, params.data.id));

  if (!alert) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }

  const [insight] = await db
    .select()
    .from(insightsTable)
    .where(eq(insightsTable.alertId, alert.id));

  const result = {
    id: alert.id,
    clientId: alert.clientId,
    clientName: alert.clientName,
    ruleType: alert.ruleType,
    severity: alert.severity,
    details: alert.details,
    portfolioValue: alert.portfolioValue ? parseFloat(alert.portfolioValue) : null,
    triggeredAt: alert.triggeredAt?.toISOString() ?? new Date().toISOString(),
    insight: insight
      ? {
          id: insight.id,
          alertId: insight.alertId,
          explanation: insight.explanation,
          suggestedAction: insight.suggestedAction,
          severity: insight.severity,
          disclaimer: insight.disclaimer,
          createdAt: insight.createdAt?.toISOString() ?? new Date().toISOString(),
        }
      : undefined,
  };

  res.json(GetAlertResponse.parse(result));
});

export default router;
