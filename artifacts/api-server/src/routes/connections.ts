import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, connectionsTable } from "@workspace/db";
import {
  ListConnectionsResponse,
  CreateConnectionBody,
  CreateConnectionResponse,
  DeleteConnectionParams,
} from "@workspace/api-zod";

const router: IRouter = Router();
const WORKSPACE_ID = 1;

router.get("/connections", async (_req, res): Promise<void> => {
  const conns = await db
    .select()
    .from(connectionsTable)
    .where(eq(connectionsTable.workspaceId, WORKSPACE_ID));
  res.json(ListConnectionsResponse.parse(conns));
});

router.post("/connections", async (req, res): Promise<void> => {
  const parsed = CreateConnectionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [conn] = await db
    .insert(connectionsTable)
    .values({ ...parsed.data, workspaceId: WORKSPACE_ID, status: "active" })
    .returning();
  res.status(201).json(CreateConnectionResponse.parse(conn));
});

router.delete("/connections/:id", async (req, res): Promise<void> => {
  const params = DeleteConnectionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db
    .delete(connectionsTable)
    .where(eq(connectionsTable.id, params.data.id))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Connection not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
