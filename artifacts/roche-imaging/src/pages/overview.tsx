import { useGetDashboardKpis, useGetDashboardTrends, useGetDashboardAlerts } from "@workspace/api-client-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { AlertTriangle, CheckCircle, Clock, Database, TrendingUp, Zap, Activity, Shield } from "lucide-react";

function KpiCard({ title, value, unit, change, icon: Icon, accent }: {
  title: string; value: string | number; unit?: string; change?: number; icon: React.ElementType; accent?: string;
}) {
  const isPositive = change !== undefined ? change >= 0 : null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{title}</p>
          <div className="mt-2 flex items-baseline gap-1">
            <span className={`text-3xl font-bold ${accent || "text-slate-900"}`}>{value}</span>
            {unit && <span className="text-sm text-slate-500 ml-1">{unit}</span>}
          </div>
          {change !== undefined && (
            <p className={`text-xs mt-1 font-medium ${isPositive ? "text-emerald-600" : "text-red-600"}`}>
              {isPositive ? "+" : ""}{change}{typeof change === "number" && change % 1 !== 0 ? "%" : ""} vs last period
            </p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${accent ? "bg-blue-50" : "bg-slate-100"}`}>
          <Icon className={`w-5 h-5 ${accent || "text-slate-600"}`} />
        </div>
      </div>
    </div>
  );
}

const severityConfig: Record<string, { color: string; bg: string; icon: React.ElementType }> = {
  critical: { color: "text-red-700", bg: "bg-red-50 border-red-200", icon: AlertTriangle },
  high: { color: "text-orange-700", bg: "bg-orange-50 border-orange-200", icon: AlertTriangle },
  medium: { color: "text-amber-700", bg: "bg-amber-50 border-amber-200", icon: Clock },
  low: { color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: CheckCircle },
};

export default function Overview() {
  const { data: kpis, isLoading: kpisLoading } = useGetDashboardKpis();
  const { data: trends, isLoading: trendsLoading } = useGetDashboardTrends();
  const { data: alerts } = useGetDashboardAlerts();

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-[#003DA5] to-[#0050CC] text-white px-8 py-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-blue-200">Executive Command Center</span>
            <span className="w-1 h-1 bg-blue-300 rounded-full"></span>
            <span className="text-xs text-blue-200">Live Platform View</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            From Retrospective Imaging to Real-Time Clinical Intelligence
          </h1>
          <p className="text-blue-100 text-sm max-w-2xl">
            Roche Imaging Intelligence Platform — unified, governed, prospective imaging data ecosystem powering precision medicine at scale.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* KPI Grid */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Platform KPIs</h2>
          {kpisLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-lg p-5 animate-pulse h-28" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KpiCard title="Studies Onboarded" value={kpis?.studiesOnboarded ?? 0} icon={Database} change={kpis?.studiesOnboardedChange} />
              <KpiCard title="Datasets Ingested (7d)" value={kpis?.datasetsIngestedThisWeek ?? 0} icon={Activity} change={kpis?.datasetsChange} />
              <KpiCard title="Prospective Ingestion" value={kpis?.prospectiveIngestionPct ?? 0} unit="%" icon={TrendingUp} change={kpis?.prospectiveChange} accent="text-[#003DA5]" />
              <KpiCard title="Metadata Completeness" value={kpis?.metadataCompletenessPct ?? 0} unit="%" icon={CheckCircle} change={kpis?.metadataChange} />
              <KpiCard title="AI Models in Validation" value={kpis?.aiModelsInValidation ?? 0} icon={Zap} accent="text-[#003DA5]" />
              <KpiCard title="Open Quality Exceptions" value={kpis?.dataQualityExceptions ?? 0} icon={AlertTriangle} accent="text-red-600" />
              <KpiCard title="Avg Turnaround (acq to avail)" value={kpis?.avgTurnaroundHours?.toFixed(1) ?? "—"} unit="hrs" icon={Clock} />
              <KpiCard title="Platform Compliance" value="87.4" unit="%" icon={Shield} accent="text-emerald-600" />
            </div>
          )}
        </section>

        {/* Trend Charts */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Operational Trends</h2>
          {trendsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-lg p-5 animate-pulse h-56" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-700 mb-4">Ingestion Latency (hours: acquisition to platform)</p>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={trends?.ingestionLatency}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="value" stroke="#003DA5" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-700 mb-4">Data Quality Score (0–100)</p>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={trends?.dataQualityScore}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="value" stroke="#059669" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-700 mb-4">Vendor Compliance Score (%)</p>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={trends?.vendorCompliance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis domain={[70, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="value" stroke="#7c3aed" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-700 mb-4">Study Activations (per month)</p>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={trends?.studyActivations}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Bar dataKey="value" fill="#003DA5" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>

        {/* Executive Alerts */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Executive Alerts & Risks</h2>
          <div className="space-y-3">
            {(alerts || []).map((alert) => {
              const cfg = severityConfig[alert.severity] || severityConfig.low;
              const Icon = cfg.icon;
              return (
                <div key={alert.id} className={`border rounded-lg p-4 flex items-start gap-3 ${cfg.bg}`}>
                  <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${cfg.color}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-bold uppercase tracking-wide ${cfg.color}`}>{alert.severity}</span>
                      <span className="text-xs text-slate-400">&middot;</span>
                      <span className="text-xs text-slate-500">{alert.category}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{alert.title}</p>
                    <p className="text-sm text-slate-600 mt-0.5">{alert.description}</p>
                  </div>
                  <span className="text-xs text-slate-400 whitespace-nowrap ml-4">
                    {new Date(alert.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Footer disclaimer */}
        <div className="pb-6 text-center text-xs text-slate-400">
          Illustrative prototype for solution demonstration only. Not for diagnosis, treatment, or clinical decision-making.
        </div>
      </div>
    </div>
  );
}
