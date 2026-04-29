import { useState } from "react";
import {
  useAnnotationBatches,
  useAnnotationJobs,
  useAvailableBatches,
  useStudyLineage,
  type AnnotationBatch,
  type LineageWorkflow,
} from "@workspace/api-client-react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { CheckCircle, Clock, Activity, Plus, X, Tag, GitBranch, User, ChevronDown, ChevronUp } from "lucide-react";

const ANNOTATION_CLASSES = ["lesion", "organ", "tumor", "vessel", "tissue", "landmark"];
const PIPELINE_STAGES = [
  { id: "dataset_prep",       label: "Dataset Prep",       description: "DICOM → annotation format" },
  { id: "task_assigned",      label: "Task Assigned",      description: "Radiologist notified" },
  { id: "annotated",          label: "Annotation",         description: "Segmentation masks" },
  { id: "validated",          label: "QA Validation",      description: "IRR & contour check" },
  { id: "published",          label: "Published",          description: "Masks to lakehouse" },
];
const STAGE_ORDER = ["dataset_prepared", "task_assigned", "annotated", "validated", "published"];
const TERMINAL = new Set(["completed", "failed"]);

function isActive(b: AnnotationBatch) { return !TERMINAL.has(b.status); }

function stageIdx(stage: string | null) { return stage ? STAGE_ORDER.indexOf(stage) : -1; }

function msLabel(ms: number | null) {
  if (ms == null) return "—";
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}m`;
}

function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const wfStatusStyle: Record<string, string> = {
  RUNNING:   "bg-blue-50 text-blue-700 border-blue-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  FAILED:    "bg-red-50 text-red-700 border-red-200",
  TIMED_OUT: "bg-amber-50 text-amber-700 border-amber-200",
};

function wfLabel(wf: LineageWorkflow) {
  if (wf.workflowId.startsWith("ingestion-batch-")) return `Ingestion #${wf.workflowId.replace("ingestion-batch-", "")}`;
  if (wf.workflowId.startsWith("annotation-batch-")) return `Annotation #${wf.workflowId.replace("annotation-batch-", "")}`;
  return wf.workflowId;
}

// ── Lineage panel ─────────────────────────────────────────────────────────

