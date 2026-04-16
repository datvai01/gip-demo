import { Router, type IRouter } from "express";
import { db, studiesTable, ingestionBatchesTable, aiModelsTable, qualityExceptionsTable } from "@workspace/db";
import { count, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/kpis", async (req, res): Promise<void> => {
  const [studyCount] = await db.select({ count: count() }).from(studiesTable);
  const [batchThisWeek] = await db.select({ count: count() }).from(ingestionBatchesTable).where(
    sql`${ingestionBatchesTable.receivedAt} >= NOW() - INTERVAL '7 days'`
  );
  const [totalBatches] = await db.select({ count: count() }).from(ingestionBatchesTable);
  const [prospectiveBatches] = await db.select({ count: count() }).from(ingestionBatchesTable).where(
    sql`${ingestionBatchesTable.status} = 'published'`
  );
  const [aiInValidation] = await db.select({ count: count() }).from(aiModelsTable).where(
    sql`${aiModelsTable.stage} = 'validation'`
  );
  const [exceptions] = await db.select({ count: count() }).from(qualityExceptionsTable).where(
    sql`${qualityExceptionsTable.status} = 'open'`
  );

  const total = totalBatches.count || 1;
  const prospectivePct = Math.round((prospectiveBatches.count / total) * 100);

  res.json({
    studiesOnboarded: studyCount.count,
    datasetsIngestedThisWeek: batchThisWeek.count,
    prospectiveIngestionPct: prospectivePct,
    metadataCompletenessPct: 84.2,
    aiModelsInValidation: aiInValidation.count,
    dataQualityExceptions: exceptions.count,
    avgTurnaroundHours: 6.4,
    studiesOnboardedChange: 12,
    datasetsChange: 23,
    prospectiveChange: 8.5,
    metadataChange: 3.1,
  });
});

router.get("/dashboard/trends", async (_req, res): Promise<void> => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const last8 = Array.from({ length: 8 }, (_, i) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() - (7 - i));
    return months[d.getMonth()];
  });

  res.json({
    ingestionLatency: last8.map((label, i) => ({ label, value: Math.max(2, 18 - i * 2 + Math.random() * 2) })),
    dataQualityScore: last8.map((label, i) => ({ label, value: Math.min(98, 68 + i * 4 + Math.random() * 3) })),
    vendorCompliance: last8.map((label, i) => ({ label, value: Math.min(99, 75 + i * 3 + Math.random() * 2) })),
    studyActivations: last8.map((label, i) => ({ label, value: Math.floor(2 + i * 1.5 + Math.random() * 2) })),
  });
});

router.get("/dashboard/alerts", async (_req, res): Promise<void> => {
  res.json([
    {
      id: "alert-1",
      severity: "critical",
      title: "Metadata Completeness Below Threshold",
      description: "Study RO-204 MRI batch from IQVIA has 14 missing CDISC-required fields. Batch is blocked pending remediation.",
      category: "Data Quality",
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    },
    {
      id: "alert-2",
      severity: "high",
      title: "Vendor SLA Breach Risk",
      description: "Covance imaging transfer for ONCOLOGY-301 is 18 hours behind schedule. Expected: yesterday 14:00 UTC.",
      category: "Vendor Compliance",
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
      id: "alert-3",
      severity: "high",
      title: "DICOM Validation Failure",
      description: "12 series in batch BTC-2024-089 failed DICOM conformance check. Protocol deviation detected on acquisition parameters.",
      category: "DICOM Conformance",
      timestamp: new Date(Date.now() - 1000 * 60 * 200).toISOString(),
    },
    {
      id: "alert-4",
      severity: "medium",
      title: "AI Model Inference Requires Human Review",
      description: "MONAI Lesion Segmentation v2.1 flagged 3 cases with low confidence score (<0.72). Radiologist review required before endpoint locking.",
      category: "AI Model Governance",
      timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    },
    {
      id: "alert-5",
      severity: "low",
      title: "FAIR Reusability Score Improved",
      description: "Imaging dataset for NEURO-115 achieved 91% FAIR reusability score after ontology mapping completion.",
      category: "FAIR Compliance",
      timestamp: new Date(Date.now() - 1000 * 60 * 720).toISOString(),
    },
  ]);
});

export default router;
