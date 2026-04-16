import { useState } from "react";
import { useListStudies, useListVendors, useCreateStudy, useGetStudiesSummary } from "@workspace/api-client-react";
import { CheckCircle, XCircle, Clock, AlertTriangle, ChevronRight, Plus } from "lucide-react";

const MODALITIES = ["CT", "MRI", "PET", "Ultrasound", "X-ray"];
const THERAPEUTIC_AREAS = ["Oncology", "Neuroscience", "Cardiology", "Immunology", "Metabolism", "Pulmonology", "Hematology"];
const PHASES = ["Phase I", "Phase I/II", "Phase II", "Phase II/III", "Phase III", "Phase IV"];

function ReadinessBar({ score }: { score: number }) {
  const color = score >= 90 ? "bg-emerald-500" : score >= 70 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-bold text-slate-700 w-10">{score.toFixed(0)}%</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    draft: "bg-slate-50 text-slate-500 border-slate-200",
    onboarding: "bg-blue-50 text-blue-600 border-blue-200",
    completed: "bg-purple-50 text-purple-600 border-purple-200",
    "on-hold": "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${map[status] || "bg-slate-50 text-slate-500 border-slate-200"}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function CheckItem({ checked, label }: { checked: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      {checked
        ? <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
        : <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
      }
      <span className={`text-xs ${checked ? "text-slate-700" : "text-red-600"}`}>{label}</span>
    </div>
  );
}

