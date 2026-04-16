import { pgTable, text, serial, timestamp, real, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const aiModelsTable = pgTable("ai_models", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  version: text("version").notNull(),
  useCase: text("use_case").notNull(),
  description: text("description").notNull(),
  stage: text("stage").notNull().default("data-prep"),
  regulatoryStatus: text("regulatory_status").notNull().default("not-submitted"),
  validationStatus: text("validation_status").notNull().default("not-started"),
  trainingDatasetSummary: text("training_dataset_summary"),
  architectureType: text("architecture_type"),
  modality: text("modality").notNull(),
  deploymentTarget: text("deployment_target"),
  modelPurpose: text("model_purpose").notNull(),
  performanceMetrics: jsonb("performance_metrics").notNull().default({ diceScore: 0, sensitivity: 0, specificity: 0, auc: 0 }),
  monaiPipeline: text("monai_pipeline"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const modelRunsTable = pgTable("model_runs", {
  id: serial("id").primaryKey(),
  modelId: text("model_id").notNull(),
  datasetId: text("dataset_id").notNull(),
  status: text("status").notNull().default("queued"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  durationSeconds: real("duration_seconds"),
  outputSummary: text("output_summary"),
  requiresHumanReview: boolean("requires_human_review").notNull().default(true),
  humanReviewStatus: text("human_review_status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAiModelSchema = createInsertSchema(aiModelsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertModelRunSchema = createInsertSchema(modelRunsTable).omit({ id: true, createdAt: true });
export type InsertAiModel = z.infer<typeof insertAiModelSchema>;
export type AiModel = typeof aiModelsTable.$inferSelect;
export type ModelRun = typeof modelRunsTable.$inferSelect;
