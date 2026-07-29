import { pgTable, text, serial, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const skillsTable = pgTable("skills", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  objective: text("objective").notNull(),
  requiredConnectors: jsonb("required_connectors").$type<string[]>().default([]),
  cadence: text("cadence").notNull().default("weekly"),
  expectedOutcome: text("expected_outcome"),
  whyPayFor: text("why_pay_for"),
  installCount: integer("install_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSkillSchema = createInsertSchema(skillsTable).omit({ createdAt: true });
export type InsertSkill = z.infer<typeof insertSkillSchema>;
export type Skill = typeof skillsTable.$inferSelect;

export const skillInstallationsTable = pgTable("skill_installations", {
  id: serial("id").primaryKey(),
  workspaceId: integer("workspace_id").notNull(),
  skillId: text("skill_id").notNull(),
  status: text("status").notNull().default("active"),
  schedule: text("schedule"),
  deliveryDestination: text("delivery_destination"),
  lastRunAt: timestamp("last_run_at", { withTimezone: true }),
  nextRunAt: timestamp("next_run_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSkillInstallationSchema = createInsertSchema(skillInstallationsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSkillInstallation = z.infer<typeof insertSkillInstallationSchema>;
export type SkillInstallation = typeof skillInstallationsTable.$inferSelect;
