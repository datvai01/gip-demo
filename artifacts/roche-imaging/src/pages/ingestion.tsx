import { useState } from "react";
import {
  useListIngestionBatches,
  useGetIngestionPipelineStats,
  useListIngestionJobs,
  useCreateIngestionBatch,
  useListStudies,
  getListIngestionBatchesQueryKey,
  getListIngestionJobsQueryKey,
  getGetIngestionPipelineStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle, XCircle, Clock, AlertTriangle, ArrowRight, Activity, Plus, X, Zap } from "lucide-react";

// ── Pipeline stages (matches the workflow activity order) ────────────────────

const PIPELINE_STAGES = [
  { id: "secure-upload",           label: "Secure Upload",         description: "SFTP / API gateway",            dbStage: null },
  { id: "dicom-validation",        label: "DICOM Validation",      description: "Conformance & SOP checks",       dbStage: "dicom_validated" },
  { id: "deidentification",        label: "De-identification",     description: "PHI removal (PS3.15 Profile E)", dbStage: "deidentified" },
  { id: "metadata-harmonization",  label: "Metadata Scoring",      description: "FAIR completeness score",        dbStage: "metadata_scored" },
  { id: "protocol-compliance",     label: "Protocol Compliance",   description: "Acquisition parameter check",    dbStage: "protocol_checked" },
  { id: "clinical-linkage",        label: "Clinical Linkage",      description: "EDC bridge + USUBJID mapping",   dbStage: "clinically_linked" },
  { id: "storage",                 label: "Lakehouse Storage",     description: "Object store + catalog entry",   dbStage: "published" },
];

const TERMINAL_STATUSES = new Set(["published", "exception"]);

function isActive(batch: { status: string }) {
  return !TERMINAL_STATUSES.has(batch.status);
}

