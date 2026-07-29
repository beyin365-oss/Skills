import { Router, type IRouter } from "express";
import { eq, desc, and } from "drizzle-orm";
import { db, actionItemsTable, skillRunsTable, connectionsTable, skillInstallationsTable } from "@workspace/db";
import { GetDashboardResponse } from "@workspace/api-zod";
import { sql } from "drizzle-orm";

const router: IRouter = Router();
const WORKSPACE_ID = 1;

router.get("/dashboard", async (_req, res): Promise<void> => {
  const [items, recentRuns, connections, installations] = await Promise.all([
    db
      .select()
      .from(actionItemsTable)
      .where(eq(actionItemsTable.workspaceId, WORKSPACE_ID))
      .orderBy(desc(actionItemsTable.score)),
    db
      .select()
      .from(skillRunsTable)
      .where(eq(skillRunsTable.workspaceId, WORKSPACE_ID))
      .orderBy(desc(skillRunsTable.startedAt))
      .limit(5),
    db
      .select()
      .from(connectionsTable)
      .where(eq(connectionsTable.workspaceId, WORKSPACE_ID)),
    db
      .select()
      .from(skillInstallationsTable)
      .where(
        and(
          eq(skillInstallationsTable.workspaceId, WORKSPACE_ID),
          eq(skillInstallationsTable.status, "active")
        )
      ),
  ]);

  const pendingItems = items.filter((i) => i.status === "pending");
  const urgentItems = pendingItems.filter((i) => i.score >= 75);
  const doneItems = items.filter((i) => i.status === "done");
  const completionRate = items.length > 0 ? doneItems.length / items.length : 0;

  const lastRun = recentRuns[0];

  const connectionStatus: Record<string, string> = {};
  for (const conn of connections) {
    connectionStatus[conn.provider] = conn.status;
  }

  const weeklyBrief =
    pendingItems.length > 0
      ? `You have ${pendingItems.length} action item${pendingItems.length > 1 ? "s" : ""} requiring attention this week. ${urgentItems.length > 0 ? `${urgentItems.length} are high priority.` : ""}`
      : "Your action queue is clear for this week. Great work staying on top of follow-ups.";

  res.json(
    GetDashboardResponse.parse({
      pendingActions: pendingItems.length,
      urgentActions: urgentItems.length,
      completionRate,
      lastRunAt: lastRun?.startedAt ?? null,
      activeSkills: installations.length,
      weeklyBrief,
      connectionStatus,
      topItems: pendingItems.slice(0, 5),
      recentActivity: recentRuns,
    })
  );
});

export default router;
