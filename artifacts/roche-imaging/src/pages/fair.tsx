import { useGetDatasetFairQuality, useListDatasets } from "@workspace/api-client-react";
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from "recharts";
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";

function FairGauge({ score, label, color }: { score: number; label: string; color: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm text-center">
      <div className="relative w-24 h-24 mx-auto">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="80%" barSize={8} data={[{ value: score, fill: color }]} startAngle={90} endAngle={-270}>
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar background dataKey="value" cornerRadius={4} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold text-slate-800">{score}%</span>
        </div>
      </div>
      <p className="text-xs font-semibold text-slate-600 mt-2">{label}</p>
    </div>
  );
}

const BEFORE_AFTER = [
  {
    field: "Patient Identifier (USUBJID)",
    before: "Free-text subject code (e.g. 'PID-10284')",
    after: "CDISC CDASH USUBJID: 'RO204-001-US-003'",
    status: "normalized",
  },
  {
    field: "Acquisition Protocol Version",
    before: "Missing — not captured in DICOM header",
    after: "Protocol v2.3 mapped from site schedule of events",
    status: "enriched",
  },
  {
    field: "Study Timepoint",
    before: "'Visit 3' (free text, non-standard)",
    after: "VISITNUM: 3, VISIT: 'Week 12', EPOCH: 'Treatment'",
    status: "normalized",
  },
  {
    field: "Imaging Modality",
    before: "CT (non-standard abbreviation)",
    after: "SNOMED CT: 77477000 | DICOM: CT | CDISC: CTMODALITY",
    status: "mapped",
  },
  {
    field: "De-identification Method",
    before: "Not documented",
    after: "Roche DI-Profile v3.1, DICOM PS3.15 compliant",
    status: "enriched",
  },
  {
    field: "Series UID Linkage",
    before: "DICOM Study Instance UID unlinked to clinical record",
    after: "Linked via EDC bridge: USUBJID ↔ Study Instance UID",
    status: "linked",
  },
];

const statusConfig: Record<string, { color: string; bg: string }> = {
  normalized: { color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
  enriched: { color: "text-purple-700", bg: "bg-purple-50 border-purple-200" },
  mapped: { color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
  linked: { color: "text-teal-700", bg: "bg-teal-50 border-teal-200" },
};

export default function Fair() {
  const { data: fairQuality } = useGetDatasetFairQuality();
  const { data: datasets } = useListDatasets();

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">FAIR Data Standardization Layer</p>
          <h1 className="text-2xl font-bold text-slate-900">FAIR Compliance & Metadata Normalization</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* FAIR Scores */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500">FAIR Quality Scores</h2>
            <span className="px-2 py-0.5 text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded">Prototype</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="col-span-1 md:col-span-1">
              <FairGauge score={fairQuality?.overallScore ?? 0} label="Overall FAIR" color="#003DA5" />
            </div>
            <FairGauge score={fairQuality?.findableScore ?? 0} label="Findable" color="#0284c7" />
            <FairGauge score={fairQuality?.accessibleScore ?? 0} label="Accessible" color="#059669" />
            <FairGauge score={fairQuality?.interoperableScore ?? 0} label="Interoperable" color="#7c3aed" />
            <FairGauge score={fairQuality?.reusableScore ?? 0} label="Reusable" color="#ea580c" />
          </div>
        </section>

        {/* Before / After Panel */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Before vs After Standardization</h2>
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="grid grid-cols-3 bg-slate-50 border-b border-slate-200 px-6 py-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Metadata Field</span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Before (Raw)</span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">After (FAIR-aligned)</span>
            </div>
            <div className="divide-y divide-slate-100">
              {BEFORE_AFTER.map((row, i) => {
                const cfg = statusConfig[row.status];
                return (
                  <div key={i} className="grid grid-cols-3 px-6 py-4 hover:bg-slate-50">
                    <div className="pr-4">
                      <p className="text-sm font-semibold text-slate-800">{row.field}</p>
                      <span className={`mt-1 inline-block px-2 py-0.5 text-xs border rounded ${cfg.bg} ${cfg.color}`}>{row.status}</span>
                    </div>
                    <div className="pr-4">
                      <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded px-2 py-1.5 font-mono">{row.before}</p>
                    </div>
                    <div>
                      <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-2 py-1.5 font-mono">{row.after}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Top Exceptions */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Top Metadata Exceptions ({fairQuality?.exceptionsCount ?? 0} datasets affected)</h2>
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Field Name", "Datasets Affected", "Severity", "Action Required"].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(fairQuality?.topExceptions ?? []).map((ex, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-medium text-slate-800">{ex.field}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.min(100, (ex.count / 30) * 100)}%` }} />
                        </div>
                        <span className="text-xs font-bold text-slate-700">{ex.count}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 text-xs font-semibold border rounded ${
                        ex.severity === "critical" ? "bg-red-50 text-red-700 border-red-200" :
                        ex.severity === "high" ? "bg-orange-50 text-orange-700 border-orange-200" :
                        "bg-amber-50 text-amber-700 border-amber-200"
                      }`}>{ex.severity}</span>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-600">
                      {ex.severity === "critical" ? "Immediate remediation required — blocks endpoint analysis" :
                       ex.severity === "high" ? "Remediation required before database lock" :
                       "Schedule remediation within 30 days"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAIR Principles explained */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">FAIR Principles Applied</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { letter: "F", title: "Findable", points: ["Unique identifiers (USUBJID + Study Instance UID)", "Rich metadata indexed in lakehouse", "Searchable by study, modality, site, timepoint"] },
              { letter: "A", title: "Accessible", points: ["Role-based access control (RBAC)", "Authenticated API access with audit trail", "Governed research access layer"] },
              { letter: "I", title: "Interoperable", points: ["DICOM / HL7 FHIR / CDISC CDASH standards", "Ontology mapping (SNOMED, RadLex)", "Cross-study reuse via shared metadata schema"] },
              { letter: "R", title: "Reusable", points: ["Provenance tracked from acquisition to analysis", "Protocol version and de-ID method documented", "Reusable study packages with full lineage"] },
            ].map((p) => (
              <div key={p.letter} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full bg-[#003DA5] text-white font-bold text-sm flex items-center justify-center">{p.letter}</div>
                  <span className="font-bold text-slate-800">{p.title}</span>
                </div>
                <ul className="space-y-1">
                  {p.points.map((pt, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                      <CheckCircle className="w-3 h-3 text-emerald-500 mt-0.5 flex-shrink-0" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
