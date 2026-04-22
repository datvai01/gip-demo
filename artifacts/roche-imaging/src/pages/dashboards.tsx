import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { Users, FlaskConical, ClipboardList, BarChart2 } from "lucide-react";

const TABS = [
  { id: "clinical", label: "Clinical Teams", icon: Users },
  { id: "regulatory", label: "Regulatory", icon: ClipboardList },
  { id: "datascience", label: "Data Science", icon: FlaskConical },
  { id: "analytics", label: "Analytics & Reporting", icon: BarChart2 },
];

const clinicalKpis = [
  { label: "Active Studies", value: "5", sub: "2 on-track, 2 at-risk, 1 critical" },
  { label: "Subjects Enrolled", value: "864", sub: "+48 this week" },
  { label: "Imaging Completeness", value: "88.3%", sub: "Target: 95%" },
  { label: "Overdue Scans", value: "51", sub: "Across 4 studies" },
];

const timelineData = [
  { week: "W1", received: 120, expected: 140 }, { week: "W2", received: 145, expected: 140 },
  { week: "W3", received: 138, expected: 140 }, { week: "W4", received: 162, expected: 140 },
  { week: "W5", received: 149, expected: 155 }, { week: "W6", received: 178, expected: 155 },
  { week: "W7", received: 165, expected: 160 }, { week: "W8", received: 184, expected: 160 },
];

const subjectsByStudy = [
  { study: "NEURO-115", enrolled: 312, complete: 289 },
  { study: "ONCOLOGY-301", enrolled: 198, complete: 168 },
  { study: "CARDIO-88", enrolled: 88, complete: 72 },
  { study: "RESP-22", enrolled: 156, complete: 124 },
  { study: "IMMUNO-44", enrolled: 44, complete: 44 },
];

const regulatoryKpis = [
  { label: "GxP Readiness", value: "In Progress", sub: "FDA 21 CFR Pt 11: 91.8%" },
  { label: "Audit Trail", value: "Active", sub: "18,420 events logged (24h)" },
  { label: "Overall Compliance", value: "87.4%", sub: "+2.1pp this month" },
  { label: "Open Exceptions", value: "5", sub: "1 critical, 2 high" },
];

const frameworkData = [
  { name: "ICH E6 R3", score: 94.2 }, { name: "FDA 21 CFR Pt 11", score: 91.8 },
  { name: "EU Annex 11", score: 78.5 }, { name: "GDPR", score: 95 },
  { name: "HIPAA", score: 97.2 }, { name: "ISO 27001", score: 82.3 },
];

const dsKpis = [
  { label: "AI-Ready Datasets", value: "8", sub: "of 12 total catalog assets" },
  { label: "Models in Training", value: "2", sub: "MONAI GPU cluster active" },
  { label: "Avg FAIR Score", value: "84.6", sub: "Target: 90" },
  { label: "Notebook Sessions", value: "14", sub: "Active this week" },
];

const modelPerfData = [
  { model: "Lung Nodule Seg", dice: 0.892, auc: 0.941 },
  { model: "Tumour Volume", dice: 0.876, auc: 0.928 },
  { model: "Cardiac EF", dice: 0, auc: 0.851 },
  { model: "MedGemma Core", dice: 0, auc: 0.962 },
];

const analyticsKpis = [
  { label: "Total Images", value: "18,420", sub: "Across all studies" },
  { label: "Data Volume", value: "4.8 TB", sub: "+0.6 TB this month" },
  { label: "Pipeline Efficiency", value: "97.8%", sub: "Success rate (24h)" },
  { label: "Vendor SLA Compliance", value: "91.4%", sub: "3 vendors below target" },
];

const vendorData = [
  { vendor: "IQVIA", onTime: 97, delayed: 3 },
  { vendor: "Covance", onTime: 88, delayed: 12 },
  { vendor: "Medidata", onTime: 84, delayed: 16 },
  { vendor: "LabCorp", onTime: 100, delayed: 0 },
  { vendor: "BioClinica", onTime: 79, delayed: 21 },
];

function KpiCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-[#003DA5]">{value}</p>
      <p className="text-xs text-slate-400 mt-1">{sub}</p>
    </div>
  );
}

function ClinicalTab() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {clinicalKpis.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Weekly Images: Received vs Expected</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="week" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="received" name="Received" stroke="#003DA5" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="expected" name="Expected" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Subject Enrollment by Study</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectsByStudy} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="study" tick={{ fontSize: 10 }} width={90} />
                <Tooltip />
                <Bar dataKey="complete" name="Imaging Complete" fill="#003DA5" radius={[0, 3, 3, 0]} />
                <Bar dataKey="enrolled" name="Enrolled" fill="#e8eef9" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function RegulatoryTab() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {regulatoryKpis.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Regulatory Framework Compliance Scores</h3>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={frameworkData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis domain={[60, 100]} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v: number) => [`${v}%`]} />
              <Bar dataKey="score" name="Score" fill="#003DA5" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
        <strong>Submission Readiness:</strong> NEURO-115 and IMMUNO-44 datasets are packaged and GxP-compliant. ONCOLOGY-301 pending EU Annex 11 gap closure. <span className="font-semibold">Regulatory Submission Packager workflow</span> available in Agentic Workflows.
      </div>
    </div>
  );
}

function DataScienceTab() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {dsKpis.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Model Performance Summary</h3>
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100">
            <tr>
              {["Model", "Dice Score", "AUC", "Status"].map((h) => (
                <th key={h} className="py-2 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {modelPerfData.map((m) => (
              <tr key={m.model}>
                <td className="py-2 font-medium text-slate-800">{m.model}</td>
                <td className="py-2 text-slate-600">{m.dice ? m.dice.toFixed(3) : "N/A"}</td>
                <td className="py-2">
                  <span className={`font-semibold ${m.auc >= 0.93 ? "text-emerald-600" : m.auc >= 0.88 ? "text-blue-600" : "text-amber-600"}`}>{m.auc.toFixed(3)}</span>
                </td>
                <td className="py-2">
                  <span className={`text-xs px-2 py-0.5 rounded border ${m.auc >= 0.93 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                    {m.auc >= 0.93 ? "Deployed" : "Validation"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AnalyticsTab() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {analyticsKpis.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Vendor On-Time Delivery Rate (%)</h3>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={vendorData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="vendor" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v: number) => [`${v}%`]} />
              <Bar dataKey="onTime" name="On Time" fill="#003DA5" radius={[3, 3, 0, 0]} stackId="a" />
              <Bar dataKey="delayed" name="Delayed" fill="#C60C30" radius={[3, 3, 0, 0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

const TAB_CONTENT: Record<string, React.FC> = { clinical: ClinicalTab, regulatory: RegulatoryTab, datascience: DataScienceTab, analytics: AnalyticsTab };

export default function Dashboards() {
  const [active, setActive] = useState("clinical");
  const Content = TAB_CONTENT[active] ?? ClinicalTab;
  const activeTab = TABS.find((t) => t.id === active)!;

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-[#003DA5] to-[#1a56d6] text-white px-8 py-10">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-1">Consumption Layer</p>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Role-Based Dashboards</h1>
          <p className="text-blue-100 text-sm max-w-2xl">Tailored views for each user persona — Clinical Teams, Regulatory, Data Scientists, and Analytics — surfacing the metrics that matter most.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-6">
        {/* Persona tabs */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const isActive = tab.id === active;
            return (
              <button key={tab.id} onClick={() => setActive(tab.id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${isActive ? "bg-[#003DA5] text-white border-[#003DA5]" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}`}>
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="bg-slate-50 rounded-lg p-1.5 border border-slate-200">
          <div className="flex items-center gap-2 px-3 py-2 mb-2">
            <activeTab.icon className="w-4 h-4 text-[#003DA5]" />
            <h2 className="text-sm font-semibold text-slate-700">{activeTab.label} View</h2>
          </div>
          <div className="px-1 pb-1">
            <Content />
          </div>
        </div>
      </div>
    </div>
  );
}
