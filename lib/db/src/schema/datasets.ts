import { pgTable, text, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const datasetsTable = pgTable("datasets", {
  id: serial("id").primaryKey(),
  studyId: text("study_id").notNull(),
  studyName: text("study_name").notNull(),
  subjectId: text("subject_id"),
  modality: text("modality").notNull(),
  timepoint: text("timepoint"),
  endpointType: text("endpoint_type"),
  diseaseArea: text("disease_area"),
  moleculeProgram: text("molecule_program"),
  fairScore: real("fair_score").notNull().default(0),
  findable: boolean("findable").notNull().default(false),
  accessible: boolean("accessible").notNull().default(false),
  interoperable: boolean("interoperable").notNull().default(false),
  reusable: boolean("reusable").notNull().default(false),
  metadataFields: integer("metadata_fields").notNull().default(0),
  missingFields: integer("missing_fields").notNull().default(0),
  linkedClinicalData: boolean("linked_clinical_data").notNull().default(false),
  linkedBiomarker: boolean("linked_biomarker").notNull().default(false),
  linkedOmics: boolean("linked_omics").notNull().default(false),
  storageLayer: text("storage_layer").notNull().default("raw"),
  site: text("site"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDatasetSchema = createInsertSchema(datasetsTable).omit({ id: true, createdAt: true });
export type InsertDataset = z.infer<typeof insertDatasetSchema>;
export type Dataset = typeof datasetsTable.$inferSelect;
