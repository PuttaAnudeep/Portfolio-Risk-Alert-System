import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  clientsTable,
  equitiesTable,
  holdingsTable,
  pricesTable,
  alertsTable,
} from "@workspace/db";
import { eq, sql, desc } from "drizzle-orm";
import {
  GetPortfolioParams,
  ListPortfoliosResponse,
  GetPortfolioResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/portfolios", async (req, res): Promise<void> => {
  const clients = await db.select().from(clientsTable);

  const allHoldings = await db
    .select({
      clientId: holdingsTable.clientId,
      shares: holdingsTable.shares,
      currentPrice: pricesTable.price,
    })
    .from(holdingsTable)
    .innerJoin(equitiesTable, eq(holdingsTable.equityId, equitiesTable.id))
    .innerJoin(pricesTable, eq(pricesTable.equityId, equitiesTable.id));

  const allAlerts = await db
    .select({
      clientId: alertsTable.clientId,
      severity: alertsTable.severity,
      triggeredAt: alertsTable.triggeredAt,
    })
    .from(alertsTable)
    .orderBy(desc(alertsTable.triggeredAt));

  const clientHoldings = new Map<number, typeof allHoldings>();
  for (const h of allHoldings) {
    if (!clientHoldings.has(h.clientId)) {
      clientHoldings.set(h.clientId, []);
    }
    clientHoldings.get(h.clientId)!.push(h);
  }

  const clientAlerts = new Map<number, typeof allAlerts>();
  for (const a of allAlerts) {
    if (!clientAlerts.has(a.clientId)) {
      clientAlerts.set(a.clientId, []);
    }
    clientAlerts.get(a.clientId)!.push(a);
  }

  const summaries = clients.map((client) => {
    const holdings = clientHoldings.get(client.id) || [];
    const totalValue = holdings.reduce(
      (sum, h) => sum + parseFloat(h.shares) * parseFloat(h.currentPrice),
      0
    );

    const alerts = (clientAlerts.get(client.id) || []).slice(0, 10);

    const lastAlertAt =
      alerts.length > 0 ? alerts[0].triggeredAt?.toISOString() ?? null : null;

    const highCount = alerts.filter((a) => a.severity === "High").length;
    const medCount = alerts.filter((a) => a.severity === "Medium").length;

    const riskClassification =
      highCount > 0 ? "High" : medCount > 0 ? "Medium" : alerts.length > 0 ? "Low" : "OK";

    return {
      id: client.id,
      clientId: client.id,
      clientName: client.name,
      riskProfile: client.riskProfile,
      totalValue,
      riskClassification,
      lastAlertAt,
      alertCount: alerts.length,
    };
  });

  res.json(ListPortfoliosResponse.parse(summaries));
});

router.get("/portfolios/:id", async (req, res): Promise<void> => {
  const params = GetPortfolioParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [client] = await db
    .select()
    .from(clientsTable)
    .where(eq(clientsTable.id, params.data.id));

  if (!client) {
    res.status(404).json({ error: "Client not found" });
    return;
  }

  const holdings = await db
    .select({
      equityId: holdingsTable.equityId,
      ticker: equitiesTable.ticker,
      name: equitiesTable.name,
      sector: equitiesTable.sector,
      modelWeight: equitiesTable.modelWeight,
      shares: holdingsTable.shares,
      currentPrice: pricesTable.price,
    })
    .from(holdingsTable)
    .innerJoin(equitiesTable, eq(holdingsTable.equityId, equitiesTable.id))
    .innerJoin(pricesTable, eq(pricesTable.equityId, equitiesTable.id))
    .where(eq(holdingsTable.clientId, client.id));

  const totalValue = holdings.reduce(
    (sum, h) => sum + parseFloat(h.shares) * parseFloat(h.currentPrice),
    0
  );

  const allocations = holdings.map((h) => {
    const shares = parseFloat(h.shares);
    const currentPrice = parseFloat(h.currentPrice);
    const currentValue = shares * currentPrice;
    const actualWeight = totalValue > 0 ? currentValue / totalValue : 0;
    const modelWeight = parseFloat(h.modelWeight);
    const drift = actualWeight - modelWeight;

    return {
      equityId: h.equityId,
      ticker: h.ticker,
      name: h.name,
      sector: h.sector,
      shares,
      currentPrice,
      currentValue,
      actualWeight,
      modelWeight,
      drift,
    };
  });

  const highDrift = allocations.some((a) => Math.abs(a.drift) > 0.08);
  const medDrift = allocations.some((a) => Math.abs(a.drift) > 0.05);
  const highConc = allocations.some(
    (a) => totalValue > 0 && a.currentValue / totalValue > 0.25
  );

  const riskClassification =
    highDrift || highConc ? "High" : medDrift ? "Medium" : "OK";

  res.json(
    GetPortfolioResponse.parse({
      clientId: client.id,
      clientName: client.name,
      riskProfile: client.riskProfile,
      totalValue,
      riskClassification,
      allocations,
    })
  );
});

export default router;
