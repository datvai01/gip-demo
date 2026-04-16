import { Router, type IRouter } from "express";
import { db, ingestionBatchesTable, ingestionJobsTable } from "@workspace/db";
import { eq, sql, count } from "drizzle-orm";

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
  const [batch] = await db.insert(ingestionBatchesTable).values({
    studyId: body.studyId,
    studyName: body.studyName || "Unknown Study",
    vendorId: body.vendorId || null,
    vendorName: body.vendorName || null,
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
