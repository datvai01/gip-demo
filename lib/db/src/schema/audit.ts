import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const auditEventsTable = pgTable("audit_events", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  entityName: text("entity_name"),
  action: text("action").notNull(),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  userRole: text("user_role").notNull(),
  details: text("details"),
  ipAddress: text("ip_address"),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const qualityExceptionsTable = pgTable("quality_exceptions", {
  id: serial("id").primaryKey(),
  batchId: text("batch_id"),
  studyId: text("study_id").notNull(),
  studyName: text("study_name").notNull(),
  severity: text("severity").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("open"),
  assignedTo: text("assigned_to"),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const platformUsersTable = pgTable("platform_users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull(),
  department: text("department"),
  studyAccess: text("study_access").array().notNull().default([]),
  lastActive: timestamp("last_active", { withTimezone: true }),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const assistantMessagesTable = pgTable("assistant_messages", {
  id: serial("id").primaryKey(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  sources: text("sources").array().notNull().default([]),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAuditEventSchema = createInsertSchema(auditEventsTable).omit({ id: true, createdAt: true });
export const insertQualityExceptionSchema = createInsertSchema(qualityExceptionsTable).omit({ id: true, createdAt: true });
export const insertPlatformUserSchema = createInsertSchema(platformUsersTable).omit({ id: true, createdAt: true });
export const insertAssistantMessageSchema = createInsertSchema(assistantMessagesTable).omit({ id: true, createdAt: true });

export type AuditEvent = typeof auditEventsTable.$inferSelect;
export type QualityException = typeof qualityExceptionsTable.$inferSelect;
export type PlatformUser = typeof platformUsersTable.$inferSelect;
export type AssistantMessage = typeof assistantMessagesTable.$inferSelect;
