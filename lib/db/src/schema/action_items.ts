import { pgTable, text, serial, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const actionItemsTable = pgTable("action_items", {
  id: serial("id").primaryKey(),
  workspaceId: integer("workspace_id").notNull(),
  type: text("type").notNull(),
  score: integer("score").notNull().default(0),
  status: text("status").notNull().default("pending"),
  reason: text("reason").notNull(),
  draftText: text("draft_text"),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  subject: text("subject"),
  skillId: text("skill_id"),
  evidence: jsonb("evidence").$type<Array<{
    id: number;
    type: string;
    content: string;
    sender?: string;
    occurredAt: string;
    sourceUrl?: string;
  }>>().default([]),
  scoreComponents: jsonb("score_components").$type<Record<string, number>>().default({}),
  dueAt: timestamp("due_at", { withTimezone: true }),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertActionItemSchema = createInsertSchema(actionItemsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertActionItem = z.infer<typeof insertActionItemSchema>;
export type ActionItem = typeof actionItemsTable.$inferSelect;
