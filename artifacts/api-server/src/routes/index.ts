import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import studiesRouter from "./studies";
import vendorsRouter from "./vendors";
import ingestionRouter from "./ingestion";
import datasetsRouter from "./datasets";
import aiModelsRouter from "./ai-models";
import assistantRouter from "./assistant";
import auditRouter from "./audit";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(studiesRouter);
router.use(vendorsRouter);
router.use(ingestionRouter);
router.use(datasetsRouter);
router.use(aiModelsRouter);
router.use(assistantRouter);
router.use(auditRouter);

export default router;
