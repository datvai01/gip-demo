import { Router, type IRouter } from "express";

const router: IRouter = Router();

const catalogAssets = [
  { id: "c1", name: "NEURO-115 T1 MRI Collection", type: "dataset", modality: "MRI", owner: "Dr. S. Müller", study: "NEURO-115", fairScore: 92, subjects: 312, status: "governed", accessTier: "Governed Research", tags: ["oncology", "longitudinal", "FAIR"], createdAt: "2025-09-12", updatedAt: "2026-03-18", aiReady: true, linkedModels: 2 },
  { id: "c2", name: "ONCOLOGY-301 PET/CT Corpus", type: "dataset", modality: "PET", owner: "Dr. A. Patel", study: "ONCOLOGY-301", fairScore: 88, subjects: 198, status: "governed", accessTier: "Governed Research", tags: ["oncology", "response-assessment"], createdAt: "2025-11-01", updatedAt: "2026-02-28", aiReady: true, linkedModels: 3 },
  { id: "c3", name: "CARDIO-88 Echo Validation Set", type: "dataset", modality: "US", owner: "Dr. Y. Chen", study: "CARDIO-88", fairScore: 79, subjects: 88, status: "curated", accessTier: "Curated Metadata", tags: ["cardiology", "validation"], createdAt: "2026-01-07", updatedAt: "2026-04-01", aiReady: false, linkedModels: 1 },
  { id: "c4", name: "MedGemma Multimodal Core v0.2", type: "model", modality: "CT/MRI", owner: "AI Factory Team", study: "PLATFORM", fairScore: 95, subjects: null, status: "deployed", accessTier: "AI Registry", tags: ["RAG", "multimodal", "MedGemma"], createdAt: "2025-08-20", updatedAt: "2026-04-10", aiReady: true, linkedModels: null },
  { id: "c5", name: "Lung Nodule Segmentation Pipeline v1.3", type: "pipeline", modality: "CT", owner: "MONAI Team", study: "ONCOLOGY-301", fairScore: 90, subjects: null, status: "active", accessTier: "AI Registry", tags: ["segmentation", "MONAI", "lung"], createdAt: "2025-07-15", updatedAt: "2026-04-12", aiReady: true, linkedModels: null },
  { id: "c6", name: "IMMUNO-44 Whole Slide Images", type: "dataset", modality: "Pathology", owner: "Dr. R. Singh", study: "IMMUNO-44", fairScore: 71, subjects: 44, status: "raw", accessTier: "Raw DICOM", tags: ["pathology", "immuno-oncology"], createdAt: "2026-02-14", updatedAt: "2026-03-05", aiReady: false, linkedModels: 0 },
  { id: "c7", name: "Cardiac Ejection Fraction Detector", type: "model", modality: "US", owner: "AI Factory Team", study: "CARDIO-88", fairScore: 87, subjects: null, status: "validation", accessTier: "AI Registry", tags: ["cardiology", "segmentation"], createdAt: "2025-12-01", updatedAt: "2026-04-08", aiReady: false, linkedModels: null },
  { id: "c8", name: "NEURO-115 fMRI Resting State", type: "dataset", modality: "MRI", owner: "Dr. S. Müller", study: "NEURO-115", fairScore: 84, subjects: 289, status: "curated", accessTier: "Curated Metadata", tags: ["neuroscience", "fMRI", "resting-state"], createdAt: "2025-10-21", updatedAt: "2026-03-31", aiReady: true, linkedModels: 1 },
  { id: "c9", name: "FAIR Metadata Harmonization v2", type: "pipeline", modality: "ALL", owner: "Data Ops", study: "PLATFORM", fairScore: 96, subjects: null, status: "active", accessTier: "Platform", tags: ["FAIR", "metadata", "CDISC"], createdAt: "2025-06-01", updatedAt: "2026-04-15", aiReady: true, linkedModels: null },
  { id: "c10", name: "RESP-22 Chest X-Ray Baseline", type: "dataset", modality: "CR", owner: "Dr. M. Okafor", study: "RESP-22", fairScore: 68, subjects: 156, status: "raw", accessTier: "Raw DICOM", tags: ["respiratory", "baseline", "CXR"], createdAt: "2026-03-10", updatedAt: "2026-04-02", aiReady: false, linkedModels: 0 },
  { id: "c11", name: "Tumour Volume Tracker v1.0", type: "model", modality: "CT", owner: "AI Factory Team", study: "ONCOLOGY-301", fairScore: 91, subjects: null, status: "deployed", accessTier: "AI Registry", tags: ["oncology", "volumetrics", "CT"], createdAt: "2025-09-05", updatedAt: "2026-04-14", aiReady: true, linkedModels: null },
  { id: "c12", name: "Clinical EDC Bridge v3", type: "pipeline", modality: "ALL", owner: "Integration Team", study: "PLATFORM", fairScore: 93, subjects: null, status: "active", accessTier: "Platform", tags: ["EDC", "clinical", "CDISC"], createdAt: "2025-05-01", updatedAt: "2026-04-18", aiReady: true, linkedModels: null },
];

router.get("/catalog/assets", (_req, res): void => {
  res.json(catalogAssets);
});

router.get("/catalog/summary", (_req, res): void => {
  res.json({
    total: catalogAssets.length,
    datasets: catalogAssets.filter((a) => a.type === "dataset").length,
    models: catalogAssets.filter((a) => a.type === "model").length,
    pipelines: catalogAssets.filter((a) => a.type === "pipeline").length,
    governed: catalogAssets.filter((a) => a.status === "governed").length,
    aiReady: catalogAssets.filter((a) => a.aiReady).length,
    avgFairScore: Math.round(catalogAssets.reduce((s, a) => s + a.fairScore, 0) / catalogAssets.length * 10) / 10,
    newThisWeek: 3,
  });
});

export default router;
