import { Router, type IRouter } from "express";
import { db, annotationBatchesTable, annotationJobsTable, ingestionBatchesTable, studiesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { getTemporalClient } from "../lib/temporal.js";
import { logger } from "../lib/logger.js";

const router: IRouter = Router();

router.get("/annotation/batches", async (_req, res): Promise<void> => {
  const batches = await db.select().from(annotationBatchesTable).orderBy(sql`${annotationBatchesTable.startedAt} DESC`);
  res.json(batches);
});

// Published ingestion batches available for annotation
router.get("/annotation/available-batches", async (_req, res): Promise<void> => {
  const batches = await db
    .select()
    .from(ingestionBatchesTable)
    .where(eq(ingestionBatchesTable.status, "published"))
    .orderBy(sql`${ingestionBatchesTable.publishedAt} DESC`);
  res.json(batches);
});

router.get("/annotation/jobs", async (_req, res): Promise<void> => {
  const jobs = await db.select().from(annotationJobsTable).orderBy(sql`${annotationJobsTable.timestamp} DESC`).limit(100);
  res.json(jobs);
});

router.post("/annotation/batches", async (req, res): Promise<void> => {
  const body = req.body;
  if (!body.ingestionBatchId || !body.annotatorEmail) {
    res.status(400).json({ error: "Missing required fields: ingestionBatchId, annotatorEmail" });
    return;
  }

  // Look up the ingestion batch to get study details
  const ingestionBatchId = parseInt(body.ingestionBatchId, 10);
  const [ingestionBatch] = await db.select().from(ingestionBatchesTable).where(eq(ingestionBatchesTable.id, ingestionBatchId));
  if (!ingestionBatch) {
    res.status(404).json({ error: "Ingestion batch not found" });
    return;
  }

  // Look up study for numeric studyId
  let studyName = ingestionBatch.studyName;
  const numericStudyId = parseInt(ingestionBatch.studyId, 10);
  if (!isNaN(numericStudyId)) {
    const [study] = await db.select().from(studiesTable).where(eq(studiesTable.id, numericStudyId));
    if (study) studyName = study.name;
  }

  const [batch] = await db.insert(annotationBatchesTable).values({
    studyId: ingestionBatch.studyId,
    studyName,
    ingestionBatchId: String(ingestionBatchId),
    modality: ingestionBatch.modality,
    seriesCount: ingestionBatch.seriesCount,
    annotatorEmail: body.annotatorEmail,
    annotationClass: body.annotationClass || "lesion",
    status: "queued",
    totalAnnotations: ingestionBatch.seriesCount,
  }).returning();

  try {
    const temporal = await getTemporalClient();
    await temporal.workflow.start("annotationWorkflow", {
      taskQueue: "annotation",
      workflowId: `annotation-batch-${batch.id}`,
      args: [batch.id],
      searchAttributes: {
        StudyId: [ingestionBatch.studyId],
        BatchId: [String(batch.id)],
        TriggeredBy: [body.annotatorEmail],
      },
    });
    logger.info({ batchId: batch.id }, "Temporal annotation workflow started");
  } catch (err) {
    logger.warn({ err, batchId: batch.id }, "Could not start annotation workflow — is the worker running?");
  }

  res.status(201).json(batch);
});

export default router;
