import { pgTable, text, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studiesTable = pgTable("studies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  protocolNumber: text("protocol_number").notNull(),
  therapeuticArea: text("therapeutic_area").notNull(),
  phase: text("phase").notNull(),
  modalities: text("modalities").array().notNull().default([]),
  status: text("status").notNull().default("draft"),
  siteCount: integer("site_count").notNull().default(0),
  vendorId: text("vendor_id"),
  vendorName: text("vendor_name"),
  acquisitionProtocol: text("acquisition_protocol"),
  metadataStandard: text("metadata_standard"),
  expectedTransferCadence: text("expected_transfer_cadence"),
  readinessScore: real("readiness_score").notNull().default(0),
  dicomConformance: boolean("dicom_conformance").notNull().default(false),
  clinicalIdLinkage: boolean("clinical_id_linkage").notNull().default(false),
  metadataComplete: boolean("metadata_complete").notNull().default(false),
  fairMapping: boolean("fair_mapping").notNull().default(false),
  deidentificationConfirmed: boolean("deidentification_confirmed").notNull().default(false),
  startDate: text("start_date"),
  estimatedEndDate: text("estimated_end_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStudySchema = createInsertSchema(studiesTable).omit({ id: true, createdAt: true });
export type InsertStudy = z.infer<typeof insertStudySchema>;
export type Study = typeof studiesTable.$inferSelect;
