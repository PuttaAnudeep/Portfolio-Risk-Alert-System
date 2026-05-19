import { seedDatabase as coreSeed } from "@workspace/db";
import { logger } from "./logger";

export async function initializeDatabase(): Promise<void> {
  try {
    await coreSeed();
  } catch (err) {
    logger.error({ err }, "Failed to initialize and seed database");
    throw err;
  }
}
