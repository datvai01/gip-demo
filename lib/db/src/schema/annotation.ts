import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const annotationBatchesTable = pgTable("annotation_batches", {
  id: serial("id").primaryKey(),
  studyId: text("study_id").notNull(),
  studyName: text("study_name").notNull(),
  ingestionBatchId: text("ingestion_batch_id").notNull(),
  modality: text("modality").notNull(),
  seriesCount: integer("series_count").notNull().default(0),
  status: text("status").notNull().default("queued"),
  pipelineStage: text("pipeline_stage"),
  annotatorEmail: text("annotator_email").notNull(),
  annotationClass: text("annotation_class").notNull().default("lesion"),
  completedAnnotations: integer("completed_annotations").notNull().default(0),
  totalAnnotations: integer("total_annotations").notNull().default(0),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const annotationJobsTable = pgTable("annotation_jobs", {
  id: serial("id").primaryKey(),
  batchId: text("batch_id").notNull(),
  stage: text("stage").notNull(),
  status: text("status").notNull().default("queued"),
  message: text("message").notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
  durationSeconds: real("duration_seconds"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAnnotationBatchSchema = createInsertSchema(annotationBatchesTable).omit({ id: true, createdAt: true });
export const insertAnnotationJobSchema = createInsertSchema(annotationJobsTable).omit({ id: true, createdAt: true });
export type InsertAnnotationBatch = z.infer<typeof insertAnnotationBatchSchema>;
export type AnnotationBatch = typeof annotationBatchesTable.$inferSelect;
export type AnnotationJob = typeof annotationJobsTable.$inferSelect;
