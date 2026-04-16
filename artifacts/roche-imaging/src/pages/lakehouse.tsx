import { useState } from "react";
import { useListDatasets, useGetDatasetFairQuality } from "@workspace/api-client-react";
import { Search, Database, Archive, Lock, CheckCircle, XCircle, Link } from "lucide-react";

const STORAGE_LAYERS = [
  { id: "raw", label: "Raw DICOM Object Store", icon: Archive, desc: "Immutable source-of-truth. Direct DICOM files as received from sites/CROs.", color: "bg-slate-100 border-slate-300" },
  { id: "curated", label: "Curated Metadata Store", icon: Database, desc: "FAIR-compliant, harmonized, de-identified metadata layer.", color: "bg-blue-50 border-blue-200" },
  { id: "governed-research", label: "Governed Research Access", icon: Lock, desc: "Validated, published datasets accessible to authorized research users.", color: "bg-emerald-50 border-emerald-200" },
];

const MODALITIES = ["All", "CT", "MRI", "PET", "Ultrasound", "X-ray"];
const DISEASE_AREAS = ["All", "Lung Adenocarcinoma", "Alzheimer's Disease", "HER2+ Cardiomyopathy", "Autoimmune", "Solid Tumors", "Diffuse Large B-Cell Lymphoma", "Idiopathic Pulmonary Fibrosis"];

function FairPill({ checked, label }: { checked: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 text-xs rounded font-semibold border ${checked ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-600 border-red-200"}`}>
      {checked ? <CheckCircle className="w-2.5 h-2.5" /> : <XCircle className="w-2.5 h-2.5" />}
      {label}
    </span>
  );
}

function LinkPill({ linked, label }: { linked: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 text-xs rounded border ${linked ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-slate-50 text-slate-400 border-slate-200"}`}>
      <Link className="w-2.5 h-2.5" />
      {label}
    </span>
  );
}

export default function Lakehouse() {
  const [search, setSearch] = useState("");
  const [modality, setModality] = useState("All");
  const [diseaseArea, setDiseaseArea] = useState("All");
  const [storageLayer, setStorageLayer] = useState("");

  const { data: datasets } = useListDatasets({
    params: {
      modality: modality !== "All" ? modality : undefined,
      diseaseArea: diseaseArea !== "All" ? diseaseArea : undefined,
    }
  });
  const { data: fairQuality } = useGetDatasetFairQuality();

  const filtered = (datasets || []).filter((d) => {
    if (storageLayer && d.storageLayer !== storageLayer) return false;
    if (search) {
      const q = search.toLowerCase();
      return d.studyName.toLowerCase().includes(q) || (d.subjectId?.toLowerCase().includes(q) ?? false) || d.modality.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">Unified Imaging Lakehouse</p>
          <h1 className="text-2xl font-bold text-slate-900">360-Degree Patient & Study Record View</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* Storage Layers */}
        <div className="grid grid-cols-3 gap-4">
          {STORAGE_LAYERS.map((layer) => {
            const count = (datasets || []).filter((d) => d.storageLayer === layer.id).length;
            const Icon = layer.icon;
            return (
              <button
                key={layer.id}
                onClick={() => setStorageLayer(storageLayer === layer.id ? "" : layer.id)}
                className={`border rounded-lg p-4 text-left transition-all shadow-sm hover:shadow-md ${layer.color} ${storageLayer === layer.id ? "ring-2 ring-[#003DA5]" : ""}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-5 h-5 text-slate-600" />
                  <span className="text-sm font-bold text-slate-800">{layer.label}</span>
                </div>
                <p className="text-xs text-slate-500">{layer.desc}</p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-2xl font-bold text-slate-900">{count}</span>
                  <span className="text-xs text-slate-500">datasets</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 flex-1 min-w-64 border border-slate-300 rounded-lg px-3 py-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              className="flex-1 text-sm outline-none bg-transparent"
              placeholder="Search by study, subject ID, modality..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <select className="border border-slate-300 rounded-lg px-3 py-2 text-sm" value={modality} onChange={(e) => setModality(e.target.value)}>
              {MODALITIES.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <select className="border border-slate-300 rounded-lg px-3 py-2 text-sm" value={diseaseArea} onChange={(e) => setDiseaseArea(e.target.value)}>
              {DISEASE_AREAS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="text-sm text-slate-500">{filtered.length} records</div>
        </div>

        {/* Dataset Table */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-700">Imaging Datasets</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Subject ID", "Study", "Modality", "Timepoint", "Endpoint", "FAIR", "Data Linkage", "Storage Layer", "FAIR Score"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((ds) => (
                  <tr key={ds.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-[#003DA5] font-bold">{ds.subjectId}</td>
                    <td className="px-4 py-3 text-xs text-slate-700 font-medium">{ds.studyName}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs rounded font-semibold">{ds.modality}</span></td>
                    <td className="px-4 py-3 text-xs text-slate-600">{ds.timepoint}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">{ds.endpointType}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-0.5">
                        <FairPill checked={ds.findable} label="F" />
                        <FairPill checked={ds.accessible} label="A" />
                        <FairPill checked={ds.interoperable} label="I" />
                        <FairPill checked={ds.reusable} label="R" />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-0.5">
                        <LinkPill linked={ds.linkedClinicalData} label="Clinical" />
                        <LinkPill linked={ds.linkedBiomarker ?? false} label="Biomarker" />
                        <LinkPill linked={ds.linkedOmics ?? false} label="Omics" />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs border rounded font-semibold ${ds.storageLayer === "governed-research" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : ds.storageLayer === "curated" ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-slate-50 text-slate-600 border-slate-200"}`}>
                        {ds.storageLayer === "governed-research" ? "Governed Research" : ds.storageLayer === "curated" ? "Curated" : "Raw"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${ds.fairScore >= 90 ? "bg-emerald-500" : ds.fairScore >= 70 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${ds.fairScore}%` }} />
                        </div>
                        <span className="text-xs font-bold">{ds.fairScore.toFixed(0)}</span>
                      </div>
                    </td>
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
