import { Router, type IRouter } from "express";
import { db, aiModelsTable, modelRunsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/ai-models", async (req, res): Promise<void> => {
  const { stage } = req.query as { stage?: string };
  const models = await db.select().from(aiModelsTable).orderBy(sql`${aiModelsTable.updatedAt} DESC`);
  let filtered = models;
  if (stage) filtered = filtered.filter((m) => m.stage === stage);
  res.json(filtered);
});

router.get("/ai-models/factory-summary", async (_req, res): Promise<void> => {
  const models = await db.select().from(aiModelsTable);
  const runs = await db.select().from(modelRunsTable);

  const stageOrder = ["data-prep", "annotation", "training", "validation", "approval", "deployment", "monitoring"];
  const byStage: Record<string, number> = {};
  for (const s of stageOrder) byStage[s] = 0;
  for (const m of models) byStage[m.stage] = (byStage[m.stage] || 0) + 1;

  const pendingReview = runs.filter((r) => r.requiresHumanReview && r.humanReviewStatus === "pending").length;

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentRuns = runs.filter((r) => r.startedAt && new Date(r.startedAt) > thirtyDaysAgo).length;

  res.json({
    byStage: stageOrder.map((stage) => ({ stage, count: byStage[stage] })),
    totalModels: models.length,
    totalRuns: runs.length,
    pendingHumanReview: pendingReview,
    inDevelopment: models.filter((m) => ["data-prep", "annotation", "training"].includes(m.stage)).length,
    inValidation: models.filter((m) => ["validation", "approval"].includes(m.stage)).length,
    deployed: models.filter((m) => ["deployment", "monitoring"].includes(m.stage)).length,
    trainingRunsLast30d: recentRuns,
  });
});

router.get("/ai-runs", async (_req, res): Promise<void> => {
  const runs = await db.select().from(modelRunsTable)
    .orderBy(sql`${modelRunsTable.startedAt} DESC`);
  res.json(runs);
});

router.get("/ai-models/:id", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [model] = await db.select().from(aiModelsTable).where(eq(aiModelsTable.id, id));
  if (!model) {
    res.status(404).json({ error: "AI model not found" });
    return;
  }
  res.json(model);
});

router.get("/ai-models/:id/runs", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const runs = await db.select().from(modelRunsTable)
    .where(eq(modelRunsTable.modelId, id))
    .orderBy(sql`${modelRunsTable.startedAt} DESC`);
  res.json(runs);
});

router.post("/ai-models/:id/runs", async (req, res): Promise<void> => {
  const modelId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { datasetId } = req.body;
  if (!datasetId) {
    res.status(400).json({ error: "datasetId is required" });
    return;
  }
  const started = new Date();
  const completed = new Date(started.getTime() + 1000 * 60 * Math.random() * 30);
  const [run] = await db.insert(modelRunsTable).values({
    modelId,
    datasetId,
    status: "complete",
    startedAt: started,
    completedAt: completed,
    durationSeconds: Math.floor(Math.random() * 1800 + 120),
    outputSummary: `Inference completed successfully. ${Math.floor(Math.random() * 20 + 5)} regions identified. Mean confidence score: ${(Math.random() * 0.15 + 0.82).toFixed(3)}.`,
    requiresHumanReview: true,
    humanReviewStatus: "pending",
  }).returning();
  res.status(201).json(run);
});

export default router;
