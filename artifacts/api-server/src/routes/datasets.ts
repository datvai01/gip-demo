import { Router, type IRouter } from "express";
import { db, datasetsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/datasets", async (req, res): Promise<void> => {
  const { studyId, modality, diseaseArea, fairStatus } = req.query as {
    studyId?: string; modality?: string; diseaseArea?: string; fairStatus?: string;
  };
  const datasets = await db.select().from(datasetsTable).orderBy(sql`${datasetsTable.createdAt} DESC`);
  let filtered = datasets;
  if (studyId) filtered = filtered.filter((d) => d.studyId === studyId);
  if (modality) filtered = filtered.filter((d) => d.modality === modality);
  if (diseaseArea) filtered = filtered.filter((d) => d.diseaseArea === diseaseArea);
  if (fairStatus === "complete") filtered = filtered.filter((d) => d.fairScore >= 90);
  if (fairStatus === "partial") filtered = filtered.filter((d) => d.fairScore >= 60 && d.fairScore < 90);
  if (fairStatus === "incomplete") filtered = filtered.filter((d) => d.fairScore < 60);
  res.json(filtered);
});

router.get("/datasets/fair-quality", async (_req, res): Promise<void> => {
  const datasets = await db.select().from(datasetsTable);
  const total = datasets.length || 1;
  const avgFair = datasets.reduce((acc, d) => acc + d.fairScore, 0) / total;
  const findable = datasets.filter((d) => d.findable).length;
  const accessible = datasets.filter((d) => d.accessible).length;
  const interoperable = datasets.filter((d) => d.interoperable).length;
  const reusable = datasets.filter((d) => d.reusable).length;

  res.json({
    overallScore: Math.round(avgFair * 10) / 10,
    findableScore: Math.round((findable / total) * 100),
    accessibleScore: Math.round((accessible / total) * 100),
    interoperableScore: Math.round((interoperable / total) * 100),
    reusableScore: Math.round((reusable / total) * 100),
    totalDatasets: datasets.length,
    exceptionsCount: datasets.filter((d) => d.missingFields > 0).length,
    topExceptions: [
      { field: "Patient Clinical Identifier (USUBJID)", count: 23, severity: "critical" },
      { field: "Acquisition Protocol Version", count: 18, severity: "high" },
      { field: "Study Timepoint Label", count: 15, severity: "high" },
      { field: "Imaging Endpoint Type", count: 12, severity: "medium" },
      { field: "De-identification Method", count: 9, severity: "medium" },
      { field: "DICOM Study Instance UID linkage", count: 7, severity: "low" },
    ],
  });
});

router.get("/datasets/:id", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [dataset] = await db.select().from(datasetsTable).where(eq(datasetsTable.id, id));
  if (!dataset) {
    res.status(404).json({ error: "Dataset not found" });
    return;
  }
  res.json(dataset);
});

export default router;
