import { db } from "@workspace/db";
import {
  clientsTable,
  equitiesTable,
  holdingsTable,
  pricesTable,
  alertsTable,
  insightsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { openai, isAIConfigured } from "@workspace/integrations-openai-ai-server";
import { eventBus, type RiskThresholdBreachedEvent } from "./eventBus";
import { logger } from "./logger";

const DISCLAIMER =
  "This commentary is for informational purposes only and does not constitute financial advice. Past portfolio performance does not guarantee future results. Consult a qualified financial advisor before making any investment decisions.";

interface InsightOutput {
  explanation: string;
  suggestedAction: string;
  severity: "Low" | "Medium" | "High";
  disclaimer: string;
}

async function generateInsight(
  event: RiskThresholdBreachedEvent
): Promise<void> {
  const [client] = await db
    .select()
    .from(clientsTable)
    .where(eq(clientsTable.id, event.clientId));

  if (!client) return;

  const holdings = await db
    .select({
      ticker: equitiesTable.ticker,
      sector: equitiesTable.sector,
      modelWeight: equitiesTable.modelWeight,
      shares: holdingsTable.shares,
      currentPrice: pricesTable.price,
    })
    .from(holdingsTable)
    .innerJoin(equitiesTable, eq(holdingsTable.equityId, equitiesTable.id))
    .innerJoin(pricesTable, eq(pricesTable.equityId, equitiesTable.id))
    .where(eq(holdingsTable.clientId, event.clientId));

  const totalValue = holdings.reduce(
    (sum, h) => sum + parseFloat(h.shares) * parseFloat(h.currentPrice),
    0
  );

  const allocationSummary = holdings
    .map((h) => {
      const value = parseFloat(h.shares) * parseFloat(h.currentPrice);
      const actualPct = totalValue > 0 ? ((value / totalValue) * 100).toFixed(1) : "0.0";
      const modelPct = (parseFloat(h.modelWeight) * 100).toFixed(1);
      return `${h.ticker} (${h.sector}): actual ${actualPct}%, model ${modelPct}%`;
    })
    .join("; ");

  const ruleLabel =
    event.ruleType === "allocation_drift"
      ? "Allocation Drift"
      : event.ruleType === "concentration_risk"
      ? "Concentration Risk"
      : "Daily Portfolio Drop";

  const prompt = `You are a portfolio risk analyst. A risk threshold breach has been detected.

Client: ${client.name} (Risk profile: ${client.riskProfile})
Rule breached: ${ruleLabel}
Severity: ${event.severity}
Details: ${event.details}
Current portfolio value: $${event.portfolioValue.toLocaleString("en-US", { maximumFractionDigits: 0 })}
Portfolio allocations: ${allocationSummary}

Respond with ONLY a valid JSON object in this exact format (no markdown, no explanation outside JSON):
{
  "explanation": "2-3 sentence plain-language explanation of what happened and why it matters",
  "suggestedAction": "1-2 sentence specific rebalancing recommendation",
  "severity": "${event.severity}"
}

Rules:
- Never guarantee investment returns
- Be factual and specific, referencing actual tickers and percentages
- The disclaimer will be added separately, do not include it in your response
- Use clear, professional language suitable for a retail investor`;

  try {
    let parsed: InsightOutput;

    if (!isAIConfigured) {
      logger.info({ alertId: event.alertId }, "OpenAI API key not configured. Generating realistic local hybrid commentary.");
      
      let explanation = "";
      let suggestedAction = "";

      if (event.ruleType === "allocation_drift") {
        explanation = `The client's portfolio allocation has drifted from the targeted ${client.riskProfile} model weights. Recent price movements have caused higher-performing assets to exceed their targeted allocations, resulting in unintended risk exposure.`;
        suggestedAction = "We recommend executing a rebalancing trade by trimming overallocated positions and redistributing capital to underweight assets to realign with the model portfolio.";
      } else if (event.ruleType === "concentration_risk") {
        explanation = `The portfolio has developed excessive concentration in a single asset (>20% weight). While momentum can be beneficial, this elevated concentration significantly increases the portfolio's exposure to single-stock volatility.`;
        suggestedAction = "Consider trimming the concentrated position and deploying the proceeds into other diversified sectors to lower idiosyncratic risk.";
      } else {
        explanation = `A significant single-day portfolio drawdown (>3%) has been detected, driven by recent market changes or adverse price movement in major holdings.`;
        suggestedAction = "We advise maintaining a long-term outlook. Review the asset class mix and consider increasing cash or short-term defensive allocations if short-term liquidity is needed.";
      }

      parsed = {
        explanation,
        suggestedAction,
        severity: event.severity as "Low" | "Medium" | "High",
        disclaimer: DISCLAIMER,
      };
    } else {
      try {
        const model = process.env.GEMINI_API_KEY 
          ? "gemini-2.5-flash" 
          : (process.env.AI_INTEGRATIONS_OPENAI_MODEL || 
            (process.env.AI_INTEGRATIONS_OPENAI_BASE_URL?.includes("generativelanguage") ? "gemini-2.5-flash" : "gpt-5-mini"));

        const completion = await openai.chat.completions.create({
          model: model,
          max_completion_tokens: 500,
          messages: [{ role: "user", content: prompt }],
        });

        const raw = completion.choices[0]?.message?.content?.trim() ?? "";
        parsed = JSON.parse(raw) as InsightOutput;
      } catch (err: any) {
        if (err.status === 429 || err.statusCode === 429 || err.message?.includes("429")) {
          logger.warn({ alertId: event.alertId }, "Gemini API rate limit (429) hit. Falling back to local premium commentary.");
        } else {
          logger.error({ err, alertId: event.alertId }, "AI API call failed. Falling back to local premium commentary.");
        }

        let explanation = "";
        let suggestedAction = "";

        if (event.ruleType === "allocation_drift") {
          explanation = `The client's portfolio allocation has drifted from the targeted ${client.riskProfile} model weights. Recent price movements have caused higher-performing assets to exceed their targeted allocations, resulting in unintended risk exposure.`;
          suggestedAction = "We recommend executing a rebalancing trade by trimming overallocated positions and redistributing capital to underweight assets to realign with the model portfolio.";
        } else if (event.ruleType === "concentration_risk") {
          explanation = `The portfolio has developed excessive concentration in a single asset (>20% weight). While momentum can be beneficial, this elevated concentration significantly increases the portfolio's exposure to single-stock volatility.`;
          suggestedAction = "Consider trimming the concentrated position and deploying the proceeds into other diversified sectors to lower idiosyncratic risk.";
        } else {
          explanation = `A significant single-day portfolio drawdown (>3%) has been detected, driven by recent market changes or adverse price movement in major holdings.`;
          suggestedAction = "We advise maintaining a long-term outlook. Review the asset class mix and consider increasing cash or short-term defensive allocations if short-term liquidity is needed.";
        }

        parsed = {
          explanation,
          suggestedAction,
          severity: event.severity as "Low" | "Medium" | "High",
          disclaimer: DISCLAIMER,
        };
      }
    }

    const [insight] = await db
      .insert(insightsTable)
      .values({
        alertId: event.alertId,
        explanation: parsed.explanation,
        suggestedAction: parsed.suggestedAction,
        severity: parsed.severity ?? event.severity,
        disclaimer: DISCLAIMER,
      })
      .returning();

    if (insight) {
      eventBus.publish({
        type: "AIInsightGenerated",
        insightId: insight.id,
        alertId: event.alertId,
        clientId: event.clientId,
        severity: insight.severity,
        timestamp: new Date().toISOString(),
      });

      logger.info({ insightId: insight.id, alertId: event.alertId }, "AI insight generated");
    }
  } catch (err) {
    logger.error({ err, alertId: event.alertId }, "Failed to generate AI insight");
  }
}

export function startAIInsightService(): void {
  logger.info("Starting AI insight service");

  eventBus.subscribe("RiskThresholdBreached", (event) => {
    if (event.type === "RiskThresholdBreached") {
      void generateInsight(event as RiskThresholdBreachedEvent);
    }
  });
}
