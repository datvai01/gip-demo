import { useObservabilitySummary, useObservabilityTraces, useObservabilityServices } from "@workspace/api-client-react";
import { Activity, CheckCircle, AlertTriangle, Clock, Zap, Server } from "lucide-react";

const stepStatus: Record<string, { bar: string; text: string }> = {
  ok: { bar: "bg-emerald-500", text: "text-emerald-700" },
  warning: { bar: "bg-amber-400", text: "text-amber-700" },
  error: { bar: "bg-red-500", text: "text-red-700" },
  skipped: { bar: "bg-slate-200", text: "text-slate-400" },
};

const traceStatusBadge: Record<string, string> = {
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  error: "bg-red-50 text-red-700 border-red-200",
  running: "bg-blue-50 text-blue-700 border-blue-200",
};

function msLabel(ms: number) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`;
}

function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}

export default function Observability() {
  const { data: summary } = useObservabilitySummary();
  const { data: traces } = useObservabilityTraces();
  const { data: services } = useObservabilityServices();

  const s = summary as Record<string, number> | undefined;

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-[#003DA5] to-[#1a56d6] text-white px-8 py-10">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-1">Platform Observability</p>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Distributed Tracing & Service Health</h1>
          <p className="text-blue-100 text-sm max-w-2xl">End-to-end pipeline traces showing each imaging file's journey from vendor upload through de-identification, FAIR scoring, and lakehouse commit.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Traces (24h)", value: s ? s.totalTracesLast24h.toLocaleString() : "—", icon: Activity, color: "text-[#003DA5]" },
            { label: "Success Rate", value: s ? `${s.successRate}%` : "—", icon: CheckCircle, color: "text-emerald-600" },
            { label: "Avg End-to-End", value: s ? msLabel(s.avgEndToEndMs) : "—", icon: Clock, color: "text-amber-600" },
            { label: "P95 Latency", value: s ? msLabel(s.p95EndToEndMs) : "—", icon: Zap, color: "text-purple-600" },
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

        {/* Service Health Table */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Server className="w-4 h-4 text-[#003DA5]" />
            <h2 className="text-sm font-semibold text-slate-800">Service Health Overview</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {["Service", "Uptime", "P50", "P95", "P99", "Error Rate", "Req/min"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {(services as Record<string, unknown>[] | undefined)?.map((svc) => {
                  const errRate = svc.errRate as number;
                  const uptime = svc.uptime as number;
                  return (
                    <tr key={svc.service as string} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-800">{svc.name as string}</td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${uptime >= 99.9 ? "text-emerald-600" : uptime >= 99.5 ? "text-amber-600" : "text-red-600"}`}>{uptime}%</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{msLabel(svc.p50Ms as number)}</td>
                      <td className="px-4 py-3 text-slate-600">{msLabel(svc.p95Ms as number)}</td>
                      <td className="px-4 py-3 text-slate-600">{msLabel(svc.p99Ms as number)}</td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${errRate > 0.2 ? "text-red-600" : errRate > 0.05 ? "text-amber-600" : "text-emerald-600"}`}>{errRate}%</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{svc.requestsPerMin as number}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Distributed Traces */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-800">Recent End-to-End Traces</h2>
          {(traces as Record<string, unknown>[] | undefined)?.map((trace) => {
            const steps = trace.steps as Record<string, unknown>[];
            const maxMs = Math.max(...steps.map((st) => (st.durationMs as number) || 0));
            return (
              <div key={trace.id as string} className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${traceStatusBadge[trace.status as string] ?? traceStatusBadge.completed}`}>{trace.status as string}</span>
                      <span className="text-xs text-slate-500">{relTime(trace.startedAt as string)}</span>
                    </div>
                    <p className="font-mono text-xs text-slate-700 mt-1">{trace.fileId as string}</p>
                    <p className="text-xs text-slate-500">{trace.study as string} · {trace.vendor as string}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-800">{msLabel(trace.totalDurationMs as number)}</p>
                    <p className="text-xs text-slate-400">total duration</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {steps.map((step) => {
                    const cfg = stepStatus[step.status as string] ?? stepStatus.ok;
                    const pct = maxMs > 0 ? Math.max(4, Math.round(((step.durationMs as number) / maxMs) * 100)) : 4;
                    return (
                      <div key={step.name as string} className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 w-36 shrink-0 truncate">{step.name as string}</span>
                        <div className="flex-1 bg-slate-100 rounded-full h-2">
                          <div className={`h-2 rounded-full ${cfg.bar}`} style={{ width: `${step.status === "skipped" ? 4 : pct}%` }} />
                        </div>
                        <span className={`text-xs font-medium w-14 text-right shrink-0 ${cfg.text}`}>
                          {step.status === "skipped" ? "—" : msLabel(step.durationMs as number)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
