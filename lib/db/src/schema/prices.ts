import { pgTable, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { equitiesTable } from "./equities";

export const pricesTable = pgTable("prices", {
  id: serial("id").primaryKey(),
  equityId: integer("equity_id").notNull().references(() => equitiesTable.id),
  price: numeric("price", { precision: 10, scale: 4 }).notNull(),
  openPrice: numeric("open_price", { precision: 10, scale: 4 }).notNull(),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPriceSchema = createInsertSchema(pricesTable).omit({ id: true, recordedAt: true });
export type InsertPrice = z.infer<typeof insertPriceSchema>;
export type Price = typeof pricesTable.$inferSelect;
