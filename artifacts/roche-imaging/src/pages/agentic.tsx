import { useAgenticSummary, useAgenticWorkflows, useAgenticExecutions } from "@workspace/api-client-react";
import { Cpu, CheckCircle, AlertTriangle, Clock, Play, Pause, ArrowRight, Zap } from "lucide-react";

const stepTypeColor: Record<string, string> = {
  check: "bg-blue-50 text-blue-700 border-blue-200",
  transform: "bg-purple-50 text-purple-700 border-purple-200",
  evaluate: "bg-amber-50 text-amber-700 border-amber-200",
  conditional: "bg-orange-50 text-orange-700 border-orange-200",
  write: "bg-emerald-50 text-emerald-700 border-emerald-200",
  read: "bg-slate-50 text-slate-600 border-slate-200",
  notify: "bg-pink-50 text-pink-700 border-pink-200",
  compute: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

const execStatusConfig: Record<string, string> = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  running: "bg-blue-50 text-blue-700 border-blue-200",
};

function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function msLabel(ms: number) {
  if (ms >= 60000) return `${Math.round(ms / 60000)}m`;
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${ms}ms`;
}

export default function Agentic() {
  const { data: summary } = useAgenticSummary();
  const { data: workflows } = useAgenticWorkflows();
  const { data: executions } = useAgenticExecutions();

  const s = summary as Record<string, unknown> | undefined;

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-[#003DA5] to-[#1a56d6] text-white px-8 py-10">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-1">Agentic AI Framework</p>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Autonomous Workflow Orchestration</h1>
          <p className="text-blue-100 text-sm max-w-2xl">Define and monitor intelligent multi-step pipelines that trigger automatically — from ingestion through FAIR scoring, model training, and regulatory submission.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Active Workflows", value: String(s?.activeWorkflows ?? "—"), icon: Zap, color: "text-[#003DA5]" },
            { label: "Runs (7d)", value: String(s?.totalRunsLast7d ?? "—"), icon: Play, color: "text-emerald-600" },
            { label: "Avg Success Rate", value: s ? `${s.avgSuccessRate}%` : "—", icon: CheckCircle, color: "text-emerald-600" },
            { label: "Running Now", value: String(s?.runningNow ?? "—"), icon: Cpu, color: "text-blue-600" },
          ].map((k) => (
            <div key={k.label} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{k.label}</p>
                <k.icon className={`w-4 h-4 ${k.color}`} />
              </div>
              <p className={`text-2xl font-bold ${k.color}`}>{k.value}</p>
            </div>
          ))}
        </div>

        {/* Workflow cards */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-800">Workflow Definitions</h2>
          {(workflows as Record<string, unknown>[] | undefined)?.map((wf) => {
            const steps = wf.steps as Record<string, unknown>[];
            return (
              <div key={wf.id as string} className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900 text-sm">{wf.name as string}</h3>
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border ${wf.status === "active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
                        {wf.status === "active" ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                        {wf.status as string}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1"><Clock className="w-3 h-3" />Trigger: {wf.trigger as string}</p>
                  </div>
                  <div className="flex gap-4 text-xs text-slate-500">
                    <span>{wf.runsLast7d as number} runs (7d)</span>
                    <span className={`font-semibold ${(wf.successRate as number) >= 95 ? "text-emerald-600" : (wf.successRate as number) >= 80 ? "text-amber-600" : "text-red-600"}`}>{wf.successRate as number}% success</span>
                    <span>Avg {msLabel(wf.avgDurationMs as number)}</span>
                    <span>Last {relTime(wf.lastRun as string)}</span>
                  </div>
                </div>

                {/* Steps flow */}
                <div className="flex flex-wrap items-center gap-1">
                  {steps.map((step, i) => (
                    <div key={step.order as number} className="flex items-center gap-1">
                      <div className="flex flex-col items-center gap-0.5">
                        <span className={`text-xs px-2 py-1 rounded border font-medium ${stepTypeColor[step.type as string] ?? stepTypeColor.check}`}>
                          {step.name as string}
                        </span>
                        <span className="text-xs text-slate-400">{step.service as string}</span>
                      </div>
                      {i < steps.length - 1 && <ArrowRight className="w-3 h-3 text-slate-300 shrink-0" />}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent executions */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-800">Recent Execution History</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {(executions as Record<string, unknown>[] | undefined)?.map((ex) => (
              <div key={ex.id as string} className="px-6 py-3 flex flex-wrap items-center gap-3 hover:bg-slate-50/50">
                <span className={`text-xs font-medium px-2 py-0.5 rounded border ${execStatusConfig[ex.status as string] ?? execStatusConfig.success}`}>
                  {ex.status as string}
                </span>
                <span className="text-sm text-slate-700 flex-1 min-w-0 truncate">{ex.workflowName as string}</span>
                <span className="text-xs text-slate-400">{relTime(ex.startedAt as string)}</span>
                <span className="text-xs text-slate-500">{msLabel(ex.durationMs as number)}</span>
                {(ex.filesProcessed as number | null) != null && (
                  <span className="text-xs text-slate-400">{ex.filesProcessed as number} files</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
