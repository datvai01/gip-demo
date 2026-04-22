import { Router, type IRouter } from "express";

const router: IRouter = Router();

const studies = [
  {
    id: "s1", protocol: "NEURO-115", ta: "Neuroscience", modality: "MRI", sites: 42, subjects: 312,
    expectedImages: 1872, receivedImages: 1714, coveragePct: 91.6,
    missingTimepoints: 28, overdueTimepoints: 6, lastActivity: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: "on-track", vendor: "IQVIA",
  },
  {
    id: "s2", protocol: "ONCOLOGY-301", ta: "Oncology", modality: "PET/CT", sites: 28, subjects: 198,
    expectedImages: 1188, receivedImages: 1012, coveragePct: 85.2,
    missingTimepoints: 44, overdueTimepoints: 14, lastActivity: new Date(Date.now() - 3600000 * 5).toISOString(),
    status: "at-risk", vendor: "Covance",
  },
  {
    id: "s3", protocol: "CARDIO-88", ta: "Cardiology", modality: "US", sites: 18, subjects: 88,
    expectedImages: 352, receivedImages: 291, coveragePct: 82.7,
    missingTimepoints: 18, overdueTimepoints: 9, lastActivity: new Date(Date.now() - 3600000 * 8).toISOString(),
    status: "at-risk", vendor: "Medidata",
  },
  {
    id: "s4", protocol: "IMMUNO-44", ta: "Immuno-Oncology", modality: "Pathology", sites: 12, subjects: 44,
    expectedImages: 264, receivedImages: 264, coveragePct: 100,
    missingTimepoints: 0, overdueTimepoints: 0, lastActivity: new Date(Date.now() - 3600000 * 1).toISOString(),
    status: "complete", vendor: "LabCorp",
  },
  {
    id: "s5", protocol: "RESP-22", ta: "Respiratory", modality: "CR", sites: 22, subjects: 156,
    expectedImages: 624, receivedImages: 498, coveragePct: 79.8,
    missingTimepoints: 38, overdueTimepoints: 21, lastActivity: new Date(Date.now() - 3600000 * 24).toISOString(),
    status: "critical", vendor: "BioClinica",
  },
  {
    id: "s6", protocol: "DIABETES-66", ta: "Metabolism", modality: "MRI", sites: 15, subjects: 66,
    expectedImages: 396, receivedImages: 382, coveragePct: 96.5,
    missingTimepoints: 4, overdueTimepoints: 1, lastActivity: new Date(Date.now() - 3600000 * 4).toISOString(),
    status: "on-track", vendor: "IQVIA",
  },
];

const modalityDistribution = [
  { modality: "MRI", count: 2096, pct: 39 },
  { modality: "CT", count: 1288, pct: 24 },
  { modality: "PET", count: 860, pct: 16 },
  { modality: "US", count: 485, pct: 9 },
  { modality: "CR", count: 378, pct: 7 },
  { modality: "Pathology", count: 264, pct: 5 },
];

router.get("/control-tower/studies", (_req, res): void => {
  res.json(studies);
});

router.get("/control-tower/modality-distribution", (_req, res): void => {
  res.json(modalityDistribution);
});

router.get("/control-tower/summary", (_req, res): void => {
  const totalExpected = studies.reduce((s, x) => s + x.expectedImages, 0);
  const totalReceived = studies.reduce((s, x) => s + x.receivedImages, 0);
  res.json({
    activeStudies: studies.filter((s) => s.status !== "complete").length,
    totalSites: studies.reduce((s, x) => s + x.sites, 0),
    totalSubjects: studies.reduce((s, x) => s + x.subjects, 0),
    overallCoverage: Math.round((totalReceived / totalExpected) * 1000) / 10,
    missingTimepoints: studies.reduce((s, x) => s + x.missingTimepoints, 0),
    overdueTimepoints: studies.reduce((s, x) => s + x.overdueTimepoints, 0),
    criticalStudies: studies.filter((s) => s.status === "critical").length,
    atRiskStudies: studies.filter((s) => s.status === "at-risk").length,
  });
});

export default router;
