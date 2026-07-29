import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, approvalsTable } from "@workspace/db";
import {
  ListApprovalsQueryParams,
  ListApprovalsResponse,
  DecideApprovalParams,
  DecideApprovalBody,
  DecideApprovalResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const WORKSPACE_ID = 1;

router.get("/approvals", async (req, res): Promise<void> => {
  const params = ListApprovalsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { status } = params.data;
  const conditions = [eq(approvalsTable.workspaceId, WORKSPACE_ID)];
  if (status) conditions.push(eq(approvalsTable.status, status));
  const whereClause = conditions.length === 1 ? conditions[0] : and(...conditions);

  const approvals = await db.select().from(approvalsTable).where(whereClause);
  res.json(ListApprovalsResponse.parse(approvals));
});

router.post("/approvals/:id/decide", async (req, res): Promise<void> => {
  const params = DecideApprovalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = DecideApprovalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(approvalsTable)
    .set({
      status: parsed.data.decision,
      decidedAt: new Date(),
    })
    .where(
      and(
        eq(approvalsTable.id, params.data.id),
        eq(approvalsTable.workspaceId, WORKSPACE_ID)
      )
    )
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Approval not found" });
    return;
  }

  res.json(DecideApprovalResponse.parse(updated));
});

export default router;
