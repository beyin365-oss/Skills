import { Router, type IRouter } from "express";
import { eq, and, count, sql } from "drizzle-orm";
import { db, actionItemsTable } from "@workspace/db";
import {
  ListActionItemsQueryParams,
  ListActionItemsResponse,
  GetActionItemParams,
  GetActionItemResponse,
  SubmitFeedbackParams,
  SubmitFeedbackBody,
  SubmitFeedbackResponse,
  RegenerateDraftParams,
  RegenerateDraftResponse,
  GetActionItemSummaryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const WORKSPACE_ID = 1;

router.get("/action-items/summary", async (_req, res): Promise<void> => {
  const items = await db
    .select()
    .from(actionItemsTable)
    .where(eq(actionItemsTable.workspaceId, WORKSPACE_ID));

  const byStatus: Record<string, number> = { pending: 0, done: 0, snoozed: 0, ignored: 0 };
  const byType: Record<string, number> = {};

  for (const item of items) {
    byStatus[item.status] = (byStatus[item.status] ?? 0) + 1;
    byType[item.type] = (byType[item.type] ?? 0) + 1;
  }

  res.json(
    GetActionItemSummaryResponse.parse({
      total: items.length,
      pending: byStatus.pending ?? 0,
      done: byStatus.done ?? 0,
      snoozed: byStatus.snoozed ?? 0,
      ignored: byStatus.ignored ?? 0,
      byType,
    })
  );
});

router.get("/action-items", async (req, res): Promise<void> => {
  const params = ListActionItemsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { status, type, limit = 20, offset = 0 } = params.data;

  const conditions = [eq(actionItemsTable.workspaceId, WORKSPACE_ID)];
  if (status) conditions.push(eq(actionItemsTable.status, status));
  if (type) conditions.push(eq(actionItemsTable.type, type));

  const whereClause = conditions.length === 1 ? conditions[0] : and(...conditions);

  const [items, totalResult] = await Promise.all([
    db
      .select()
      .from(actionItemsTable)
      .where(whereClause)
      .orderBy(sql`${actionItemsTable.score} DESC`)
      .limit(Number(limit))
      .offset(Number(offset)),
    db
      .select({ count: count() })
      .from(actionItemsTable)
      .where(whereClause),
  ]);

  res.json(ListActionItemsResponse.parse({ items, total: totalResult[0]?.count ?? 0 }));
});

router.get("/action-items/:id", async (req, res): Promise<void> => {
  const params = GetActionItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db
    .select()
    .from(actionItemsTable)
    .where(
      and(
        eq(actionItemsTable.id, params.data.id),
        eq(actionItemsTable.workspaceId, WORKSPACE_ID)
      )
    );
  if (!item) {
    res.status(404).json({ error: "Action item not found" });
    return;
  }
  res.json(GetActionItemResponse.parse(item));
});

router.post("/action-items/:id/feedback", async (req, res): Promise<void> => {
  const params = SubmitFeedbackParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = SubmitFeedbackBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const statusMap: Record<string, string> = {
    done: "done",
    snoozed: "snoozed",
    ignored: "ignored",
    not_relevant: "ignored",
    useful: "pending",
    not_useful: "pending",
  };
  const newStatus = statusMap[parsed.data.feedbackType] ?? "pending";

  const [updated] = await db
    .update(actionItemsTable)
    .set({
      status: newStatus,
      resolvedAt: ["done", "snoozed", "ignored"].includes(newStatus) ? new Date() : null,
    })
    .where(
      and(
        eq(actionItemsTable.id, params.data.id),
        eq(actionItemsTable.workspaceId, WORKSPACE_ID)
      )
    )
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Action item not found" });
    return;
  }

  res.json(SubmitFeedbackResponse.parse(updated));
});

router.post("/action-items/:id/draft/regenerate", async (req, res): Promise<void> => {
  const params = RegenerateDraftParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db
    .select()
    .from(actionItemsTable)
    .where(
      and(
        eq(actionItemsTable.id, params.data.id),
        eq(actionItemsTable.workspaceId, WORKSPACE_ID)
      )
    );

  if (!item) {
    res.status(404).json({ error: "Action item not found" });
    return;
  }

  const drafts = [
    `Hi ${item.contactName ?? "there"},\n\nI wanted to follow up on ${item.subject ?? "our recent conversation"}. I noticed we haven't connected recently and wanted to check in.\n\nWould you be available for a quick call this week?\n\nBest regards`,
    `Following up on ${item.subject ?? "my previous message"} — I want to make sure this doesn't fall through the cracks. Is there anything I can do to help move things forward?\n\nLooking forward to your response.`,
    `Hi ${item.contactName ?? "there"}, just circling back on this. Happy to answer any questions or provide more context if helpful.\n\nLet me know what works best for you.`,
  ];

  const newDraft = drafts[Math.floor(Math.random() * drafts.length)];

  const [updated] = await db
    .update(actionItemsTable)
    .set({ draftText: newDraft })
    .where(eq(actionItemsTable.id, params.data.id))
    .returning();

  res.json(RegenerateDraftResponse.parse(updated));
});

export default router;
