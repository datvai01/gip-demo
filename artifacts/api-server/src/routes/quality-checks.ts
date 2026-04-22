import { Router, type IRouter } from "express";

const router: IRouter = Router();

const batches = [
  { id: "qb-001", batchId: "IQ-2026-041-NEURO", study: "NEURO-115", vendor: "IQVIA", files: 48, checkedAt: new Date(Date.now() - 3600000).toISOString(), overallScore: 94.2, passed: 46, flagged: 2, failed: 0, checks: { completeness: 96, consistency: 94, conformance: 98, deidentification: 100, imageQuality: 91 } },
  { id: "qb-002", batchId: "CV-2026-040-ONCO", study: "ONCOLOGY-301", vendor: "Covance", files: 62, checkedAt: new Date(Date.now() - 7200000).toISOString(), overallScore: 88.1, passed: 54, flagged: 7, failed: 1, checks: { completeness: 90, consistency: 86, conformance: 95, deidentification: 100, imageQuality: 82 } },
  { id: "qb-003", batchId: "MD-2026-038-CARD", study: "CARDIO-88", vendor: "Medidata", files: 24, checkedAt: new Date(Date.now() - 14400000).toISOString(), overallScore: 76.4, passed: 17, flagged: 5, failed: 2, checks: { completeness: 78, consistency: 72, conformance: 88, deidentification: 100, imageQuality: 68 } },
  { id: "qb-004", batchId: "LC-2026-039-IMMU", study: "IMMUNO-44", vendor: "LabCorp", files: 36, checkedAt: new Date(Date.now() - 18000000).toISOString(), overallScore: 97.8, passed: 36, flagged: 0, failed: 0, checks: { completeness: 99, consistency: 98, conformance: 100, deidentification: 100, imageQuality: 96 } },
  { id: "qb-005", batchId: "BC-2026-037-RESP", study: "RESP-22", vendor: "BioClinica", files: 41, checkedAt: new Date(Date.now() - 86400000).toISOString(), overallScore: 71.2, passed: 28, flagged: 9, failed: 4, checks: { completeness: 70, consistency: 68, conformance: 80, deidentification: 98, imageQuality: 65 } },
];

const flaggedIssues = [
  { id: "fi-001", batchId: "CV-2026-040-ONCO", file: "R0301-052-FR-014_CT_W4.dcm", checkType: "Image Quality", severity: "high", message: "Excessive motion artifact detected — slice SNR below threshold (12.4 dB vs 18 dB min)", autoAction: "Flagged for radiologist review" },
  { id: "fi-002", batchId: "CV-2026-040-ONCO", file: "R0301-088-JP-003_PET_BL.dcm", checkType: "Metadata Completeness", severity: "medium", message: "Missing VISITNUM — cannot map to CDISC CDASH domain", autoAction: "Exception raised, EDC lookup initiated" },
  { id: "fi-003", batchId: "MD-2026-038-CARD", file: "R0088-007-DE-002_US_M03.dcm", checkType: "Conformance", severity: "high", message: "Non-standard SOP class UID (private vendor encoding) — not DICOM PS3.3 compliant", autoAction: "Quarantined pending vendor remediation" },
  { id: "fi-004", batchId: "MD-2026-038-CARD", file: "R0088-019-US-008_US_M06.dcm", checkType: "Image Quality", severity: "medium", message: "Gain setting outside protocol window (>+15 dB)", autoAction: "Flagged for re-acquisition request" },
  { id: "fi-005", batchId: "BC-2026-037-RESP", file: "R0022-031-IT-009_CR_BL.dcm", checkType: "De-identification", severity: "critical", message: "Residual PHI detected in DICOM metadata (0010,0010 PatientName not cleared)", autoAction: "File quarantined, alert sent to Data Steward" },
  { id: "fi-006", batchId: "BC-2026-037-RESP", file: "R0022-044-ES-011_CR_W2.dcm", checkType: "Image Quality", severity: "high", message: "Collimation artifacts — significant banding pattern detected", autoAction: "Flagged for radiologist review" },
];

const checkTypes = [
  { name: "Metadata Completeness", description: "Verifies all required DICOM tags and CDISC fields are present", passRate: 91.2, checks: 18940 },
  { name: "Conformance Check", description: "Validates DICOM SOP class, transfer syntax, and PS3.3 compliance", passRate: 96.4, checks: 18940 },
  { name: "De-identification", description: "Confirms all PHI removed per Roche DI-Profile v3.1", passRate: 99.8, checks: 18940 },
  { name: "Image Quality (AI)", description: "AI-assessed artifact detection, SNR scoring, and protocol adherence", passRate: 87.3, checks: 18940 },
  { name: "Clinical Consistency", description: "Cross-validates imaging data against EDC clinical records", passRate: 89.1, checks: 18940 },
];

router.get("/quality-checks/batches", (_req, res): void => {
  res.json(batches);
});

router.get("/quality-checks/flagged", (_req, res): void => {
  res.json(flaggedIssues);
});

router.get("/quality-checks/check-types", (_req, res): void => {
  res.json(checkTypes);
});

router.get("/quality-checks/summary", (_req, res): void => {
  const total = batches.reduce((s, b) => s + b.files, 0);
  const passed = batches.reduce((s, b) => s + b.passed, 0);
  const failed = batches.reduce((s, b) => s + b.failed, 0);
  const flagged = batches.reduce((s, b) => s + b.flagged, 0);
  res.json({
    totalFilesChecked: total,
    passRate: Math.round(passed / total * 1000) / 10,
    flaggedCount: flagged,
    failedCount: failed,
    criticalIssues: flaggedIssues.filter((f) => f.severity === "critical").length,
    avgQualityScore: Math.round(batches.reduce((s, b) => s + b.overallScore, 0) / batches.length * 10) / 10,
    aiChecksRun: 18940,
    autoRemediated: 8,
  });
});

export default router;
