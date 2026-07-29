import { pgTable, text, serial, timestamp, integer, jsonb, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const weeklyReportsTable = pgTable("weekly_reports", {
  id: serial("id").primaryKey(),
  workspaceId: integer("workspace_id").notNull(),
  weekStartDate: date("week_start_date", { mode: "string" }).notNull(),
  status: text("status").notNull().default("completed"),
  totalItems: integer("total_items").notNull().default(0),
  completedItems: integer("completed_items").notNull().default(0),
  snoozedItems: integer("snoozed_items").notNull().default(0),
  ignoredItems: integer("ignored_items").notNull().default(0),
  topSkills: jsonb("top_skills").$type<string[]>().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertWeeklyReportSchema = createInsertSchema(weeklyReportsTable).omit({ id: true, createdAt: true });
export type InsertWeeklyReport = z.infer<typeof insertWeeklyReportSchema>;
export type WeeklyReport = typeof weeklyReportsTable.$inferSelect;
