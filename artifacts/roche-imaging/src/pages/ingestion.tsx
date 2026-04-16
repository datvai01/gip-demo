import { useListIngestionBatches, useGetIngestionPipelineStats, useListIngestionJobs } from "@workspace/api-client-react";
import { CheckCircle, XCircle, Clock, AlertTriangle, ArrowRight, Activity } from "lucide-react";

const PIPELINE_STAGES = [
  { id: "secure-upload", label: "Secure Upload / API Intake", description: "SFTP / API gateway secure transfer" },
  { id: "dicom-validation", label: "DICOM Validation", description: "Conformance & SOP class checks" },
  { id: "deidentification", label: "De-identification", description: "PHI removal per Roche DI-Profile" },
  { id: "metadata-harmonization", label: "Metadata Harmonization", description: "CDISC CDASH mapping + FAIR" },
  { id: "protocol-compliance", label: "Protocol Compliance", description: "Acquisition parameter verification" },
  { id: "clinical-linkage", label: "Clinical / Biomarker Linkage", description: "EDC bridge + USUBJID mapping" },
  { id: "storage", label: "Imaging Lakehouse Storage", description: "Object store + metadata layer" },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    published: "bg-emerald-50 text-emerald-700 border-emerald-200",
    validated: "bg-blue-50 text-blue-700 border-blue-200",
    validating: "bg-blue-50 text-blue-500 border-blue-200",
    received: "bg-slate-50 text-slate-600 border-slate-200",
    exception: "bg-red-50 text-red-700 border-red-200",
    "routed-for-review": "bg-amber-50 text-amber-700 border-amber-200",
    deidentifying: "bg-purple-50 text-purple-600 border-purple-200",
    harmonizing: "bg-indigo-50 text-indigo-600 border-indigo-200",
  };
  const label = status === "routed-for-review" ? "Review" : status.charAt(0).toUpperCase() + status.slice(1);
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${map[status] || "bg-slate-50 text-slate-500 border-slate-200"}`}>{label}</span>;
}

function DicomBadge({ status }: { status: string }) {
  if (status === "pass") return <span className="flex items-center gap-1 text-emerald-600 text-xs"><CheckCircle className="w-3 h-3" />PASS</span>;
  if (status === "fail") return <span className="flex items-center gap-1 text-red-600 text-xs"><XCircle className="w-3 h-3" />FAIL</span>;
  if (status === "warning") return <span className="flex items-center gap-1 text-amber-600 text-xs"><AlertTriangle className="w-3 h-3" />WARN</span>;
  return <span className="flex items-center gap-1 text-slate-500 text-xs"><Clock className="w-3 h-3" />Pending</span>;
}

function JobStatusIcon({ status }: { status: string }) {
  if (status === "complete") return <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />;
  if (status === "failed") return <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />;
  if (status === "running") return <Activity className="w-4 h-4 text-blue-500 flex-shrink-0 animate-pulse" />;
  return <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />;
}

export default function Ingestion() {
  const { data: batches } = useListIngestionBatches();
  const { data: stats } = useGetIngestionPipelineStats();
  const { data: jobs } = useListIngestionJobs();

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">Prospective Imaging Ingestion Hub</p>
          <h1 className="text-2xl font-bold text-slate-900">MONAI-Orchestrated Ingestion Pipeline</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* Pipeline Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Batches", value: stats.totalBatches, color: "text-slate-900" },
              { label: "Validated / Published", value: stats.validated + stats.published, color: "text-emerald-700" },
              { label: "Open Exceptions", value: stats.exceptions, color: "text-red-700" },
              { label: "Avg Processing Time", value: `${stats.avgProcessingHours}h`, color: "text-[#003DA5]" },
            ].map((s) => (
              <div key={s.label} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">{s.label}</p>
                <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Pipeline Diagram */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <p className="text-sm font-bold text-slate-700">MONAI-Orchestrated Ingestion Pipeline</p>
            <span className="px-2 py-0.5 text-xs bg-blue-50 text-blue-600 border border-blue-200 rounded">Production-Ready Pattern</span>
          </div>
          <div className="flex items-center gap-0 overflow-x-auto pb-2">
            {PIPELINE_STAGES.map((stage, i) => (
              <div key={stage.id} className="flex items-center flex-shrink-0">
                <div className="bg-gradient-to-b from-[#003DA5]/5 to-[#003DA5]/10 border border-[#003DA5]/20 rounded-lg p-3 w-36 text-center">
                  <div className="w-6 h-6 rounded-full bg-[#003DA5] text-white text-xs font-bold flex items-center justify-center mx-auto mb-2">{i + 1}</div>
                  <p className="text-xs font-semibold text-slate-700 leading-tight">{stage.label}</p>
                  <p className="text-xs text-slate-400 mt-1 leading-tight">{stage.description}</p>
                </div>
                {i < PIPELINE_STAGES.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-slate-400 mx-1 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Batches Table */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-700">Ingestion Batches ({batches?.length ?? 0})</h2>
            <div className="flex gap-2">
              {["received", "validated", "exception", "published"].map((s) => (
                <span key={s} className={`px-2 py-0.5 text-xs rounded border ${s === "published" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : s === "exception" ? "bg-red-50 text-red-700 border-red-200" : s === "validated" ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-slate-50 text-slate-600 border-slate-200"}`}>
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
                {(batches || []).map((batch) => (
                  <tr key={batch.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-xs text-slate-800">{batch.studyName}</div>
                      <div className="text-xs text-slate-400">{batch.site}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{batch.vendorName}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs rounded font-semibold">{batch.modality}</span></td>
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
                          <div className={`h-full rounded-full ${batch.metadataCompletenessScore >= 90 ? "bg-emerald-500" : batch.metadataCompletenessScore >= 70 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${batch.metadataCompletenessScore}%` }} />
                        </div>
                        <span className="text-xs">{batch.metadataCompletenessScore.toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {(batch.exceptions || []).length > 0
                        ? <span className="text-xs text-red-600 font-medium">{batch.exceptions.length} issue{batch.exceptions.length > 1 ? "s" : ""}</span>
                        : <span className="text-xs text-emerald-600">None</span>
                      }
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={batch.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Job Event Log */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-700">MONAI Pipeline Event Log</h2>
          </div>
          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {(jobs || []).map((job) => (
              <div key={job.id} className="px-6 py-3 flex items-start gap-3 hover:bg-slate-50">
                <JobStatusIcon status={job.status} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">{job.stage}</span>
                    <span className="text-xs text-slate-400">Batch #{job.batchId}</span>
                    {job.durationSeconds && <span className="text-xs text-slate-400">{job.durationSeconds.toFixed(0)}s</span>}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{job.message}</p>
                </div>
                <span className="text-xs text-slate-400 flex-shrink-0">{new Date(job.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
