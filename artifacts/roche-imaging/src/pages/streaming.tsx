import { useStreamingSummary, useStreamingTopics, useStreamingThroughput } from "@workspace/api-client-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Activity, Zap, AlertTriangle, CheckCircle, Radio } from "lucide-react";

const statusConfig: Record<string, { color: string; bg: string; dot: string }> = {
  healthy: { color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", dot: "bg-emerald-500" },
  warning: { color: "text-amber-700", bg: "bg-amber-50 border-amber-200", dot: "bg-amber-400" },
  degraded: { color: "text-red-700", bg: "bg-red-50 border-red-200", dot: "bg-red-500" },
};

function fmtNum(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

export default function Streaming() {
  const { data: summary } = useStreamingSummary();
  const { data: topics } = useStreamingTopics();
  const { data: throughput } = useStreamingThroughput();

  const s = summary as Record<string, number> | undefined;

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-[#003DA5] to-[#1a56d6] text-white px-8 py-10">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-1">Real-Time Streaming Ingestion</p>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Kafka / Kinesis Pipeline Monitor</h1>
          <p className="text-blue-100 text-sm max-w-2xl">Live visibility into streaming ingestion throughput, consumer lag, and topic health across all vendor pipelines.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* KPI tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Events / Hour", value: s ? fmtNum(s.totalEventsPerHour) : "—", icon: Zap, accent: "text-[#003DA5]" },
            { label: "Avg Consumer Lag", value: s ? `${s.avgConsumerLagMs} ms` : "—", icon: Activity, accent: "text-amber-600" },
            { label: "Active Topics", value: s?.activeTopics ?? "—", icon: Radio, accent: "text-slate-800" },
            { label: "Platform Uptime", value: s ? `${s.uptime}%` : "—", icon: CheckCircle, accent: "text-emerald-600" },
          ].map((k) => (
            <div key={k.label} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{k.label}</p>
                <k.icon className={`w-4 h-4 ${k.accent}`} />
              </div>
              <p className={`text-2xl font-bold ${k.accent}`}>{k.value}</p>
            </div>
          ))}
        </div>

        {/* Topic health banner */}
        {s && (
          <div className="flex gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2 text-sm font-medium text-emerald-700">
              <CheckCircle className="w-4 h-4" /> {String(s.healthyTopics)} Healthy Topics
            </div>
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-sm font-medium text-amber-700">
              <AlertTriangle className="w-4 h-4" /> {String(s.warningTopics)} Warning
            </div>
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-sm font-medium text-red-700">
              <AlertTriangle className="w-4 h-4" /> {String(s.degradedTopics)} Degraded
            </div>
          </div>
        )}

        {/* Throughput chart */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800 mb-4">24-Hour Event Throughput by Pipeline Stage</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={(throughput as Record<string, unknown>[] | undefined) ?? []} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="hour" tick={{ fontSize: 10 }} interval={3} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={fmtNum} />
                <Tooltip formatter={(v: number) => fmtNum(v)} />
                <Legend />
                <Area type="monotone" dataKey="ingest" name="Raw Ingest" stroke="#003DA5" fill="#e8eef9" strokeWidth={2} />
                <Area type="monotone" dataKey="validated" name="Validated" stroke="#059669" fill="#d1fae5" strokeWidth={2} />
                <Area type="monotone" dataKey="lakehouse" name="Lakehouse Commit" stroke="#7c3aed" fill="#ede9fe" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Topic table */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-800">Active Kafka Topics</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {["Topic", "Vendor", "Partitions", "Events/hr", "Consumer Lag", "Bytes/sec", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {(topics as Record<string, unknown>[] | undefined)?.map((t) => {
                  const cfg = statusConfig[t.status as string] ?? statusConfig.healthy;
                  return (
                    <tr key={t.id as string} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{t.name as string}</td>
                      <td className="px-4 py-3 text-slate-600">{t.vendor as string}</td>
                      <td className="px-4 py-3 text-center text-slate-600">{t.partitions as number}</td>
                      <td className="px-4 py-3 font-semibold text-[#003DA5]">{fmtNum(t.messagesPerHour as number)}</td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${(t.consumerLag as number) > 100 ? "text-red-600" : (t.consumerLag as number) > 30 ? "text-amber-600" : "text-emerald-600"}`}>
                          {t.consumerLag as number} ms
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{fmtNum(t.bytesPerSec as number)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                          {t.status as string}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