// ── Sub-components ────────────────────���──────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    published:          "bg-emerald-50 text-emerald-700 border-emerald-200",
    validated:          "bg-blue-50 text-blue-700 border-blue-200",
    validating:         "bg-blue-50 text-blue-500 border-blue-200",
    received:           "bg-slate-50 text-slate-600 border-slate-200",
    exception:          "bg-red-50 text-red-700 border-red-200",
    "routed-for-review":"bg-amber-50 text-amber-700 border-amber-200",
    deidentifying:      "bg-purple-50 text-purple-600 border-purple-200",
    harmonizing:        "bg-indigo-50 text-indigo-600 border-indigo-200",
  };
  const label = status === "routed-for-review" ? "Review" : status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${map[status] ?? "bg-slate-50 text-slate-500 border-slate-200"}`}>
      {label}
    </span>
  );
}

function DicomBadge({ status }: { status: string }) {
  if (status === "passed" || status === "pass")
    return <span className="flex items-center gap-1 text-emerald-600 text-xs"><CheckCircle className="w-3 h-3" />PASS</span>;
  if (status === "failed" || status === "fail")
    return <span className="flex items-center gap-1 text-red-600 text-xs"><XCircle className="w-3 h-3" />FAIL</span>;
  if (status === "warning")
    return <span className="flex items-center gap-1 text-amber-600 text-xs"><AlertTriangle className="w-3 h-3" />WARN</span>;
  return <span className="flex items-center gap-1 text-slate-500 text-xs"><Clock className="w-3 h-3" />Pending</span>;
}

function JobStatusIcon({ status }: { status: string }) {
  if (status === "completed" || status === "complete")
    return <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />;
  if (status === "failed")
    return <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />;
  if (status === "running")
    return <Activity className="w-4 h-4 text-blue-500 flex-shrink-0 animate-pulse" />;
  return <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />;
}

// ── Trigger panel ─────────────────────────────────────────────────────────────

const FALLBACK_MODALITIES = ["MRI", "CT", "PET", "PET-CT", "X-Ray", "Ultrasound"];
const SITES = ["Basel", "Zurich", "Munich", "London", "Paris"];

function TriggerPanel({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const { data: studies, isLoading: studiesLoading } = useListStudies();

  const { mutate, isPending } = useCreateIngestionBatch({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListIngestionBatchesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListIngestionJobsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetIngestionPipelineStatsQueryKey() });
        onClose();
      },
    },
  });

  const [selectedStudyId, setSelectedStudyId] = useState("");
  const [modality, setModality] = useState("");
  const [site, setSite] = useState("Basel");

  const selectedStudy = studies?.find(s => s.id === selectedStudyId);
  // When a study is selected, default modality to its first listed modality
  function handleStudyChange(id: string) {
    setSelectedStudyId(id);
    const study = studies?.find(s => s.id === id);
    if (study?.modalities?.length) setModality(study.modalities[0]);
  }

  const modalityOptions = selectedStudy?.modalities?.length
    ? selectedStudy.modalities
    : FALLBACK_MODALITIES;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStudyId) return;
    mutate({
      data: {
        studyId: selectedStudyId,
        modality: modality || modalityOptions[0],
        site,
        seriesCount: 48,
        sizeGb: 3.2,
      },
    });
  }

  return (
    <div className="bg-white border border-[#003DA5]/20 rounded-lg shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#003DA5]" />
          <span className="text-sm font-bold text-slate-800">Trigger New Ingestion Workflow</span>
          <span className="px-2 py-0.5 text-xs bg-[#003DA5]/10 text-[#003DA5] rounded font-medium">via Temporal</span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Study</label>
          {studiesLoading ? (
            <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-400">Loading studies…</div>
          ) : (
            <select
              value={selectedStudyId}
              onChange={e => handleStudyChange(e.target.value)}
              required
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs text-slate-700 focus:outline-none focus:border-[#003DA5]"
            >
              <option value="">Select a study…</option>
              {(studies ?? []).map(s => (
                <option key={s.id} value={s.id}>{s.name} — {s.protocolNumber}</option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Modality</label>
          <select
            value={modality || modalityOptions[0]}
            onChange={e => setModality(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs text-slate-700 focus:outline-none focus:border-[#003DA5]"
          >
            {modalityOptions.map(m => <option key={m}>{m}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Site</label>
          <select
            value={site}
            onChange={e => setSite(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs text-slate-700 focus:outline-none focus:border-[#003DA5]"
          >
            {SITES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        <div className="md:col-start-4">
          <button
            type="submit"
            disabled={isPending || !selectedStudyId}
            className="w-full px-4 py-2 bg-[#003DA5] text-white text-xs font-bold rounded hover:bg-[#002d7a] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isPending
              ? <><Activity className="w-3 h-3 animate-spin" />Starting…</>
              : <><Zap className="w-3 h-3" />Start Workflow</>}
          </button>
        </div>
      </form>

      {selectedStudy && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-500">
          <span><span className="font-semibold text-slate-700">Phase:</span> {selectedStudy.phase}</span>
          <span><span className="font-semibold text-slate-700">Area:</span> {selectedStudy.therapeuticArea}</span>
          <span><span className="font-semibold text-slate-700">Sites:</span> {selectedStudy.siteCount}</span>
          <span><span className="font-semibold text-slate-700">Vendor:</span> {selectedStudy.vendorName ?? "—"}</span>
          <span><span className="font-semibold text-slate-700">Readiness:</span> {selectedStudy.readinessScore}%</span>
        </div>
      )}
    </div>
  );
}

// ── Main page ───���─────────────────────────────────────────────────────────────

export default function Ingestion() {
  const [showTrigger, setShowTrigger] = useState(false);

  const { data: batches } = useListIngestionBatches(undefined, {
    query: {
      queryKey: getListIngestionBatchesQueryKey(),
      refetchInterval: (query) => {
        const hasActive = query.state.data?.some(isActive);
        return hasActive ? 2000 : 10_000;
      },
    },
  });

  const { data: stats } = useGetIngestionPipelineStats({
    query: {
      queryKey: getGetIngestionPipelineStatsQueryKey(),
      refetchInterval: () => (batches?.some(isActive) ? 2000 : 30_000),
    },
  });

  const { data: jobs } = useListIngestionJobs({
    query: {
      queryKey: getListIngestionJobsQueryKey(),
      refetchInterval: () => (batches?.some(isActive) ? 2000 : 10_000),
    },
  });

  // Find the newest in-flight batch to highlight its pipeline stage
  const activeBatch = [...(batches ?? [])].find(isActive);
  const activePipelineStage = activeBatch?.pipelineStage ?? null;

  function stageIsActive(dbStage: string | null) {
    if (!activeBatch || !dbStage) return false;
    return activePipelineStage === dbStage;
  }

  function stageIsDone(index: number) {
    if (!activeBatch) return false;
    const stageOrder = ["dicom_validated", "deidentified", "metadata_scored", "protocol_checked", "clinically_linked", "published"];
    const currentIdx = stageOrder.indexOf(activePipelineStage ?? "");
    const thisStageDbStage = PIPELINE_STAGES[index].dbStage;
    if (!thisStageDbStage) return false;
    return stageOrder.indexOf(thisStageDbStage) < currentIdx;
  }

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">Prospective Imaging Ingestion Hub</p>
            <h1 className="text-2xl font-bold text-slate-900">MONAI-Orchestrated Ingestion Pipeline</h1>
          </div>
          {!showTrigger && (
            <button
              onClick={() => setShowTrigger(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#003DA5] text-white text-xs font-bold rounded hover:bg-[#002d7a] transition-colors mt-1"
            >
              <Plus className="w-3.5 h-3.5" />
              New Ingestion
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-6">

        {/* Trigger panel */}
        {showTrigger && <TriggerPanel onClose={() => setShowTrigger(false)} />}

        {/* Pipeline Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Batches",           value: stats.totalBatches,                    color: "text-slate-900" },
              { label: "Validated / Published",   value: stats.validated + stats.published,     color: "text-emerald-700" },
              { label: "Open Exceptions",         value: stats.exceptions,                      color: "text-red-700" },
              { label: "Avg Processing Time",     value: `${stats.avgProcessingHours}h`,        color: "text-[#003DA5]" },
            ].map((s) => (
              <div key={s.label} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">{s.label}</p>
                <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Pipeline Diagram — highlights active stage */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <p className="text-sm font-bold text-slate-700">Temporal-Orchestrated Ingestion Pipeline</p>
            <span className="px-2 py-0.5 text-xs bg-blue-50 text-blue-600 border border-blue-200 rounded">Production-Ready Pattern</span>
            {activeBatch && (
              <span className="flex items-center gap-1 px-2 py-0.5 text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded">
                <Activity className="w-3 h-3 animate-pulse" />
                Batch #{activeBatch.id} in progress
              </span>
            )}
          </div>
          <div className="flex items-center gap-0 overflow-x-auto pb-2">
            {PIPELINE_STAGES.map((stage, i) => {
              const active = stageIsActive(stage.dbStage);
              const done = stageIsDone(i);
              return (
                <div key={stage.id} className="flex items-center flex-shrink-0">
                  <div className={`relative border rounded-lg p-3 w-36 text-center transition-all duration-500 ${
                    active
                      ? "bg-[#003DA5] border-[#003DA5] shadow-lg shadow-[#003DA5]/20 scale-105"
                      : done
                      ? "bg-emerald-50 border-emerald-300"
                      : "bg-gradient-to-b from-[#003DA5]/5 to-[#003DA5]/10 border-[#003DA5]/20"
                  }`}>
                    {active && (
                      <span className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-amber-400 animate-pulse" />
                    )}
                    <div className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center mx-auto mb-2 ${
                      active ? "bg-white text-[#003DA5]" : done ? "bg-emerald-500 text-white" : "bg-[#003DA5] text-white"
                    }`}>
                      {done ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
                    </div>
                    <p className={`text-xs font-semibold leading-tight ${active ? "text-white" : "text-slate-700"}`}>{stage.label}</p>
                    <p className={`text-xs mt-1 leading-tight ${active ? "text-blue-100" : "text-slate-400"}`}>{stage.description}</p>
                  </div>
                  {i < PIPELINE_STAGES.length - 1 && (
                    <ArrowRight className={`w-4 h-4 mx-1 flex-shrink-0 ${done ? "text-emerald-400" : "text-slate-300"}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Batches Table */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-700">Ingestion Batches ({batches?.length ?? 0})</h2>
            <div className="flex gap-2">
              {["received", "validated", "exception", "published"].map((s) => (
                <span key={s} className={`px-2 py-0.5 text-xs rounded border ${
                  s === "published"  ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                  s === "exception"  ? "bg-red-50 text-red-700 border-red-200" :
                  s === "validated"  ? "bg-blue-50 text-blue-700 border-blue-200" :
                                       "bg-slate-50 text-slate-600 border-slate-200"
                }`}>
                  {(batches || []).filter((b) => b.status === s).length} {s}
                </span>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Study", "Vendor", "Modality", "Series", "Size", "Received", "DICOM", "De-ID", "Metadata", "Exceptions", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(batches || []).map((batch) => {
                  const active = isActive(batch);
                  return (
                    <tr key={batch.id} className={`transition-colors ${active ? "bg-blue-50/40 hover:bg-blue-50/60" : "hover:bg-slate-50"}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {active && <Activity className="w-3 h-3 text-blue-500 animate-pulse flex-shrink-0" />}
                          <div>
                            <div className="font-semibold text-xs text-slate-800">{batch.studyName}</div>
                            <div className="text-xs text-slate-400">{batch.site}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{batch.vendorName ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs rounded font-semibold">{batch.modality}</span>
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-slate-700">{batch.seriesCount}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{batch.sizeGb.toFixed(1)} GB</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{new Date(batch.receivedAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3"><DicomBadge status={batch.dicomValidation} /></td>
                      <td className="px-4 py-3">
                        {batch.deidentificationStatus === "complete"
                          ? <span className="text-emerald-600 text-xs flex items-center gap-1"><CheckCircle className="w-3 h-3" />Done</span>
                          : batch.deidentificationStatus === "failed"
                          ? <span className="text-red-600 text-xs flex items-center gap-1"><XCircle className="w-3 h-3" />Failed</span>
                          : <span className="text-slate-500 text-xs flex items-center gap-1"><Clock className="w-3 h-3" />{batch.deidentificationStatus}</span>
                        }
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-700 ${
                                batch.metadataCompletenessScore >= 0.9 ? "bg-emerald-500" :
                                batch.metadataCompletenessScore >= 0.7 ? "bg-amber-500" :
                                batch.metadataCompletenessScore > 0    ? "bg-red-500" : "bg-slate-300"
                              }`}
                              style={{ width: `${batch.metadataCompletenessScore * 100}%` }}
                            />
                          </div>
                          <span className="text-xs">{(batch.metadataCompletenessScore * 100).toFixed(0)}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {(batch.exceptions ?? []).length > 0
                          ? <span className="text-xs text-red-600 font-medium">{batch.exceptions!.length} issue{batch.exceptions!.length > 1 ? "s" : ""}</span>
                          : <span className="text-xs text-emerald-600">None</span>
                        }
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={batch.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Job Event Log */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-700">Temporal Activity Log</h2>
            {batches?.some(isActive) && (
              <span className="flex items-center gap-1.5 text-xs text-blue-600 font-medium">
                <Activity className="w-3 h-3 animate-pulse" />
                Live — updating every 2s
              </span>
            )}
          </div>
          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {(jobs || []).map((job) => (
              <div key={job.id} className={`px-6 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors ${
                job.status === "running" ? "bg-blue-50/30" : ""
              }`}>
                <JobStatusIcon status={job.status} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">{job.stage}</span>
                    <span className="text-xs text-slate-400">Batch #{job.batchId}</span>
                    {job.durationSeconds != null && (
                      <span className="text-xs text-slate-400">{job.durationSeconds.toFixed(1)}s</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{job.message}</p>
                </div>
                <span className="text-xs text-slate-400 flex-shrink-0">{new Date(job.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
            {(jobs || []).length === 0 && (
              <div className="px-6 py-8 text-center text-sm text-slate-400">
                No activity yet — trigger a new ingestion to see the workflow run live.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