function LineagePanel({ studyId, studyName }: { studyId: string; studyName: string }) {
  const { data: lineage, isLoading } = useStudyLineage(studyId);

  return (
    <div className="bg-white border border-[#003DA5]/20 rounded-lg shadow-sm">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
        <GitBranch className="w-4 h-4 text-[#003DA5]" />
        <span className="text-sm font-bold text-slate-800">Study Lineage — {studyName}</span>
        <span className="px-2 py-0.5 text-xs bg-blue-50 text-blue-600 border border-blue-200 rounded">via Temporal</span>
      </div>
      {isLoading ? (
        <div className="px-5 py-6 text-xs text-slate-400">Loading lineage…</div>
      ) : !lineage || lineage.length === 0 ? (
        <div className="px-5 py-6 text-xs text-slate-400">No Temporal workflow history found for this study. Start Temporal and trigger workflows to see lineage.</div>
      ) : (
        <div className="divide-y divide-slate-50">
          {lineage.map((wf, i) => {
            const style = wfStatusStyle[wf.status] ?? wfStatusStyle.COMPLETED;
            return (
              <div key={wf.runId} className="px-5 py-3 flex items-center gap-4">
                <div className="flex items-center gap-2 w-6">
                  <span className="text-xs font-bold text-slate-300">{i + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-800">{wfLabel(wf)}</span>
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-xs font-semibold ${style}`}>
                      {wf.status === "RUNNING" && <Activity className="w-2.5 h-2.5 mr-1 animate-pulse" />}
                      {wf.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-slate-400">{wf.workflowType}</span>
                    {wf.triggeredBy && (
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <User className="w-3 h-3" />{wf.triggeredBy}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right text-xs text-slate-400 shrink-0">
                  <div>{wf.startTime ? relTime(wf.startTime) : "—"}</div>
                  <div className="font-medium text-slate-600">{msLabel(wf.durationMs)}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Trigger panel ─────────────────────────────────────────────────────────

function TriggerPanel({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const { data: available, isLoading } = useAvailableBatches();
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [annotatorEmail, setAnnotatorEmail] = useState("");
  const [annotationClass, setAnnotationClass] = useState("lesion");

  const { mutate, isPending } = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      fetch("/api/annotation/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["annotation-batches"] });
      queryClient.invalidateQueries({ queryKey: ["annotation-jobs"] });
      onClose();
    },
  });

  const selectedBatch = available?.find((b) => String(b.id) === selectedBatchId);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBatchId || !annotatorEmail) return;
    mutate({ ingestionBatchId: selectedBatchId, annotatorEmail, annotationClass });
  }

  return (
    <div className="bg-white border border-[#003DA5]/20 rounded-lg shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#003DA5]" />
          <span className="text-sm font-bold text-slate-800">Start Annotation Workflow</span>
          <span className="px-2 py-0.5 text-xs bg-[#003DA5]/10 text-[#003DA5] rounded font-medium">via Temporal</span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
      </div>

      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Ingested Batch (Published)</label>
          {isLoading ? (
            <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-400">Loading…</div>
          ) : (
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              required
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs text-slate-700 focus:outline-none focus:border-[#003DA5]"
            >
              <option value="">Select a published batch…</option>
              {(available ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.studyName} — {b.modality} — Batch #{b.id}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Annotator Email</label>
          <input
            type="email"
            value={annotatorEmail}
            onChange={(e) => setAnnotatorEmail(e.target.value)}
            placeholder="dr.smith@roche.com"
            required
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs text-slate-700 focus:outline-none focus:border-[#003DA5]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Annotation Class</label>
          <select
            value={annotationClass}
            onChange={(e) => setAnnotationClass(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs text-slate-700 focus:outline-none focus:border-[#003DA5]"
          >
            {ANNOTATION_CLASSES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div className="md:col-start-4">
          <button
            type="submit"
            disabled={isPending || !selectedBatchId || !annotatorEmail}
            className="w-full px-4 py-2 bg-[#003DA5] text-white text-xs font-bold rounded hover:bg-[#002d7a] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isPending ? <><Activity className="w-3 h-3 animate-spin" />Starting…</> : <><Tag className="w-3 h-3" />Start Annotation</>}
          </button>
        </div>
      </form>

      {selectedBatch && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-500">
          <span><span className="font-semibold text-slate-700">Study:</span> {selectedBatch.studyName}</span>
          <span><span className="font-semibold text-slate-700">Modality:</span> {selectedBatch.modality}</span>
          <span><span className="font-semibold text-slate-700">Series:</span> {selectedBatch.seriesCount}</span>
          <span><span className="font-semibold text-slate-700">Site:</span> {selectedBatch.site ?? "—"}</span>
        </div>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────

export default function Annotation() {
  const [showTrigger, setShowTrigger] = useState(false);
  const [expandedLineage, setExpandedLineage] = useState<string | null>(null);

  const { data: batches } = useAnnotationBatches();
  const { data: jobs } = useAnnotationJobs();

  const anyActive = batches?.some(isActive) ?? false;

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">AI Training Data Pipeline</p>
            <h1 className="text-2xl font-bold text-slate-900">Annotation Hub</h1>
            <p className="text-sm text-slate-500 mt-1">Assign radiologist annotation tasks on published ingestion batches. Each workflow is linked back to its source study for full lineage.</p>
          </div>
          {!showTrigger && (
            <button
              onClick={() => setShowTrigger(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#003DA5] text-white text-xs font-bold rounded hover:bg-[#002d7a] transition-colors mt-1"
            >
              <Plus className="w-3.5 h-3.5" />New Annotation
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-6">

        {showTrigger && <TriggerPanel onClose={() => setShowTrigger(false)} />}

        {/* Annotation Batches */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-700">Annotation Batches ({batches?.length ?? 0})</h2>
            {anyActive && (
              <span className="flex items-center gap-1.5 text-xs text-blue-600 font-medium">
                <Activity className="w-3 h-3 animate-pulse" />Live — updating every 3s
              </span>
            )}
          </div>
          {!batches || batches.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-slate-400">
              No annotation batches yet — trigger one above to start the workflow.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {["Study", "Modality", "Annotator", "Class", "Progress", "Stage", "Status", "Started", "Lineage"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {batches.map((batch) => {
                    const active = isActive(batch);
                    const pct = batch.totalAnnotations > 0
                      ? Math.round((batch.completedAnnotations / batch.totalAnnotations) * 100)
                      : 0;
                    const currentStageIdx = stageIdx(batch.pipelineStage);
                    const isExpanded = expandedLineage === batch.studyId;

                    return (
                      <>
                        <tr key={batch.id} className={`transition-colors ${active ? "bg-blue-50/40 hover:bg-blue-50/60" : "hover:bg-slate-50"}`}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              {active && <Activity className="w-3 h-3 text-blue-500 animate-pulse flex-shrink-0" />}
                              <div>
                                <div className="font-semibold text-xs text-slate-800">{batch.studyName}</div>
                                <div className="text-xs text-slate-400">Batch #{batch.ingestionBatchId}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs rounded font-semibold">{batch.modality}</span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">{batch.annotatorEmail}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 text-xs rounded">{batch.annotationClass}</span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full transition-all duration-700 ${pct === 100 ? "bg-emerald-500" : "bg-[#003DA5]"}`} style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-xs text-slate-600">{batch.completedAnnotations}/{batch.totalAnnotations}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-0.5">
                              {PIPELINE_STAGES.map((s, i) => (
                                <div
                                  key={s.id}
                                  title={s.label}
                                  className={`h-1.5 w-4 rounded-sm ${
                                    i < currentStageIdx ? "bg-emerald-400" :
                                    i === currentStageIdx ? "bg-[#003DA5] animate-pulse" :
                                    "bg-slate-200"
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5">{batch.pipelineStage ?? "queued"}</div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold ${
                              batch.status === "completed" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                              batch.status === "in_progress" ? "bg-blue-50 text-blue-700 border-blue-200" :
                              batch.status === "failed" ? "bg-red-50 text-red-700 border-red-200" :
                              "bg-slate-50 text-slate-600 border-slate-200"
                            }`}>
                              {batch.status === "in_progress" && <Activity className="w-2.5 h-2.5 animate-pulse" />}
                              {batch.status === "completed" && <CheckCircle className="w-2.5 h-2.5" />}
                              {batch.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500">{relTime(batch.startedAt)}</td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => setExpandedLineage(isExpanded ? null : batch.studyId)}
                              className="flex items-center gap-1 text-xs text-[#003DA5] hover:text-[#002d7a] font-medium"
                            >
                              <GitBranch className="w-3 h-3" />
                              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr key={`lineage-${batch.id}`}>
                            <td colSpan={9} className="px-4 py-3 bg-slate-50">
                              <LineagePanel studyId={batch.studyId} studyName={batch.studyName} />
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Activity Log */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-700">Temporal Activity Log</h2>
            {anyActive && (
              <span className="flex items-center gap-1.5 text-xs text-blue-600 font-medium">
                <Activity className="w-3 h-3 animate-pulse" />Live — updating every 3s
              </span>
            )}
          </div>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {(jobs ?? []).length === 0 ? (
              <div className="px-6 py-8 text-center text-sm text-slate-400">
                No activity yet — start an annotation workflow to see live steps here.
              </div>
            ) : (
              (jobs ?? []).map((job) => (
                <div key={job.id} className={`px-6 py-3 flex items-start gap-3 hover:bg-slate-50 ${job.status === "running" ? "bg-blue-50/30" : ""}`}>
                  {job.status === "completed" ? <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" /> :
                   job.status === "running" ? <Activity className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5 animate-pulse" /> :
                   <Clock className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-700">{job.stage}</span>
                      <span className="text-xs text-slate-400">Batch #{job.batchId}</span>
                      {job.durationSeconds != null && <span className="text-xs text-slate-400">{job.durationSeconds.toFixed(1)}s</span>}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{job.message}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{new Date(job.timestamp).toLocaleTimeString()}</span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
