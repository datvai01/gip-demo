import { Router, type IRouter } from "express";
import { getTemporalClient } from "../lib/temporal.js";

const router: IRouter = Router();

router.get("/observability/lineage/:studyId", async (req, res): Promise<void> => {
  try {
    const studyId = req.params.studyId;
    const client = await getTemporalClient();
    const workflows: unknown[] = [];
    const iterator = client.workflow.list({
      query: `StudyId = "${studyId}"`,
    });
    for await (const wf of iterator) {
      workflows.push({
        workflowId: wf.workflowId,
        runId: wf.runId,
        workflowType: wf.workflowType,
        status: wf.status.name,
        startTime: wf.startTime?.toISOString() ?? null,
        closeTime: wf.closeTime?.toISOString() ?? null,
        durationMs: wf.startTime && wf.closeTime
          ? wf.closeTime.getTime() - wf.startTime.getTime()
          : wf.startTime ? Date.now() - wf.startTime.getTime() : null,
        studyId: (wf.searchAttributes?.StudyId as string[])?.[0] ?? null,
        triggeredBy: (wf.searchAttributes?.TriggeredBy as string[])?.[0] ?? null,
      });
    }
    // Sort chronologically oldest first
    (workflows as { startTime: string | null }[]).sort((a, b) =>
      (a.startTime ?? "").localeCompare(b.startTime ?? "")
    );
    res.json(workflows);
  } catch {
    res.json([]);
  }
});

router.get("/observability/workflows", async (_req, res): Promise<void> => {
  try {
    const client = await getTemporalClient();
    const workflows: unknown[] = [];
    const iterator = client.workflow.list({ pageSize: 50 });
    for await (const wf of iterator) {
      workflows.push({
        workflowId: wf.workflowId,
        runId: wf.runId,
        workflowType: wf.workflowType,
        status: wf.status.name,
        startTime: wf.startTime?.toISOString() ?? null,
        closeTime: wf.closeTime?.toISOString() ?? null,
        durationMs: wf.startTime && wf.closeTime
          ? wf.closeTime.getTime() - wf.startTime.getTime()
          : wf.startTime
          ? Date.now() - wf.startTime.getTime()
          : null,
      });
      if (workflows.length >= 50) break;
    }
    res.json(workflows);
  } catch {
    res.json([]);
  }
});

