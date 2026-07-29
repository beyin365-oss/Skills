import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, skillsTable, skillInstallationsTable } from "@workspace/db";
import {
  ListSkillsResponse,
  ListSkillInstallationsResponse,
  InstallSkillBody,
  InstallSkillResponse,
  UpdateSkillInstallationParams,
  UpdateSkillInstallationBody,
  UpdateSkillInstallationResponse,
  UninstallSkillParams,
} from "@workspace/api-zod";

const router: IRouter = Router();
const WORKSPACE_ID = 1;

router.get("/skills", async (_req, res): Promise<void> => {
  const skills = await db.select().from(skillsTable).orderBy(skillsTable.name);
  res.json(ListSkillsResponse.parse(skills));
});

router.get("/skill-installations", async (_req, res): Promise<void> => {
  const installations = await db
    .select()
    .from(skillInstallationsTable)
    .where(eq(skillInstallationsTable.workspaceId, WORKSPACE_ID));

  const enriched = await Promise.all(
    installations.map(async (inst) => {
      const [skill] = await db
        .select()
        .from(skillsTable)
        .where(eq(skillsTable.id, inst.skillId));
      return { ...inst, skill };
    })
  );

  res.json(ListSkillInstallationsResponse.parse(enriched));
});

router.post("/skill-installations", async (req, res): Promise<void> => {
  const parsed = InstallSkillBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [skill] = await db
    .select()
    .from(skillsTable)
    .where(eq(skillsTable.id, parsed.data.skillId));

  if (!skill) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }

  const nextRun = new Date();
  nextRun.setDate(nextRun.getDate() + 7);

  const [inst] = await db
    .insert(skillInstallationsTable)
    .values({
      workspaceId: WORKSPACE_ID,
      skillId: parsed.data.skillId,
      status: "active",
      schedule: parsed.data.schedule ?? "0 8 * * 1",
      deliveryDestination: parsed.data.deliveryDestination ?? "email",
      nextRunAt: nextRun,
    })
    .returning();

  await db
    .update(skillsTable)
    .set({ installCount: skill.installCount + 1 })
    .where(eq(skillsTable.id, skill.id));

  res.status(201).json(InstallSkillResponse.parse({ ...inst, skill }));
});

router.patch("/skill-installations/:id", async (req, res): Promise<void> => {
  const params = UpdateSkillInstallationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSkillInstallationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [inst] = await db
    .update(skillInstallationsTable)
    .set(parsed.data)
    .where(
      and(
        eq(skillInstallationsTable.id, params.data.id),
        eq(skillInstallationsTable.workspaceId, WORKSPACE_ID)
      )
    )
    .returning();

  if (!inst) {
    res.status(404).json({ error: "Installation not found" });
    return;
  }

  const [skill] = await db.select().from(skillsTable).where(eq(skillsTable.id, inst.skillId));
  res.json(UpdateSkillInstallationResponse.parse({ ...inst, skill }));
});

router.delete("/skill-installations/:id", async (req, res): Promise<void> => {
  const params = UninstallSkillParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db
    .delete(skillInstallationsTable)
    .where(
      and(
        eq(skillInstallationsTable.id, params.data.id),
        eq(skillInstallationsTable.workspaceId, WORKSPACE_ID)
      )
    )
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Installation not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
