import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, Radar } from "recharts";

const VALUE_PILLARS = [
  {
    id: "speed",
    title: "Speed to Insight",
    metric: "70%",
    label: "Faster Study Activation",
    before: "12–18 weeks manual data setup",
    after: "3–5 weeks with IIP onboarding",
    color: "border-blue-500 bg-blue-50",
    accentColor: "text-blue-700",
  },
  {
    id: "quality",
    title: "Data Quality & Integrity",
    metric: "95%",
    label: "Metadata Completeness",
    before: "<60% completeness in legacy ingestion",
    after: "≥95% FAIR-compliant metadata at ingestion",
    color: "border-emerald-500 bg-emerald-50",
    accentColor: "text-emerald-700",
  },
  {
    id: "reuse",
    title: "Data Reuse & AI Readiness",
    metric: "4×",
    label: "Dataset Reuse Rate",
    before: "Single-use, study-siloed imaging data",
    after: "Cross-study reuse, AI training library",
    color: "border-purple-500 bg-purple-50",
    accentColor: "text-purple-700",
  },
  {
    id: "cost",
    title: "Operational Cost Reduction",
    metric: "~40%",
    label: "Reduction in Data Ops FTE",
    before: "Manual DICOM review, vendor liaison, re-work",
    after: "Automated pipeline, exception-driven workflows",
    color: "border-amber-500 bg-amber-50",
    accentColor: "text-amber-700",
  },
  {
    id: "compliance",
    title: "Regulatory Compliance",
    metric: "87.4%",
    label: "Overall Compliance Score",
    before: "Manual audit trail; inconsistent across studies",
    after: "Automated, immutable audit log; 21 CFR Pt 11",
    color: "border-rose-500 bg-rose-50",
    accentColor: "text-rose-700",
  },
  {
    id: "ai",
    title: "AI Time-to-Value",
    metric: "60%",
    label: "Faster AI Model Delivery",
    before: "12–24 months from data to model deployment",
    after: "4–8 months with MONAI + FAIR data pipeline",
    color: "border-indigo-500 bg-indigo-50",
    accentColor: "text-indigo-700",
  },
];

const TIME_SAVINGS = [
  { activity: "Study Data Setup", before: 14, after: 4, unit: "weeks" },
  { activity: "Vendor Data Reconciliation", before: 8, after: 2, unit: "weeks" },
  { activity: "DICOM Validation", before: 3, after: 0.5, unit: "weeks" },
  { activity: "Metadata Harmonization", before: 5, after: 1, unit: "weeks" },
  { activity: "Clinical Data Linkage", before: 4, after: 0.5, unit: "weeks" },
  { activity: "AI Model Training (data prep)", before: 10, after: 3, unit: "weeks" },
];

const RADAR_DATA = [
  { subject: "Data Quality", before: 52, after: 95 },
  { subject: "Speed to Insight", before: 30, after: 85 },
  { subject: "Regulatory Compliance", before: 60, after: 87 },
  { subject: "AI Readiness", before: 20, after: 82 },
  { subject: "Data Reuse", before: 15, after: 75 },
  { subject: "Cost Efficiency", before: 45, after: 78 },
];

const ROI_TIMELINE = [
  { year: "Year 1", investment: -5.2, cumulativeValue: -2.1 },
  { year: "Year 2", investment: -2.0, cumulativeValue: 3.8 },
  { year: "Year 3", investment: -1.5, cumulativeValue: 12.4 },
  { year: "Year 4", investment: -1.5, cumulativeValue: 22.6 },
  { year: "Year 5", investment: -1.5, cumulativeValue: 35.0 },
];

