import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const skillRunsTable = pgTable("skill_runs", {
  id: serial("id").primaryKey(),
  workspaceId: integer("workspace_id").notNull(),
  skillId: text("skill_id").notNull(),
  trigger: text("trigger").notNull().default("scheduled"),
  status: text("status").notNull().default("queued"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  itemsGenerated: integer("items_generated"),
  itemsActedOn: integer("items_acted_on"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSkillRunSchema = createInsertSchema(skillRunsTable).omit({ id: true, createdAt: true });
export type InsertSkillRun = z.infer<typeof insertSkillRunSchema>;
export type SkillRun = typeof skillRunsTable.$inferSelect;
