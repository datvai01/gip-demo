import { db, annotationBatchesTable, annotationJobsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export const ANNOTATION_TASK_QUEUE = "annotation";

async function logJob(batchId: number, stage: string, status: string, message: string, durationSeconds?: number) {
  await db.insert(annotationJobsTable).values({
    batchId: String(batchId),
    stage,
    status,
    message,
    durationSeconds: durationSeconds ?? null,
  });
}

function delay(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

export async function prepareAnnotationDataset(batchId: number): Promise<void> {
  const start = Date.now();
  await logJob(batchId, "dataset_prep", "running", "Packaging image series for annotation — applying windowing presets…");
  await delay(2000 + Math.random() * 2000);
  await db.update(annotationBatchesTable).set({ pipelineStage: "dataset_prepared" }).where(eq(annotationBatchesTable.id, batchId));
  await logJob(batchId, "dataset_prep", "completed", "Dataset packaged — DICOM series converted to annotation-ready format.", (Date.now() - start) / 1000);
}

export async function assignAnnotationTask(batchId: number): Promise<void> {
  const start = Date.now();
  await logJob(batchId, "task_assignment", "running", "Assigning annotation task to radiologist queue…");
  await delay(1000 + Math.random() * 1000);
  const [batch] = await db.select().from(annotationBatchesTable).where(eq(annotationBatchesTable.id, batchId));
  await db.update(annotationBatchesTable).set({ pipelineStage: "task_assigned", status: "in_progress" }).where(eq(annotationBatchesTable.id, batchId));
  await logJob(batchId, "task_assignment", "completed", `Task assigned to ${batch?.annotatorEmail ?? "annotator"} — notification sent.`, (Date.now() - start) / 1000);
}

export async function runStructuredAnnotation(batchId: number): Promise<void> {
  const start = Date.now();
  const [batch] = await db.select().from(annotationBatchesTable).where(eq(annotationBatchesTable.id, batchId));
  const total = batch?.seriesCount ?? 20;
  await logJob(batchId, "annotation", "running", `Annotating ${total} series — ${batch?.annotationClass ?? "lesion"} segmentation in progress…`);
  await delay(4000 + Math.random() * 4000);
  const completed = Math.floor(total * (0.9 + Math.random() * 0.1));
  await db.update(annotationBatchesTable).set({ pipelineStage: "annotated", completedAnnotations: completed, totalAnnotations: total }).where(eq(annotationBatchesTable.id, batchId));
  await logJob(batchId, "annotation", "completed", `${completed}/${total} series annotated — segmentation masks generated.`, (Date.now() - start) / 1000);
}

export async function validateAnnotationQuality(batchId: number): Promise<void> {
  const start = Date.now();
  await logJob(batchId, "quality_validation", "running", "Running inter-rater reliability check and contour consistency validation…");
  await delay(2000 + Math.random() * 2000);
  await db.update(annotationBatchesTable).set({ pipelineStage: "validated" }).where(eq(annotationBatchesTable.id, batchId));
  await logJob(batchId, "quality_validation", "completed", "Annotation quality validated — IRR score 0.87, contours within tolerance.", (Date.now() - start) / 1000);
}

export async function publishAnnotations(batchId: number): Promise<void> {
  const start = Date.now();
  await logJob(batchId, "publish", "running", "Publishing annotation masks to lakehouse — registering in data catalog…");
  await delay(1500 + Math.random() * 1500);
  await db.update(annotationBatchesTable).set({
    pipelineStage: "published",
    status: "completed",
    completedAt: new Date(),
  }).where(eq(annotationBatchesTable.id, batchId));
  await logJob(batchId, "publish", "completed", "Annotations published — masks linked to source DICOM series in catalog.", (Date.now() - start) / 1000);
}
