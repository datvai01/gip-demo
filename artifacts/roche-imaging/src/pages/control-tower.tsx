import { useControlTowerSummary, useControlTowerStudies, useControlTowerModality } from "@workspace/api-client-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { AlertTriangle, CheckCircle, Clock, MapPin, Users, Image } from "lucide-react";

const studyStatusConfig: Record<string, { badge: string; icon: React.ElementType }> = {
  "on-track": { badge: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle },
  "at-risk": { badge: "bg-amber-50 text-amber-700 border-amber-200", icon: AlertTriangle },
  critical: { badge: "bg-red-50 text-red-700 border-red-200", icon: AlertTriangle },
  complete: { badge: "bg-slate-50 text-slate-600 border-slate-200", icon: CheckCircle },
};

const MODALITY_COLORS = ["#003DA5", "#1a56d6", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe"];

function CoverageBar({ pct }: { pct: number }) {
  const color = pct >= 95 ? "bg-emerald-500" : pct >= 85 ? "bg-blue-500" : pct >= 75 ? "bg-amber-400" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-slate-100 rounded-full h-2">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs font-semibold w-10 text-right ${pct >= 95 ? "text-emerald-600" : pct >= 85 ? "text-blue-600" : pct >= 75 ? "text-amber-600" : "text-red-600"}`}>{pct}%</span>
    </div>
  );
}

export default function ControlTower() {
  const { data: summary } = useControlTowerSummary();
  const { data: studies } = useControlTowerStudies();
  const { data: modality } = useControlTowerModality();

  const s = summary as Record<string, number> | undefined;

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-[#003DA5] to-[#1a56d6] text-white px-8 py-10">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-1">Image Control Tower</p>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Cross-Study Imaging Portfolio Overview</h1>
          <p className="text-blue-100 text-sm max-w-2xl">Portfolio-level visibility into imaging coverage, missing timepoints, site compliance, and modality distribution across all active studies.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Overall Coverage", value: s ? `${s.overallCoverage}%` : "—", icon: Image, color: "text-[#003DA5]" },
            { label: "Active Studies", value: s?.activeStudies ?? "—", icon: Clock, color: "text-slate-700" },
            { label: "Missing Timepoints", value: s?.missingTimepoints ?? "—", icon: AlertTriangle, color: "text-amber-600" },
            { label: "Overdue Timepoints", value: s?.overdueTimepoints ?? "—", icon: AlertTriangle, color: "text-red-600" },
          ].map((k) => (
            <div key={k.label} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{k.label}</p>
                <k.icon className={`w-4 h-4 ${k.color}`} />
              </div>
              <p className={`text-2xl font-bold ${k.color}`}>{String(k.value)}</p>
            </div>
          ))}
        </div>

        {/* Alert banners */}
        {s && (s.criticalStudies > 0 || s.atRiskStudies > 0) && (
          <div className="flex gap-3 flex-wrap">
            {s.criticalStudies > 0 && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-sm font-medium text-red-700">
                <AlertTriangle className="w-4 h-4" /> {s.criticalStudies} Critical {s.criticalStudies === 1 ? "Study" : "Studies"} — immediate attention required
              </div>
            )}
            {s.atRiskStudies > 0 && (
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-sm font-medium text-amber-700">
                <AlertTriangle className="w-4 h-4" /> {s.atRiskStudies} {s.atRiskStudies === 1 ? "Study" : "Studies"} at Risk
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Study table */}
          <div className="xl:col-span-2 bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-800">Study Imaging Coverage</h2>
            </div>
            <div className="divide-y divide-slate-50">
              {(studies as Record<string, unknown>[] | undefined)?.map((study) => {
                const cfg = studyStatusConfig[study.status as string] ?? studyStatusConfig["on-track"];
                const StatusIcon = cfg.icon;
                return (
                  <div key={study.id as string} className="px-6 py-4 hover:bg-slate-50/50">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-slate-900">{study.protocol as string}</span>
                          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border ${cfg.badge}`}>
                            <StatusIcon className="w-3 h-3" />{study.status as string}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{study.ta as string} · {study.modality as string} · {study.vendor as string}</p>
                      </div>
                      <div className="flex gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{study.sites as number} sites</span>
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{study.subjects as number} subjects</span>
                      </div>
                    </div>
                    <CoverageBar pct={study.coveragePct as number} />
                    <div className="mt-2 flex gap-4 text-xs text-slate-400">
                      <span>{study.receivedImages as number} / {study.expectedImages as number} images received</span>
                      {(study.missingTimepoints as number) > 0 && <span className="text-amber-600">{study.missingTimepoints as number} missing timepoints</span>}
                      {(study.overdueTimepoints as number) > 0 && <span className="text-red-600">{study.overdueTimepoints as number} overdue</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Modality distribution */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-800 mb-4">Modality Distribution</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={(modality as Record<string, unknown>[] | undefined) ?? []} dataKey="count" nameKey="modality" cx="50%" cy="50%" outerRadius={80} label={({ modality: m, pct }: Record<string, unknown>) => `${m} ${pct}%`} labelLine={false}>
                    {(modality as Record<string, unknown>[] | undefined)?.map((_, i) => (
                      <Cell key={i} fill={MODALITY_COLORS[i % MODALITY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number, name: string) => [`${v} images`, name]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-2">
              {(modality as Record<string, unknown>[] | undefined)?.map((m, i) => (
                <div key={m.modality as string} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: MODALITY_COLORS[i % MODALITY_COLORS.length] }} />
                    <span className="text-slate-700">{m.modality as string}</span>
                  </div>
                  <span className="font-semibold text-slate-600">{(m.count as number).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
