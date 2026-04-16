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
