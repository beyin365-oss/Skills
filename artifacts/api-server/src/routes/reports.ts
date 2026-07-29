import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, weeklyReportsTable, actionItemsTable } from "@workspace/db";
import {
  GetWeeklyReportsResponse,
  GetOutcomeMetricsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const WORKSPACE_ID = 1;

router.get("/reports/weekly", async (_req, res): Promise<void> => {
  const reports = await db
    .select()
    .from(weeklyReportsTable)
    .where(eq(weeklyReportsTable.workspaceId, WORKSPACE_ID))
    .orderBy(desc(weeklyReportsTable.weekStartDate));
  res.json(GetWeeklyReportsResponse.parse(reports));
});

router.get("/reports/outcomes", async (_req, res): Promise<void> => {
  const reports = await db
    .select()
    .from(weeklyReportsTable)
    .where(eq(weeklyReportsTable.workspaceId, WORKSPACE_ID))
    .orderBy(desc(weeklyReportsTable.weekStartDate))
    .limit(12);

  const items = await db
    .select()
    .from(actionItemsTable)
    .where(eq(actionItemsTable.workspaceId, WORKSPACE_ID));

  const total = items.length;
  const done = items.filter((i) => i.status === "done").length;
  const completionRate = total > 0 ? done / total : 0;

  const withDraft = items.filter((i) => i.draftText).length;
  const draftUsageRate = total > 0 ? withDraft / total : 0;

  const weeklyTrend = reports.map((r) => ({
    week: r.weekStartDate,
    completed: r.completedItems,
    generated: r.totalItems,
  }));

  const byType: Record<string, number> = {};
  for (const item of items) {
    byType[item.type] = (byType[item.type] ?? 0) + 1;
  }
  const topActionTypes = Object.entries(byType)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([type, count]) => ({ type, count }));

  res.json(
    GetOutcomeMetricsResponse.parse({
      completionRate,
      weeklyTrend,
      topActionTypes,
      draftUsageRate,
      estimatedHoursSaved: done * 0.5,
    })
  );
});

export default router;
