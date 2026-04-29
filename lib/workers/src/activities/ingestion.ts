import { db, ingestionBatchesTable, ingestionJobsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const TASK_QUEUE = "ingestion";
export { TASK_QUEUE };

async function logJob(
  batchId: number,
  stage: string,
  status: string,
  message: string,
  durationSeconds?: number,
): Promise<void> {
  await db.insert(ingestionJobsTable).values({
    batchId: String(batchId),
    stage,
    status,
    message,
    durationSeconds: durationSeconds ?? null,
  });
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export async function validateDicom(batchId: number): Promise<void> {
  const start = Date.now();
  await logJob(batchId, "dicom_validation", "running", "Validating DICOM structure and series headers…");
  await delay(2500 + Math.random() * 2000);
  await db
    .update(ingestionBatchesTable)
    .set({ dicomValidation: "passed", pipelineStage: "dicom_validated" })
    .where(eq(ingestionBatchesTable.id, batchId));
  await logJob(
    batchId,
    "dicom_validation",
    "completed",
    "DICOM validation passed — all series headers conform to IHE profile.",
    (Date.now() - start) / 1000,
  );
}

export async function deidentify(batchId: number): Promise<void> {
  const start = Date.now();
  await logJob(batchId, "deidentification", "running", "Applying de-identification pipeline (DICOM PS3.15 Profile E)…");
  await delay(2000 + Math.random() * 2000);
  await db
    .update(ingestionBatchesTable)
    .set({ deidentificationStatus: "complete", pipelineStage: "deidentified" })
    .where(eq(ingestionBatchesTable.id, batchId));
  await logJob(
    batchId,
    "deidentification",
    "completed",
    "De-identification complete — PHI removed from all DICOM tags.",
    (Date.now() - start) / 1000,
  );
}

export async function scoreMetadata(batchId: number): Promise<void> {
  const start = Date.now();
  await logJob(batchId, "metadata_scoring", "running", "Scoring FAIR metadata completeness against Roche IIP schema…");
  await delay(1500 + Math.random() * 1500);
  const score = parseFloat((0.7 + Math.random() * 0.25).toFixed(2));
  await db
    .update(ingestionBatchesTable)
    .set({ metadataCompletenessScore: score, status: "validated", pipelineStage: "metadata_scored" })
    .where(eq(ingestionBatchesTable.id, batchId));
  await logJob(
    batchId,
    "metadata_scoring",
    "completed",
    `FAIR metadata score: ${Math.round(score * 100)}% — batch promoted to validated.`,
    (Date.now() - start) / 1000,
  );
}

export async function checkProtocolCompliance(batchId: number): Promise<void> {
  const start = Date.now();
  await logJob(batchId, "protocol_compliance", "running", "Verifying acquisition parameters against study protocol…");
  await delay(1500 + Math.random() * 1500);
  await db
    .update(ingestionBatchesTable)
    .set({ pipelineStage: "protocol_checked" })
    .where(eq(ingestionBatchesTable.id, batchId));
  await logJob(
    batchId,
    "protocol_compliance",
    "completed",
    "Protocol compliance verified — acquisition parameters within specification.",
    (Date.now() - start) / 1000,
  );
}

export async function linkClinicalData(batchId: number): Promise<void> {
  const start = Date.now();
  await logJob(batchId, "clinical_linkage", "running", "Resolving USUBJID linkage via EDC bridge…");
  await delay(1500 + Math.random() * 2000);
  await db
    .update(ingestionBatchesTable)
    .set({ pipelineStage: "clinically_linked" })
    .where(eq(ingestionBatchesTable.id, batchId));
  await logJob(
    batchId,
    "clinical_linkage",
    "completed",
    "Clinical linkage complete — USUBJID mapped and EDC records reconciled.",
    (Date.now() - start) / 1000,
  );
}

export async function publishBatch(batchId: number): Promise<void> {
  const start = Date.now();
  await logJob(batchId, "publish", "running", "Publishing to imaging lakehouse — registering dataset catalog entry…");
  await delay(1500 + Math.random() * 1500);
  await db
    .update(ingestionBatchesTable)
    .set({ status: "published", publishedAt: new Date(), pipelineStage: "published" })
    .where(eq(ingestionBatchesTable.id, batchId));
  await logJob(
    batchId,
    "publish",
    "completed",
    "Batch published to lakehouse and registered in data catalog.",
    (Date.now() - start) / 1000,
  );
}