export default function BusinessValue() {
  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-[#003DA5] to-[#0050CC] text-white px-8 py-10">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-2">Business Case & Strategic Value</p>
          <h1 className="text-3xl font-bold tracking-tight mb-3">
            Quantified Value Delivered by the Imaging Intelligence Platform
          </h1>
          <p className="text-blue-100 text-sm max-w-3xl">
            Transforming fragmented, retrospective, single-use imaging data into a governed, FAIR, AI-ready enterprise asset — accelerating Roche's precision medicine ambition.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-10">
        {/* Value Pillars */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Six Strategic Value Pillars</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {VALUE_PILLARS.map((p) => (
              <div key={p.id} className={`border-l-4 rounded-lg p-5 shadow-sm ${p.color}`}>
                <div className={`text-3xl font-black mb-1 ${p.accentColor}`}>{p.metric}</div>
                <div className="text-sm font-bold text-slate-800 mb-3">{p.label}</div>
                <div className="space-y-2">
                  <div className="bg-white/60 rounded px-2 py-1.5">
                    <span className="text-xs font-semibold text-red-600 mr-1">Before:</span>
                    <span className="text-xs text-slate-700">{p.before}</span>
                  </div>
                  <div className="bg-white/60 rounded px-2 py-1.5">
                    <span className="text-xs font-semibold text-emerald-600 mr-1">After:</span>
                    <span className="text-xs text-slate-700">{p.after}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Time Savings Chart */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
            <h2 className="text-sm font-bold text-slate-700 mb-4">Time Savings: Before vs After (weeks)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={TIME_SAVINGS} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis type="category" dataKey="activity" tick={{ fontSize: 10, fill: "#64748b" }} width={175} />
                <Tooltip contentStyle={{ fontSize: 12 }} formatter={(v: number, name: string) => [`${v} wks`, name]} />
                <Bar dataKey="before" name="Before IIP" fill="#C60C30" radius={[0, 3, 3, 0]} />
                <Bar dataKey="after" name="After IIP" fill="#003DA5" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
            <h2 className="text-sm font-bold text-slate-700 mb-4">Capability Maturity: Before vs After</h2>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={RADAR_DATA}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "#64748b" }} />
                <Radar name="Before IIP" dataKey="before" stroke="#C60C30" fill="#C60C30" fillOpacity={0.1} />
                <Radar name="After IIP" dataKey="after" stroke="#003DA5" fill="#003DA5" fillOpacity={0.2} />
                <Tooltip contentStyle={{ fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* ROI Timeline */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
          <h2 className="text-sm font-bold text-slate-700 mb-4">Illustrative 5-Year Cumulative Value (CHF Millions)</h2>
          <div className="bg-amber-50 border border-amber-200 rounded px-3 py-2 text-xs text-amber-800 mb-4">
            Illustrative estimates only — not financial projections. For demonstration purposes.
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={ROI_TIMELINE}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <Tooltip contentStyle={{ fontSize: 12 }} formatter={(v: number) => [`CHF ${v.toFixed(1)}M`]} />
              <Line type="monotone" dataKey="cumulativeValue" name="Cumulative Value" stroke="#003DA5" strokeWidth={2.5} dot={{ fill: "#003DA5", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Strategic Narrative */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Strategic Narrative</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "From Retrospective to Prospective",
                narrative: "Legacy imaging programs rely on retrospective data collection — data arrives months or years after acquisition. IIP enables near-real-time prospective ingestion, closing the 12–18 week gap between imaging and platform availability.",
              },
              {
                title: "From Siloed to Reusable",
                narrative: "Historically, imaging data was locked within individual study silos, unusable for cross-program analysis. IIP's FAIR data layer makes every dataset discoverable and reusable across programs, therapeutic areas, and AI training pipelines.",
              },
              {
                title: "From Manual to AI-Accelerated",
                narrative: "Manual DICOM review, metadata remediation, and data wrangling consumed 60–70% of data science time. IIP's automated pipeline and MONAI integration redirects this effort to high-value analysis and AI model development.",
              },
            ].map((n) => (
              <div key={n.title} className="bg-white border border-slate-200 rounded-lg shadow-sm p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-[#003DA5] rounded-full" />
                  <p className="text-sm font-bold text-slate-800">{n.title}</p>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{n.narrative}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
