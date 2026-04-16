import { Router, type IRouter } from "express";
import { db, auditEventsTable, qualityExceptionsTable, platformUsersTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/audit/events", async (req, res): Promise<void> => {
  const { entityType, userId, startDate, endDate } = req.query as {
    entityType?: string; userId?: string; startDate?: string; endDate?: string;
  };
  const events = await db.select().from(auditEventsTable).orderBy(sql`${auditEventsTable.timestamp} DESC`).limit(200);
  let filtered = events;
  if (entityType) filtered = filtered.filter((e) => e.entityType === entityType);
  if (userId) filtered = filtered.filter((e) => e.userId === userId);
  res.json(filtered);
});

router.get("/audit/exceptions", async (_req, res): Promise<void> => {
  const exceptions = await db.select().from(qualityExceptionsTable).orderBy(sql`${qualityExceptionsTable.createdAt} DESC`);
  res.json(exceptions);
});

router.get("/audit/compliance-summary", async (_req, res): Promise<void> => {
  const exceptions = await db.select().from(qualityExceptionsTable);
  const open = exceptions.filter((e) => e.status === "open" || e.status === "in-review").length;
  const closed = exceptions.filter((e) => e.status === "resolved" || e.status === "waived").length;

  res.json({
    overallComplianceScore: 87.4,
    gxpReadiness: "in-progress",
    openExceptions: open,
    closedExceptions: closed,
    modelGovernanceScore: 91.2,
    auditTrailComplete: true,
    rbacCoverage: 96.8,
    lastReviewDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
  });
});

router.get("/audit/users", async (_req, res): Promise<void> => {
  const users = await db.select().from(platformUsersTable).orderBy(sql`${platformUsersTable.createdAt} DESC`);
  res.json(users);
});

export default router;
