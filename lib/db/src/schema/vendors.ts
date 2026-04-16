import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const vendorsTable = pgTable("vendors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  region: text("region").notNull(),
  slaScore: real("sla_score").notNull().default(0),
  complianceScore: real("compliance_score").notNull().default(0),
  dicomConformanceVersion: text("dicom_conformance_version"),
  activeStudies: integer("active_studies").notNull().default(0),
  status: text("status").notNull().default("active"),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  lastAuditDate: text("last_audit_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertVendorSchema = createInsertSchema(vendorsTable).omit({ id: true, createdAt: true });
export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Vendor = typeof vendorsTable.$inferSelect;
