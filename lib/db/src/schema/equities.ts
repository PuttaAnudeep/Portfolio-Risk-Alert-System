import { pgTable, serial, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const equitiesTable = pgTable("equities", {
  id: serial("id").primaryKey(),
  ticker: text("ticker").notNull().unique(),
  name: text("name").notNull(),
  sector: text("sector").notNull(),
  modelWeight: numeric("model_weight", { precision: 6, scale: 4 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEquitySchema = createInsertSchema(equitiesTable).omit({ id: true, createdAt: true });
export type InsertEquity = z.infer<typeof insertEquitySchema>;
export type Equity = typeof equitiesTable.$inferSelect;
