import { Router, type IRouter } from "express";
import { db, ingestionBatchesTable, ingestionJobsTable, studiesTable } from "@workspace/db";
import { eq, sql, count } from "drizzle-orm";
import { getTemporalClient } from "../lib/temporal.js";
import { logger } from "../lib/logger.js";

const router: IRouter = Router();

router.get("/ingestion/batches", async (req, res): Promise<void> => {
  const { status, studyId } = req.query as { status?: string; studyId?: string };
  const batches = await db.select().from(ingestionBatchesTable).orderBy(sql`${ingestionBatchesTable.receivedAt} DESC`);
  let filtered = batches;
  if (status) filtered = filtered.filter((b) => b.status === status);
  if (studyId) filtered = filtered.filter((b) => b.studyId === studyId);
  res.json(filtered);
});

router.get("/ingestion/batches/:id", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [batch] = await db.select().from(ingestionBatchesTable).where(eq(ingestionBatchesTable.id, id));
  if (!batch) {
    res.status(404).json({ error: "Batch not found" });
    return;
  }
  res.json(batch);
});

router.post("/ingestion/batches", async (req, res): Promise<void> => {
  const body = req.body;
  if (!body.studyId || !body.modality) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  // Resolve study name from the studies table when studyId is a numeric DB id
  let studyName: string = body.studyName || "Unknown Study";
  let vendorId: string | null = body.vendorId || null;
  let vendorName: string | null = body.vendorName || null;
  const numericStudyId = parseInt(body.studyId, 10);
  if (!isNaN(numericStudyId)) {
    const [study] = await db.select().from(studiesTable).where(eq(studiesTable.id, numericStudyId));
    if (study) {
      studyName = study.name;
      vendorId = vendorId ?? study.vendorId ?? null;
      vendorName = vendorName ?? study.vendorName ?? null;
    }
  }

  const [batch] = await db.insert(ingestionBatchesTable).values({
    studyId: body.studyId,
    studyName,
    vendorId,
    vendorName,
    modality: body.modality,
    seriesCount: body.seriesCount || 0,
    sizeGb: body.sizeGb || 0,
    status: "received",
    metadataCompletenessScore: 0,
    dicomValidation: "pending",
    deidentificationStatus: "pending",
    protocolDeviation: false,
    exceptions: [],
    site: body.site || null,
  }).returning();

  // Start the Temporal ingestion workflow — best-effort, degrades gracefully if Temporal isn't running
  try {
    const temporal = await getTemporalClient();
    await temporal.workflow.start("ingestBatchWorkflow", {
      taskQueue: "ingestion",
      workflowId: `ingestion-batch-${batch.id}`,
      args: [batch.id],
      searchAttributes: {
        StudyId: [batch.studyId],
        BatchId: [String(batch.id)],
        TriggeredBy: ["system"],
      },
    });
    logger.info({ batchId: batch.id }, "Temporal ingestion workflow started");
  } catch (err) {
    logger.warn({ err, batchId: batch.id }, "Could not start Temporal workflow — is the worker running?");
  }

  res.status(201).json(batch);
});

router.get("/ingestion/pipeline-stats", async (_req, res): Promise<void> => {
  const batches = await db.select().from(ingestionBatchesTable);
  const total = batches.length;
  const received = batches.filter((b) => b.status === "received").length;
  const validated = batches.filter((b) => b.status === "validated" || b.status === "published").length;
  const exceptions = batches.filter((b) => b.status === "exception").length;
  const published = batches.filter((b) => b.status === "published").length;
  const recentWeek = batches.filter((b) => {
    const d = new Date(b.receivedAt);
    return d > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  });

  res.json({
    totalBatches: total,
    received,
    validated,
    exceptions,
    published,
    avgProcessingHours: 6.4,
    throughputThisWeek: recentWeek.length,
  });
});

router.get("/ingestion/jobs", async (_req, res): Promise<void> => {
  const jobs = await db.select().from(ingestionJobsTable).orderBy(sql`${ingestionJobsTable.timestamp} DESC`).limit(50);
  res.json(jobs);
});

export default router;
