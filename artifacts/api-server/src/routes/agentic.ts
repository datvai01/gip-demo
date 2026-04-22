import { Router, type IRouter } from "express";

const router: IRouter = Router();

const workflows = [
  {
    id: "wf-001", name: "Auto-FAIRify on Ingest", trigger: "New DICOM batch received",
    steps: [
      { order: 1, name: "Validate DICOM conformance", service: "validator", type: "check" },
      { order: 2, name: "Run de-identification (DI-Profile v3.1)", service: "deident", type: "transform" },
      { order: 3, name: "Score FAIR metadata completeness", service: "fair-engine", type: "evaluate" },
      { order: 4, name: "If FAIR < 80 → raise Quality Exception", service: "governance", type: "conditional" },
      { order: 5, name: "Else → commit to Imaging Lakehouse", service: "lakehouse", type: "write" },
    ],
    status: "active", runsLast7d: 312, successRate: 97.4, avgDurationMs: 18200, lastRun: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "wf-002", name: "AI Model Drift Monitor", trigger: "Scheduled: every 6 hours",
    steps: [
      { order: 1, name: "Fetch deployed model performance metrics", service: "ai-factory", type: "read" },
      { order: 2, name: "Compare against baseline (hold-out set)", service: "monai-validator", type: "evaluate" },
      { order: 3, name: "If Dice score drops > 3% → alert AI Factory", service: "alerting", type: "conditional" },
      { order: 4, name: "Log drift event to Audit Trail", service: "audit", type: "write" },
    ],
    status: "active", runsLast7d: 28, successRate: 100, avgDurationMs: 8400, lastRun: new Date(Date.now() - 6 * 3600000).toISOString(),
  },
  {
    id: "wf-003", name: "Missing Timepoint Escalation", trigger: "Scheduled: daily at 06:00 UTC",
    steps: [
      { order: 1, name: "Query Control Tower for overdue timepoints (>7 days)", service: "control-tower", type: "read" },
      { order: 2, name: "Group by study & site", service: "analytics", type: "transform" },
      { order: 3, name: "Send escalation notification to Site Coordinator", service: "notifications", type: "notify" },
      { order: 4, name: "Log to Governance audit trail", service: "audit", type: "write" },
    ],
    status: "active", runsLast7d: 7, successRate: 100, avgDurationMs: 3100, lastRun: new Date(Date.now() - 18 * 3600000).toISOString(),
  },
  {
    id: "wf-004", name: "Regulatory Submission Packager", trigger: "Manual: triggered by Regulatory Reviewer",
    steps: [
      { order: 1, name: "Validate GxP compliance checklist (21 CFR Pt 11)", service: "governance", type: "check" },
      { order: 2, name: "Bundle FAIR-compliant datasets + audit log", service: "lakehouse", type: "read" },
      { order: 3, name: "Generate CDISC CDASH export manifest", service: "fair-engine", type: "transform" },
      { order: 4, name: "Create immutable submission package (SHA-256 hash)", service: "vault", type: "write" },
      { order: 5, name: "Notify Regulatory Team with download link", service: "notifications", type: "notify" },
    ],
    status: "paused", runsLast7d: 1, successRate: 100, avgDurationMs: 42000, lastRun: new Date(Date.now() - 7 * 24 * 3600000).toISOString(),
  },
  {
    id: "wf-005", name: "New AI Model Training Pipeline", trigger: "New approved dataset in Lakehouse",
    steps: [
      { order: 1, name: "Check dataset has FAIR score > 85", service: "fair-engine", type: "check" },
      { order: 2, name: "Provision MONAI Train job on GPU cluster", service: "monai", type: "compute" },
      { order: 3, name: "Run training with auto hyperparameter search", service: "monai-train", type: "compute" },
      { order: 4, name: "Evaluate on hold-out set, record metrics", service: "monai-validator", type: "evaluate" },
      { order: 5, name: "If AUC > 0.88 → submit for Governance Review", service: "governance", type: "conditional" },
    ],
    status: "active", runsLast7d: 4, successRate: 75, avgDurationMs: 1800000, lastRun: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
];

const executions = [
  { id: "ex-001", workflowId: "wf-001", workflowName: "Auto-FAIRify on Ingest", startedAt: new Date(Date.now() - 3600000).toISOString(), durationMs: 17800, status: "success", filesProcessed: 48 },
  { id: "ex-002", workflowId: "wf-001", workflowName: "Auto-FAIRify on Ingest", startedAt: new Date(Date.now() - 7000000).toISOString(), durationMs: 19200, status: "success", filesProcessed: 62 },
  { id: "ex-003", workflowId: "wf-002", workflowName: "AI Model Drift Monitor", startedAt: new Date(Date.now() - 6 * 3600000).toISOString(), durationMs: 8200, status: "success", filesProcessed: null },
  { id: "ex-004", workflowId: "wf-005", workflowName: "New AI Model Training Pipeline", startedAt: new Date(Date.now() - 2 * 3600000).toISOString(), durationMs: 1820000, status: "running", filesProcessed: null },
  { id: "ex-005", workflowId: "wf-001", workflowName: "Auto-FAIRify on Ingest", startedAt: new Date(Date.now() - 10800000).toISOString(), durationMs: 4100, status: "failed", filesProcessed: 12 },
  { id: "ex-006", workflowId: "wf-003", workflowName: "Missing Timepoint Escalation", startedAt: new Date(Date.now() - 18 * 3600000).toISOString(), durationMs: 3000, status: "success", filesProcessed: null },
];

router.get("/agentic/workflows", (_req, res): void => {
  res.json(workflows);
});

router.get("/agentic/executions", (_req, res): void => {
  res.json(executions);
});

router.get("/agentic/summary", (_req, res): void => {
  res.json({
    totalWorkflows: workflows.length,
    activeWorkflows: workflows.filter((w) => w.status === "active").length,
    totalRunsLast7d: workflows.reduce((s, w) => s + w.runsLast7d, 0),
    avgSuccessRate: Math.round(workflows.reduce((s, w) => s + w.successRate, 0) / workflows.length * 10) / 10,
    runningNow: executions.filter((e) => e.status === "running").length,
    failedLast24h: 3,
  });
});

export default router;
