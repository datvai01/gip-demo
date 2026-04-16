import { useListAiModels, useGetAiFactorySummary, useListAllAiRuns } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Zap, CheckCircle, Clock, XCircle } from "lucide-react";

const PHASES = [
  { id: "data-prep", label: "1. Data Preparation", desc: "FAIR dataset curation, versioning" },
  { id: "model-dev", label: "2. Model Development", desc: "MONAI Train / PyTorch / custom" },
  { id: "validation", label: "3. Analytical Validation", desc: "Performance on hold-out / external" },
  { id: "governance-review", label: "4. Governance Review", desc: "Safety, bias, explainability audit" },
  { id: "deployment", label: "5. Deployment", desc: "MONAI Deploy / inference service" },
  { id: "monitoring", label: "6. Performance Monitoring", desc: "Drift detection, real-world data" },
];

function ModelStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    deployment: "bg-emerald-50 text-emerald-700 border-emerald-200",
    monitoring: "bg-emerald-50 text-emerald-600 border-emerald-200",
    validation: "bg-blue-50 text-blue-700 border-blue-200",
    approval: "bg-indigo-50 text-indigo-700 border-indigo-200",
    training: "bg-purple-50 text-purple-600 border-purple-200",
    annotation: "bg-violet-50 text-violet-600 border-violet-200",
    "data-prep": "bg-slate-50 text-slate-600 border-slate-300",
    deployed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "in-validation": "bg-blue-50 text-blue-700 border-blue-200",
    "in-development": "bg-purple-50 text-purple-600 border-purple-200",
  };
  const labels: Record<string, string> = {
    deployment: "Deployment",
    monitoring: "Monitoring",
    validation: "Validation",
    approval: "Approval",
    training: "Training",
    annotation: "Annotation",
    "data-prep": "Data Prep",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${map[status] || "bg-slate-50 text-slate-500 border-slate-200"}`}>
      {labels[status] || status}
    </span>
  );
}

function RunStatusIcon({ status }: { status: string }) {
  if (status === "complete") return <CheckCircle className="w-4 h-4 text-emerald-500" />;
  if (status === "failed") return <XCircle className="w-4 h-4 text-red-500" />;
  if (status === "running") return <Zap className="w-4 h-4 text-blue-500 animate-pulse" />;
  return <Clock className="w-4 h-4 text-slate-400" />;
}

export default function AiFactory() {
  const { data: models } = useListAiModels();
  const { data: runs } = useListAllAiRuns();
  const { data: summary } = useGetAiFactorySummary();

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">AI Model Factory — MONAI Platform</p>
          <h1 className="text-2xl font-bold text-slate-900">Imaging AI Development & Validation Lifecycle</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* Summary KPIs */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: "Total Models", value: summary.totalModels, color: "text-slate-900" },
              { label: "In Development", value: summary.inDevelopment, color: "text-purple-700" },
              { label: "In Validation", value: summary.inValidation, color: "text-blue-700" },
              { label: "Deployed", value: summary.deployed, color: "text-emerald-700" },
              { label: "Training Runs (30d)", value: summary.trainingRunsLast30d, color: "text-[#003DA5]" },
            ].map((s) => (
              <div key={s.label} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">{s.label}</p>
                <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* AI Pipeline Stages */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
          <p className="text-sm font-bold text-slate-700 mb-4">MONAI-Powered AI Model Lifecycle</p>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {PHASES.map((phase, i) => (
              <div key={phase.id} className="relative bg-gradient-to-b from-[#003DA5]/5 to-[#003DA5]/10 border border-[#003DA5]/20 rounded-lg p-3">
                <div className="w-6 h-6 rounded-full bg-[#003DA5] text-white text-xs font-bold flex items-center justify-center mb-2">{i + 1}</div>
                <p className="text-xs font-bold text-slate-700 mb-1">{phase.label}</p>
                <p className="text-xs text-slate-500 leading-tight">{phase.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Models Table */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-700">Model Registry ({models?.length ?? 0})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Model", "Use Case / Purpose", "Architecture", "Modality", "Version", "Performance", "Validation", "Stage"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(models || []).map((model) => {
                  const metrics = model.performanceMetrics as Record<string, number> | null;
                  const diceScore = metrics?.diceScore;
                  return (
                    <tr key={model.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800 text-sm">{model.name}</div>
                        <div className="text-xs text-slate-400">{model.description?.slice(0, 60)}…</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <div>{model.useCase}</div>
                        <div className="text-slate-400">{model.modelPurpose}</div>
                      </td>
                      <td className="px-4 py-3"><span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded font-mono">{model.architectureType || "—"}</span></td>
                      <td className="px-4 py-3"><span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs rounded font-semibold">{model.modality}</span></td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">v{model.version}</td>
                      <td className="px-4 py-3">
                        {diceScore != null ? (
                          <div>
                            <div className="text-xs font-bold text-slate-800">{diceScore.toFixed(3)}</div>
                            <div className="text-xs text-slate-400">Dice Score</div>
                          </div>
                        ) : <span className="text-xs text-slate-400">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 text-xs border rounded ${model.validationStatus === "validated" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : model.validationStatus === "in-progress" ? "bg-blue-50 text-blue-600 border-blue-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
                          {model.validationStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3"><ModelStatusBadge status={model.stage} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Performance Chart */}
        {(models || []).some(m => (m.performanceMetrics as Record<string, number> | null)?.diceScore) && (
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
            <p className="text-sm font-bold text-slate-700 mb-4">Model Dice Score Performance</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={(models || [])
                  .filter(m => (m.performanceMetrics as Record<string, number> | null)?.diceScore)
                  .map(m => ({
                    name: m.name.length > 25 ? m.name.slice(0, 25) + "…" : m.name,
                    value: (m.performanceMetrics as Record<string, number>).diceScore,
                  }))}
                layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 1]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} width={175} />
                <Tooltip contentStyle={{ fontSize: 12 }} formatter={(v: number) => [v.toFixed(3), "Dice Score"]} />
                <Bar dataKey="value" fill="#003DA5" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Training Runs */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-700">Recent Training & Inference Runs</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["", "Run #", "Model ID", "Dataset ID", "Started", "Duration", "Output Summary", "Review", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(runs || []).slice(0, 20).map((run) => (
                  <tr key={run.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3"><RunStatusIcon status={run.status} /></td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">#{run.id}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{run.modelId}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{run.datasetId}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{new Date(run.startedAt).toLocaleString()}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {run.durationSeconds != null ? `${(run.durationSeconds / 60).toFixed(0)}m ${(run.durationSeconds % 60).toFixed(0)}s` : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">{run.outputSummary ?? "—"}</td>
                    <td className="px-4 py-3">
                      {run.requiresHumanReview
                        ? <span className={`px-1.5 py-0.5 text-xs border rounded ${run.humanReviewStatus === "pending" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                            {run.humanReviewStatus}
                          </span>
                        : <span className="text-slate-400 text-xs">N/A</span>
                      }
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs border rounded font-semibold ${
                        run.status === "complete" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                        run.status === "failed" ? "bg-red-50 text-red-700 border-red-200" :
                        run.status === "running" ? "bg-blue-50 text-blue-700 border-blue-200" :
                        "bg-slate-50 text-slate-500 border-slate-200"
                      }`}>{run.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
