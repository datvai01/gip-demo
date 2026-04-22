import { useQualityChecksSummary, useQualityChecksBatches, useQualityChecksFlagged, useQualityChecksTypes } from "@workspace/api-client-react";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from "recharts";
import { AlertTriangle, CheckCircle, XCircle, ShieldCheck, Zap } from "lucide-react";

const severityConfig: Record<string, { badge: string; icon: React.ElementType }> = {
  critical: { badge: "bg-red-100 text-red-700 border-red-300 font-bold", icon: XCircle },
  high: { badge: "bg-orange-50 text-orange-700 border-orange-200", icon: AlertTriangle },
  medium: { badge: "bg-amber-50 text-amber-700 border-amber-200", icon: AlertTriangle },
  low: { badge: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle },
};

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 90 ? "text-emerald-700 bg-emerald-50 border-emerald-200" : score >= 80 ? "text-blue-700 bg-blue-50 border-blue-200" : score >= 70 ? "text-amber-700 bg-amber-50 border-amber-200" : "text-red-700 bg-red-50 border-red-200";
  return <span className={`text-sm font-bold px-2 py-0.5 rounded border ${color}`}>{score}</span>;
}

export default function QualityChecks() {
  const { data: summary } = useQualityChecksSummary();
  const { data: batches } = useQualityChecksBatches();
  const { data: flagged } = useQualityChecksFlagged();
  const { data: checkTypes } = useQualityChecksTypes();

  const s = summary as Record<string, unknown> | undefined;

  const radarData = (checkTypes as Record<string, unknown>[] | undefined)?.map((c) => ({
    subject: (c.name as string).replace(" Check", "").replace(" (AI)", ""),
    score: c.passRate,
    fullMark: 100,
  })) ?? [];

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-[#003DA5] to-[#1a56d6] text-white px-8 py-10">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-1">AI Quality Checks</p>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Automated Imaging Quality Assurance</h1>
          <p className="text-blue-100 text-sm max-w-2xl">AI-powered checks run on every ingested file — validating DICOM conformance, de-identification, metadata completeness, image quality, and clinical consistency before lakehouse commit.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Files Checked", value: s ? (s.totalFilesChecked as number).toLocaleString() : "—", icon: ShieldCheck, color: "text-[#003DA5]" },
            { label: "Pass Rate", value: s ? `${s.passRate}%` : "—", icon: CheckCircle, color: "text-emerald-600" },
            { label: "Flagged Issues", value: s ? String(s.flaggedCount) : "—", icon: AlertTriangle, color: "text-amber-600" },
            { label: "Avg Quality Score", value: s ? String(s.avgQualityScore) : "—", icon: Zap, color: "text-blue-600" },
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

        {/* Critical alert */}
        {s && (s.criticalIssues as number) > 0 && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-5 py-4">
            <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-800">{s.criticalIssues as number} Critical {s.criticalIssues === 1 ? "Issue" : "Issues"} Detected</p>
              <p className="text-xs text-red-700 mt-0.5">Residual PHI or severe quality failures — files quarantined and Data Steward notified. See flagged issues below.</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Batch table */}
          <div className="xl:col-span-2 bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-800">Recent Quality Check Batches</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    {["Batch", "Study", "Vendor", "Files", "Passed", "Flagged", "Failed", "Score"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {(batches as Record<string, unknown>[] | undefined)?.map((b) => (
                    <tr key={b.id as string} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{b.batchId as string}</td>
                      <td className="px-4 py-3 text-slate-700">{b.study as string}</td>
                      <td className="px-4 py-3 text-slate-500">{b.vendor as string}</td>
                      <td className="px-4 py-3 text-center text-slate-600">{b.files as number}</td>
                      <td className="px-4 py-3 text-center text-emerald-600 font-semibold">{b.passed as number}</td>
                      <td className="px-4 py-3 text-center text-amber-600 font-semibold">{b.flagged as number}</td>
                      <td className="px-4 py-3 text-center text-red-600 font-semibold">{b.failed as number}</td>
                      <td className="px-4 py-3"><ScoreBadge score={b.overallScore as number} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Check type radar */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-800 mb-4">Check Pass Rates</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                  <Radar name="Pass Rate" dataKey="score" stroke="#003DA5" fill="#003DA5" fillOpacity={0.15} />
                  <Tooltip formatter={(v: number) => [`${v}%`, "Pass Rate"]} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-2">
              {(checkTypes as Record<string, unknown>[] | undefined)?.map((c) => (
                <div key={c.name as string} className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 truncate">{c.name as string}</span>
                  <span className={`font-semibold ml-2 ${(c.passRate as number) >= 95 ? "text-emerald-600" : (c.passRate as number) >= 88 ? "text-blue-600" : "text-amber-600"}`}>{c.passRate as number}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Flagged issues */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-800">Flagged & Failed Issues</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {(flagged as Record<string, unknown>[] | undefined)?.map((issue) => {
              const cfg = severityConfig[issue.severity as string] ?? severityConfig.medium;
              const SevIcon = cfg.icon;
              return (
                <div key={issue.id as string} className="px-6 py-4 hover:bg-slate-50/50">
                  <div className="flex flex-wrap items-start gap-3">
                    <SevIcon className={`w-4 h-4 shrink-0 mt-0.5 ${(issue.severity as string) === "critical" ? "text-red-600" : (issue.severity as string) === "high" ? "text-orange-600" : "text-amber-600"}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded border ${cfg.badge}`}>{issue.severity as string}</span>
                        <span className="text-xs text-slate-500 font-medium">{issue.checkType as string}</span>
                        <span className="font-mono text-xs text-slate-400">{issue.batchId as string}</span>
                      </div>
                      <p className="font-mono text-xs text-slate-600 mb-1">{issue.file as string}</p>
                      <p className="text-xs text-slate-700">{issue.message as string}</p>
                      <p className="text-xs text-blue-600 mt-1">Auto-action: {issue.autoAction as string}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
