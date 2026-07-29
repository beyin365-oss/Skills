import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, workspacesTable } from "@workspace/db";
import {
  GetWorkspaceResponse,
  UpdateWorkspaceBody,
  UpdateWorkspaceResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const WORKSPACE_ID = 1;

async function ensureWorkspace() {
  const existing = await db
    .select()
    .from(workspacesTable)
    .where(eq(workspacesTable.id, WORKSPACE_ID));
  if (existing.length === 0) {
    await db.insert(workspacesTable).values({
      name: "My Workspace",
      timezone: "America/New_York",
      deliveryDay: "monday",
      deliveryTime: "08:00",
      status: "active",
    });
  }
  return db
    .select()
    .from(workspacesTable)
    .where(eq(workspacesTable.id, WORKSPACE_ID))
    .then((r) => r[0]);
}

router.get("/workspace", async (req, res): Promise<void> => {
  const workspace = await ensureWorkspace();
  res.json(GetWorkspaceResponse.parse(workspace));
});

router.patch("/workspace", async (req, res): Promise<void> => {
  const parsed = UpdateWorkspaceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  await ensureWorkspace();
  const [updated] = await db
    .update(workspacesTable)
    .set(parsed.data)
    .where(eq(workspacesTable.id, WORKSPACE_ID))
    .returning();
  res.json(UpdateWorkspaceResponse.parse(updated));
});

export default router;