export default function Onboarding() {
  const { data: studies, refetch } = useListStudies();
  const { data: vendors } = useListVendors();
  const { data: summary } = useGetStudiesSummary();
  const createStudy = useCreateStudy();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "", protocolNumber: "", therapeuticArea: "Oncology", phase: "Phase II",
    modalities: [] as string[], vendorId: "", siteCount: 0,
    acquisitionProtocol: "", metadataStandard: "CDISC CDASH v1.2", expectedTransferCadence: "Monthly",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createStudy.mutateAsync({ data: form });
    setShowForm(false);
    setForm({ name: "", protocolNumber: "", therapeuticArea: "Oncology", phase: "Phase II", modalities: [], vendorId: "", siteCount: 0, acquisitionProtocol: "", metadataStandard: "CDISC CDASH v1.2", expectedTransferCadence: "Monthly" });
    refetch();
  };

  const toggleModality = (m: string) => {
    setForm((f) => ({
      ...f, modalities: f.modalities.includes(m) ? f.modalities.filter((x) => x !== m) : [...f.modalities, m]
    }));
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">Study Onboarding & Vendor Governance</p>
            <h1 className="text-2xl font-bold text-slate-900">Study Registry</h1>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-[#003DA5] text-white text-sm font-semibold rounded-lg hover:bg-[#002d7a] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Onboard New Study
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* Summary stats */}
        {summary && (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {summary.byStatus.map((s) => (
              <div key={s.status} className="bg-white border border-slate-200 rounded-lg p-4 text-center shadow-sm">
                <div className="text-2xl font-bold text-slate-900">{s.count}</div>
                <div className="text-xs text-slate-500 mt-1 capitalize">{s.status}</div>
              </div>
            ))}
          </div>
        )}

        {/* Onboarding Form */}
        {showForm && (
          <div className="bg-white border border-slate-200 rounded-lg shadow-md p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#003DA5]" />
              Onboard New Study
            </h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Study Name *</label>
                <input className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#003DA5]" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Protocol Number *</label>
                <input className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#003DA5]" value={form.protocolNumber} onChange={(e) => setForm({ ...form, protocolNumber: e.target.value })} required />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Therapeutic Area *</label>
                <select className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#003DA5]" value={form.therapeuticArea} onChange={(e) => setForm({ ...form, therapeuticArea: e.target.value })}>
                  {THERAPEUTIC_AREAS.map((a) => <option key={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Study Phase *</label>
                <select className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#003DA5]" value={form.phase} onChange={(e) => setForm({ ...form, phase: e.target.value })}>
                  {PHASES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Imaging Vendor / CRO</label>
                <select className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#003DA5]" value={form.vendorId} onChange={(e) => setForm({ ...form, vendorId: e.target.value })}>
                  <option value="">— Select Vendor —</option>
                  {(vendors || []).map((v) => <option key={v.id} value={v.id.toString()}>{v.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Site Count</label>
                <input type="number" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#003DA5]" value={form.siteCount} onChange={(e) => setForm({ ...form, siteCount: parseInt(e.target.value) || 0 })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Acquisition Protocol</label>
                <input className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#003DA5]" value={form.acquisitionProtocol} onChange={(e) => setForm({ ...form, acquisitionProtocol: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Transfer Cadence</label>
                <select className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#003DA5]" value={form.expectedTransferCadence} onChange={(e) => setForm({ ...form, expectedTransferCadence: e.target.value })}>
                  {["Weekly", "Bi-weekly", "Monthly", "Quarterly", "On demand"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs font-semibold text-slate-600 block mb-2">Imaging Modalities *</label>
                <div className="flex gap-2 flex-wrap">
                  {MODALITIES.map((m) => (
                    <button key={m} type="button" onClick={() => toggleModality(m)}
                      className={`px-3 py-1.5 text-sm font-medium rounded-full border transition-colors ${form.modalities.includes(m) ? "bg-[#003DA5] text-white border-[#003DA5]" : "bg-white text-slate-600 border-slate-300 hover:border-[#003DA5]"}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-span-2 flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={createStudy.isPending} className="px-6 py-2 text-sm font-semibold bg-[#003DA5] text-white rounded-lg hover:bg-[#002d7a] disabled:opacity-50">
                  {createStudy.isPending ? "Creating..." : "Create Study"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Studies Table */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-700">All Studies ({studies?.length ?? 0})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Protocol", "Study Name", "Area / Phase", "Modalities", "Vendor", "Sites", "Readiness", "Compliance", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(studies || []).map((study) => (
                  <tr key={study.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-[#003DA5] font-bold">{study.protocolNumber}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 max-w-xs truncate">{study.name}</td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-slate-700">{study.therapeuticArea}</div>
                      <div className="text-xs text-slate-400">{study.phase}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {(study.modalities || []).map((m) => (
                          <span key={m} className="px-1.5 py-0.5 bg-blue-50 text-blue-700 text-xs rounded border border-blue-200">{m}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{study.vendorName || "—"}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{study.siteCount}</td>
                    <td className="px-4 py-3 w-36">
                      <ReadinessBar score={study.readinessScore} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        <CheckItem checked={study.dicomConformance} label="DICOM" />
                        <CheckItem checked={study.clinicalIdLinkage} label="Clinical ID" />
                        <CheckItem checked={study.fairMapping} label="FAIR" />
                        <CheckItem checked={study.deidentificationConfirmed} label="De-ID" />
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={study.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Vendor Table */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-700">Vendor / CRO Registry ({vendors?.length ?? 0})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Vendor Name", "Type", "Region", "SLA Score", "Compliance", "DICOM Version", "Active Studies", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(vendors || []).map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-800">{vendor.name}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded">{vendor.type}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{vendor.region}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${vendor.slaScore >= 90 ? "bg-emerald-500" : vendor.slaScore >= 80 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${vendor.slaScore}%` }} />
                        </div>
                        <span className="text-xs font-bold">{vendor.slaScore.toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${vendor.complianceScore >= 90 ? "bg-emerald-500" : vendor.complianceScore >= 80 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${vendor.complianceScore}%` }} />
                        </div>
                        <span className="text-xs font-bold">{vendor.complianceScore.toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{vendor.dicomConformanceVersion || "—"}</td>
                    <td className="px-4 py-3 text-xs font-bold text-slate-700">{vendor.activeStudies}</td>
                    <td className="px-4 py-3"><StatusBadge status={vendor.status} /></td>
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
