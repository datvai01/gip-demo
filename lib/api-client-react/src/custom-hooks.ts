import { useQuery } from "@tanstack/react-query";
import { customFetch } from "./custom-fetch";

interface AiRun {
  id: number;
  modelId: string;
  modelName?: string;
  runId?: string;
  status: string;
  startedAt: string;
  completedAt?: string;
  durationMinutes?: number;
  epochsCompleted?: number;
  finalLoss?: number;
  finalMetricValue?: number;
  gpuType?: string;
  stage?: string;
  message?: string;
  timestamp?: string;
}

export function useListAllAiRuns() {
  return useQuery<AiRun[]>({
    queryKey: ["ai-runs-all"],
    queryFn: () => customFetch<AiRun[]>("/api/ai-runs"),
    staleTime: 30_000,
  });
}

// ── Streaming ───────────────────────────────────────────────────────────────
export function useStreamingSummary() {
  return useQuery<Record<string, unknown>>({
    queryKey: ["streaming-summary"],
    queryFn: () => customFetch("/api/streaming/summary"),
    staleTime: 15_000,
  });
}
export function useStreamingTopics() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["streaming-topics"],
    queryFn: () => customFetch("/api/streaming/topics"),
    staleTime: 15_000,
  });
}
export function useStreamingThroughput() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["streaming-throughput"],
    queryFn: () => customFetch("/api/streaming/throughput"),
    staleTime: 30_000,
  });
}

// ── Catalog ─────────────────────────────────────────────────────────────────
export function useCatalogSummary() {
  return useQuery<Record<string, unknown>>({
    queryKey: ["catalog-summary"],
    queryFn: () => customFetch("/api/catalog/summary"),
    staleTime: 30_000,
  });
}
export function useCatalogAssets() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["catalog-assets"],
    queryFn: () => customFetch("/api/catalog/assets"),
    staleTime: 30_000,
  });
}

// ── Observability ────────────────────────────────────────────────────────────
export function useObservabilitySummary() {
  return useQuery<Record<string, unknown>>({
    queryKey: ["observability-summary"],
    queryFn: () => customFetch("/api/observability/summary"),
    staleTime: 30_000,
  });
}
export function useObservabilityTraces() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["observability-traces"],
    queryFn: () => customFetch("/api/observability/traces"),
    staleTime: 30_000,
  });
}
export function useObservabilityServices() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["observability-services"],
    queryFn: () => customFetch("/api/observability/services"),
    staleTime: 30_000,
  });
}

// ── Control Tower ─────────────────────────────────────────────────────────
export function useControlTowerSummary() {
  return useQuery<Record<string, unknown>>({
    queryKey: ["control-tower-summary"],
    queryFn: () => customFetch("/api/control-tower/summary"),
    staleTime: 30_000,
  });
}
export function useControlTowerStudies() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["control-tower-studies"],
    queryFn: () => customFetch("/api/control-tower/studies"),
    staleTime: 30_000,
  });
}
export function useControlTowerModality() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["control-tower-modality"],
    queryFn: () => customFetch("/api/control-tower/modality-distribution"),
    staleTime: 30_000,
  });
}

// ── Agentic ──────────────────────────────────────────────────────────────────
export function useAgenticSummary() {
  return useQuery<Record<string, unknown>>({
    queryKey: ["agentic-summary"],
    queryFn: () => customFetch("/api/agentic/summary"),
    staleTime: 30_000,
  });
}
export function useAgenticWorkflows() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["agentic-workflows"],
    queryFn: () => customFetch("/api/agentic/workflows"),
    staleTime: 30_000,
  });
}
export function useAgenticExecutions() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["agentic-executions"],
    queryFn: () => customFetch("/api/agentic/executions"),
    staleTime: 30_000,
  });
}

// ── Quality Checks ───────────────────────────────────────────────────────────
export function useQualityChecksSummary() {
  return useQuery<Record<string, unknown>>({
    queryKey: ["quality-checks-summary"],
    queryFn: () => customFetch("/api/quality-checks/summary"),
    staleTime: 30_000,
  });
}
export function useQualityChecksBatches() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["quality-checks-batches"],
    queryFn: () => customFetch("/api/quality-checks/batches"),
    staleTime: 30_000,
  });
}
export function useQualityChecksFlagged() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["quality-checks-flagged"],
    queryFn: () => customFetch("/api/quality-checks/flagged"),
    staleTime: 30_000,
  });
}
export function useQualityChecksTypes() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["quality-checks-types"],
    queryFn: () => customFetch("/api/quality-checks/check-types"),
    staleTime: 30_000,
  });
}

// ── Temporal Workflows ──────────────────────────────────────────────────────
export interface TemporalWorkflow {
  workflowId: string;
  runId: string;
  workflowType: string;
  status: string;
  startTime: string | null;
  closeTime: string | null;
  durationMs: number | null;
}
export function useTemporalWorkflows(refetchInterval?: number) {
  return useQuery<TemporalWorkflow[]>({
    queryKey: ["temporal-workflows"],
    queryFn: () => customFetch<TemporalWorkflow[]>("/api/observability/workflows"),
    refetchInterval: refetchInterval ?? 5_000,
    staleTime: 4_000,
  });
}

// ── Annotation ──────────────────────────────────────────────────────────────
export interface AnnotationBatch {
  id: number;
  studyId: string;
  studyName: string;
  ingestionBatchId: string;
  modality: string;
  seriesCount: number;
  status: string;
  pipelineStage: string | null;
  annotatorEmail: string;
  annotationClass: string;
  completedAnnotations: number;
  totalAnnotations: number;
  startedAt: string;
  completedAt: string | null;
}
export interface AnnotationJob {
  id: number;
  batchId: string;
  stage: string;
  status: string;
  message: string;
  timestamp: string;
  durationSeconds: number | null;
}
export interface AvailableBatch {
  id: number;
  studyId: string;
  studyName: string;
  modality: string;
  seriesCount: number;
  sizeGb: number;
  publishedAt: string | null;
  site: string | null;
}
export function useAnnotationBatches(refetchInterval?: number) {
  return useQuery<AnnotationBatch[]>({
    queryKey: ["annotation-batches"],
    queryFn: () => customFetch<AnnotationBatch[]>("/api/annotation/batches"),
    refetchInterval: refetchInterval ?? 3_000,
    staleTime: 2_000,
  });
}
export function useAnnotationJobs(refetchInterval?: number) {
  return useQuery<AnnotationJob[]>({
    queryKey: ["annotation-jobs"],
    queryFn: () => customFetch<AnnotationJob[]>("/api/annotation/jobs"),
    refetchInterval: refetchInterval ?? 3_000,
    staleTime: 2_000,
  });
}
export function useAvailableBatches() {
  return useQuery<AvailableBatch[]>({
    queryKey: ["annotation-available-batches"],
    queryFn: () => customFetch<AvailableBatch[]>("/api/annotation/available-batches"),
    staleTime: 30_000,
  });
}

// ── Study Lineage ───────────────────────────────────────────────────────────
export interface LineageWorkflow {
  workflowId: string;
  runId: string;
  workflowType: string;
  status: string;
  startTime: string | null;
  closeTime: string | null;
  durationMs: number | null;
  studyId: string | null;
  triggeredBy: string | null;
}
export function useStudyLineage(studyId: string | null) {
  return useQuery<LineageWorkflow[]>({
    queryKey: ["study-lineage", studyId],
    queryFn: () => customFetch<LineageWorkflow[]>(`/api/observability/lineage/${studyId}`),
    enabled: !!studyId,
    refetchInterval: 10_000,
    staleTime: 8_000,
  });
}
