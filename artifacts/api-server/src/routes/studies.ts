import { Router, type IRouter } from "express";
import { db, studiesTable } from "@workspace/db";
import { eq, sql, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/studies", async (req, res): Promise<void> => {
  const { status, therapeuticArea } = req.query as { status?: string; therapeuticArea?: string };
  let query = db.select().from(studiesTable).orderBy(sql`${studiesTable.createdAt} DESC`);
  const studies = await query;
  let filtered = studies;
  if (status) filtered = filtered.filter((s) => s.status === status);
  if (therapeuticArea) filtered = filtered.filter((s) => s.therapeuticArea === therapeuticArea);
  res.json(filtered);
});

router.get("/studies/summary", async (_req, res): Promise<void> => {
  const studies = await db.select().from(studiesTable);

  const byStatus: Record<string, number> = {};
  const byArea: Record<string, number> = {};
  const byPhase: Record<string, number> = {};

  for (const s of studies) {
    byStatus[s.status] = (byStatus[s.status] || 0) + 1;
    byArea[s.therapeuticArea] = (byArea[s.therapeuticArea] || 0) + 1;
    byPhase[s.phase] = (byPhase[s.phase] || 0) + 1;
  }

  res.json({
    byStatus: Object.entries(byStatus).map(([status, c]) => ({ status, count: c })),
    byTherapeuticArea: Object.entries(byArea).map(([area, c]) => ({ area, count: c })),
    byPhase: Object.entries(byPhase).map(([phase, c]) => ({ phase, count: c })),
  });
});

router.get("/studies/:id", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [study] = await db.select().from(studiesTable).where(eq(studiesTable.id, id));
  if (!study) {
    res.status(404).json({ error: "Study not found" });
    return;
  }
  res.json(study);
});

router.post("/studies", async (req, res): Promise<void> => {
  const body = req.body;
  if (!body.name || !body.protocolNumber || !body.therapeuticArea || !body.phase) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const [study] = await db.insert(studiesTable).values({
    name: body.name,
    protocolNumber: body.protocolNumber,
    therapeuticArea: body.therapeuticArea,
    phase: body.phase,
    modalities: body.modalities || [],
    vendorId: body.vendorId || null,
    vendorName: body.vendorName || null,
    siteCount: body.siteCount || 0,
    acquisitionProtocol: body.acquisitionProtocol || null,
    metadataStandard: body.metadataStandard || null,
    expectedTransferCadence: body.expectedTransferCadence || null,
    startDate: body.startDate || null,
    estimatedEndDate: body.estimatedEndDate || null,
    status: "onboarding",
    readinessScore: 0,
    dicomConformance: false,
    clinicalIdLinkage: false,
    metadataComplete: false,
    fairMapping: false,
    deidentificationConfirmed: false,
  }).returning();
  res.status(201).json(study);
});

export default router;
