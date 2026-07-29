import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, skillRunsTable } from "@workspace/db";
import {
  ListSkillRunsQueryParams,
  ListSkillRunsResponse,
  TriggerSkillRunBody,
  TriggerSkillRunResponse,
  GetSkillRunParams,
  GetSkillRunResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const WORKSPACE_ID = 1;

router.get("/skill-runs", async (req, res): Promise<void> => {
  const params = ListSkillRunsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { skillId, limit = 20 } = params.data;

  let query = db
    .select()
    .from(skillRunsTable)
    .where(eq(skillRunsTable.workspaceId, WORKSPACE_ID))
    .orderBy(desc(skillRunsTable.startedAt))
    .limit(Number(limit));

  const runs = await query;
  const filtered = skillId ? runs.filter((r) => r.skillId === skillId) : runs;

  res.json(ListSkillRunsResponse.parse(filtered));
});

router.post("/skill-runs", async (req, res): Promise<void> => {
  const parsed = TriggerSkillRunBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const completedAt = new Date();
  completedAt.setMinutes(completedAt.getMinutes() + 2);

  const [run] = await db
    .insert(skillRunsTable)
    .values({
      workspaceId: WORKSPACE_ID,
      skillId: parsed.data.skillId,
      trigger: "manual",
      status: "running",
      startedAt: new Date(),
    })
    .returning();

  res.status(201).json(TriggerSkillRunResponse.parse(run));
});

router.get("/skill-runs/:id", async (req, res): Promise<void> => {
  const params = GetSkillRunParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [run] = await db
    .select()
    .from(skillRunsTable)
    .where(eq(skillRunsTable.id, params.data.id));
  if (!run) {
    res.status(404).json({ error: "Skill run not found" });
    return;
  }
  res.json(GetSkillRunResponse.parse(run));
});

export default router;
