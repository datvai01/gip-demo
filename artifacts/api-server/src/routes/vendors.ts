import { Router, type IRouter } from "express";
import { db, vendorsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/vendors", async (_req, res): Promise<void> => {
  const vendors = await db.select().from(vendorsTable).orderBy(sql`${vendorsTable.createdAt} DESC`);
  res.json(vendors);
});

router.get("/vendors/:id", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [vendor] = await db.select().from(vendorsTable).where(eq(vendorsTable.id, id));
  if (!vendor) {
    res.status(404).json({ error: "Vendor not found" });
    return;
  }
  res.json(vendor);
});

router.post("/vendors", async (req, res): Promise<void> => {
  const body = req.body;
  if (!body.name || !body.type || !body.region) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const [vendor] = await db.insert(vendorsTable).values({
    name: body.name,
    type: body.type,
    region: body.region,
    contactName: body.contactName || null,
    contactEmail: body.contactEmail || null,
    dicomConformanceVersion: body.dicomConformanceVersion || null,
    slaScore: 85,
    complianceScore: 80,
    activeStudies: 0,
    status: "onboarding",
  }).returning();
  res.status(201).json(vendor);
});

export default router;
