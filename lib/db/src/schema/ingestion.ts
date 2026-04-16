import { pgTable, text, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ingestionBatchesTable = pgTable("ingestion_batches", {
  id: serial("id").primaryKey(),
  studyId: text("study_id").notNull(),
  studyName: text("study_name").notNull(),
  vendorId: text("vendor_id"),
  vendorName: text("vendor_name"),
  modality: text("modality").notNull(),
  seriesCount: integer("series_count").notNull().default(0),
  sizeGb: real("size_gb").notNull().default(0),
  status: text("status").notNull().default("received"),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  metadataCompletenessScore: real("metadata_completeness_score").notNull().default(0),
  dicomValidation: text("dicom_validation").notNull().default("pending"),
  deidentificationStatus: text("deidentification_status").notNull().default("pending"),
  protocolDeviation: boolean("protocol_deviation").notNull().default(false),
  exceptions: text("exceptions").array().notNull().default([]),
  pipelineStage: text("pipeline_stage"),
  site: text("site"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ingestionJobsTable = pgTable("ingestion_jobs", {
  id: serial("id").primaryKey(),
  batchId: text("batch_id").notNull(),
  stage: text("stage").notNull(),
  status: text("status").notNull().default("queued"),
  message: text("message").notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
  durationSeconds: real("duration_seconds"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertIngestionBatchSchema = createInsertSchema(ingestionBatchesTable).omit({ id: true, createdAt: true });
export const insertIngestionJobSchema = createInsertSchema(ingestionJobsTable).omit({ id: true, createdAt: true });
export type InsertIngestionBatch = z.infer<typeof insertIngestionBatchSchema>;
export type IngestionBatch = typeof ingestionBatchesTable.$inferSelect;
export type IngestionJob = typeof ingestionJobsTable.$inferSelect;
