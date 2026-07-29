import { Router, type IRouter } from "express";
import healthRouter from "./health";
import workspaceRouter from "./workspace";
import connectionsRouter from "./connections";
import actionItemsRouter from "./action_items";
import skillsRouter from "./skills";
import skillRunsRouter from "./skill_runs";
import approvalsRouter from "./approvals";
import reportsRouter from "./reports";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(workspaceRouter);
router.use(connectionsRouter);
router.use(actionItemsRouter);
router.use(skillsRouter);
router.use(skillRunsRouter);
router.use(approvalsRouter);
router.use(reportsRouter);
router.use(dashboardRouter);

export default router;
