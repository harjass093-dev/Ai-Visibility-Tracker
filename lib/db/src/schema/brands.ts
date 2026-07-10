import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./auth";

export const brandsTable = pgTable("brands", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  industry: text("industry"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const competitorsTable = pgTable("competitors", {
  id: serial("id").primaryKey(),
  brandId: integer("brand_id")
    .notNull()
    .references(() => brandsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const promptsTable = pgTable("prompts", {
  id: serial("id").primaryKey(),
  brandId: integer("brand_id")
    .notNull()
    .references(() => brandsTable.id, { onDelete: "cascade" }),
  promptText: text("prompt_text").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const runsTable = pgTable("runs", {
  id: serial("id").primaryKey(),
  promptId: integer("prompt_id")
    .notNull()
    .references(() => promptsTable.id, { onDelete: "cascade" }),
  aiModel: text("ai_model").notNull(),
  brandMentioned: boolean("brand_mentioned").notNull(),
  sentiment: text("sentiment").notNull(),
  competitorsMentioned: text("competitors_mentioned").array().notNull(),
  rawResponse: text("raw_response").notNull(),
  runAt: timestamp("run_at", { withTimezone: true }).notNull().defaultNow(),
});

export const brandsRelations = relations(brandsTable, ({ many }) => ({
  competitors: many(competitorsTable),
  prompts: many(promptsTable),
}));

export const promptsRelations = relations(promptsTable, ({ many }) => ({
  runs: many(runsTable),
}));

export const insertBrandSchema = createInsertSchema(brandsTable).omit({
  id: true,
  userId: true,
  createdAt: true,
});
export type InsertBrand = z.infer<typeof insertBrandSchema>;
export type Brand = typeof brandsTable.$inferSelect;

export const insertCompetitorSchema = createInsertSchema(
  competitorsTable,
).omit({ id: true, brandId: true, createdAt: true });
export type InsertCompetitor = z.infer<typeof insertCompetitorSchema>;
export type Competitor = typeof competitorsTable.$inferSelect;

export const insertPromptSchema = createInsertSchema(promptsTable).omit({
  id: true,
  brandId: true,
  createdAt: true,
});
export type InsertPrompt = z.infer<typeof insertPromptSchema>;
export type Prompt = typeof promptsTable.$inferSelect;

export type Run = typeof runsTable.$inferSelect;
