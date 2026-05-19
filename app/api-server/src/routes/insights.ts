import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  clientsTable,
  alertsTable,
  insightsTable,
} from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { ListInsightsQueryParams, ListInsightsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/insights", async (req, res): Promise<void> => {
  const query = ListInsightsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const limit = query.data.limit ?? 20;

  const insights = await db
    .select({
      id: insightsTable.id,
      alertId: insightsTable.alertId,
      explanation: insightsTable.explanation,
      suggestedAction: insightsTable.suggestedAction,
      severity: insightsTable.severity,
      disclaimer: insightsTable.disclaimer,
      createdAt: insightsTable.createdAt,
      clientId: clientsTable.id,
      clientName: clientsTable.name,
      ruleType: alertsTable.ruleType,
    })
    .from(insightsTable)
    .innerJoin(alertsTable, eq(insightsTable.alertId, alertsTable.id))
    .innerJoin(clientsTable, eq(alertsTable.clientId, clientsTable.id))
    .orderBy(desc(insightsTable.createdAt))
    .limit(limit);

  const result = insights.map((i) => ({
    id: i.id,
    alertId: i.alertId,
    explanation: i.explanation,
    suggestedAction: i.suggestedAction,
    severity: i.severity,
    disclaimer: i.disclaimer,
    createdAt: i.createdAt?.toISOString() ?? new Date().toISOString(),
    clientId: i.clientId,
    clientName: i.clientName,
    ruleType: i.ruleType,
  }));

  res.json(ListInsightsResponse.parse(result));
});

export default router;
