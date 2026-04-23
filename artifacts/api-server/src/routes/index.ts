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
import streamingRouter from "./streaming";
import catalogRouter from "./catalog";
import observabilityRouter from "./observability";
import controlTowerRouter from "./control-tower";
import agenticRouter from "./agentic";
import qualityChecksRouter from "./quality-checks";
import medgemmaRouter from "./medgemma";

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
router.use(streamingRouter);
router.use(catalogRouter);
router.use(observabilityRouter);
router.use(controlTowerRouter);
router.use(agenticRouter);
router.use(qualityChecksRouter);
router.use(medgemmaRouter);

export default router;
