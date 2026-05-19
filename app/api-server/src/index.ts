import app from "./app";
import { logger } from "./lib/logger";
import { initializeDatabase } from "./lib/dbInitializer";
import { startMarketSimulator } from "./lib/marketSimulator";
import { startRiskEngine } from "./lib/riskEngine";
import { startAIInsightService } from "./lib/aiInsightService";

const rawPort = process.env["PORT"] || "5000";

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, async (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");

  try {
    await initializeDatabase();
    startAIInsightService();
    startRiskEngine();
    if (process.env.ENABLE_MARKET_SIMULATOR !== "false") {
      startMarketSimulator();
    } else {
      logger.info("Market simulator disabled via environment configuration");
    }
    logger.info("All services started");
  } catch (startErr) {
    logger.error({ err: startErr }, "Failed to start background services");
  }
});
