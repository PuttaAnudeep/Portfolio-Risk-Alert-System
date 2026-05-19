import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { equitiesTable, pricesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetCurrentPricesResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/market/prices", async (_req, res): Promise<void> => {
  const prices = await db
    .select({
      equityId: equitiesTable.id,
      ticker: equitiesTable.ticker,
      name: equitiesTable.name,
      sector: equitiesTable.sector,
      price: pricesTable.price,
      openPrice: pricesTable.openPrice,
    })
    .from(pricesTable)
    .innerJoin(equitiesTable, eq(pricesTable.equityId, equitiesTable.id));

  const result = prices.map((p) => {
    const price = parseFloat(p.price);
    const openPrice = parseFloat(p.openPrice);
    const change = price - openPrice;
    const changePct = openPrice > 0 ? change / openPrice : 0;

    return {
      equityId: p.equityId,
      ticker: p.ticker,
      name: p.name,
      sector: p.sector,
      price,
      openPrice,
      change,
      changePct,
    };
  });

  res.json(GetCurrentPricesResponse.parse(result));
});

export default router;