router.get("/observability/traces", (_req, res): void => {
  const traces = [
    {
      id: "tr-001", fileId: "R0115-018-DK-002_MRI_M12.dcm", study: "NEURO-115", vendor: "IQVIA",
      startedAt: new Date(Date.now() - 3600000).toISOString(),
      totalDurationMs: 18420,
      status: "completed",
      steps: [
        { name: "Secure Upload", durationMs: 1200, status: "ok", service: "gateway" },
        { name: "DICOM Validation", durationMs: 890, status: "ok", service: "validator" },
        { name: "De-identification", durationMs: 3400, status: "ok", service: "deident" },
        { name: "Metadata Tagging", durationMs: 2100, status: "ok", service: "tagger" },
        { name: "FAIR Scoring", durationMs: 1800, status: "ok", service: "fair-engine" },
        { name: "Clinical Linkage", durationMs: 5200, status: "ok", service: "edcbridge" },
        { name: "Lakehouse Commit", durationMs: 3830, status: "ok", service: "lakehouse" },
      ],
    },
    {
      id: "tr-002", fileId: "R0301-047-FR-012_PET_W8.dcm", study: "ONCOLOGY-301", vendor: "Covance",
      startedAt: new Date(Date.now() - 7200000).toISOString(),
      totalDurationMs: 24600,
      status: "completed",
      steps: [
        { name: "Secure Upload", durationMs: 1800, status: "ok", service: "gateway" },
        { name: "DICOM Validation", durationMs: 1100, status: "ok", service: "validator" },
        { name: "De-identification", durationMs: 4200, status: "ok", service: "deident" },
        { name: "Metadata Tagging", durationMs: 2900, status: "ok", service: "tagger" },
        { name: "FAIR Scoring", durationMs: 2200, status: "ok", service: "fair-engine" },
        { name: "Clinical Linkage", durationMs: 6800, status: "warning", service: "edcbridge" },
        { name: "Lakehouse Commit", durationMs: 5600, status: "ok", service: "lakehouse" },
      ],
    },
    {
      id: "tr-003", fileId: "R0088-012-DE-004_ECHO_BL.dcm", study: "CARDIO-88", vendor: "Medidata",
      startedAt: new Date(Date.now() - 1800000).toISOString(),
      totalDurationMs: 9800,
      status: "error",
      steps: [
        { name: "Secure Upload", durationMs: 1100, status: "ok", service: "gateway" },
        { name: "DICOM Validation", durationMs: 3400, status: "error", service: "validator" },
        { name: "De-identification", durationMs: 0, status: "skipped", service: "deident" },
        { name: "Metadata Tagging", durationMs: 0, status: "skipped", service: "tagger" },
        { name: "FAIR Scoring", durationMs: 0, status: "skipped", service: "fair-engine" },
        { name: "Clinical Linkage", durationMs: 0, status: "skipped", service: "edcbridge" },
        { name: "Lakehouse Commit", durationMs: 0, status: "skipped", service: "lakehouse" },
      ],
    },
    {
      id: "tr-004", fileId: "R0115-022-US-007_MRI_M06.dcm", study: "NEURO-115", vendor: "IQVIA",
      startedAt: new Date(Date.now() - 900000).toISOString(),
      totalDurationMs: 16100,
      status: "completed",
      steps: [
        { name: "Secure Upload", durationMs: 900, status: "ok", service: "gateway" },
        { name: "DICOM Validation", durationMs: 780, status: "ok", service: "validator" },
        { name: "De-identification", durationMs: 3100, status: "ok", service: "deident" },
        { name: "Metadata Tagging", durationMs: 1900, status: "ok", service: "tagger" },
        { name: "FAIR Scoring", durationMs: 1600, status: "ok", service: "fair-engine" },
        { name: "Clinical Linkage", durationMs: 4800, status: "ok", service: "edcbridge" },
        { name: "Lakehouse Commit", durationMs: 3020, status: "ok", service: "lakehouse" },
      ],
    },
  ];
  res.json(traces);
});

router.get("/observability/services", (_req, res): void => {
  res.json([
    { name: "API Gateway", service: "gateway", uptime: 99.98, p50Ms: 120, p95Ms: 890, p99Ms: 2100, errRate: 0.02, requestsPerMin: 842 },
    { name: "DICOM Validator", service: "validator", uptime: 99.91, p50Ms: 340, p95Ms: 2100, p99Ms: 4800, errRate: 0.41, requestsPerMin: 680 },
    { name: "De-identification", service: "deident", uptime: 99.99, p50Ms: 2800, p95Ms: 6200, p99Ms: 9100, errRate: 0.01, requestsPerMin: 650 },
    { name: "Metadata Tagger", service: "tagger", uptime: 100, p50Ms: 1400, p95Ms: 3800, p99Ms: 5400, errRate: 0.0, requestsPerMin: 648 },
    { name: "FAIR Engine", service: "fair-engine", uptime: 99.96, p50Ms: 1100, p95Ms: 3200, p99Ms: 4900, errRate: 0.04, requestsPerMin: 642 },
    { name: "EDC Bridge", service: "edcbridge", uptime: 99.72, p50Ms: 4200, p95Ms: 9800, p99Ms: 14200, errRate: 0.28, requestsPerMin: 630 },
    { name: "Lakehouse Writer", service: "lakehouse", uptime: 99.97, p50Ms: 2900, p95Ms: 6400, p99Ms: 8800, errRate: 0.03, requestsPerMin: 628 },
  ]);
});

router.get("/observability/summary", (_req, res): void => {
  res.json({
    totalTracesLast24h: 18420,
    successRate: 97.8,
    avgEndToEndMs: 17800,
    p95EndToEndMs: 28400,
    errorCount: 405,
    warningCount: 912,
    servicesHealthy: 5,
    servicesDegraded: 2,
  });
});

export default router;
