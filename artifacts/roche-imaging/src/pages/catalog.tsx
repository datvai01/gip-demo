import { useState } from "react";
import { useCatalogSummary, useCatalogAssets } from "@workspace/api-client-react";
import { Database, BrainCircuit, GitBranch, Search, Tag, CheckCircle, Clock } from "lucide-react";

const typeIcon: Record<string, React.ElementType> = { dataset: Database, model: BrainCircuit, pipeline: GitBranch };
const typeColor: Record<string, string> = { dataset: "text-[#003DA5] bg-blue-50 border-blue-200", model: "text-purple-700 bg-purple-50 border-purple-200", pipeline: "text-emerald-700 bg-emerald-50 border-emerald-200" };
const statusDot: Record<string, string> = { governed: "bg-emerald-500", curated: "bg-blue-500", raw: "bg-slate-400", deployed: "bg-emerald-500", active: "bg-emerald-500", validation: "bg-amber-400", paused: "bg-slate-400" };

function FairBadge({ score }: { score: number }) {
  const color = score >= 90 ? "text-emerald-700 bg-emerald-50 border-emerald-200" : score >= 80 ? "text-blue-700 bg-blue-50 border-blue-200" : score >= 70 ? "text-amber-700 bg-amber-50 border-amber-200" : "text-red-700 bg-red-50 border-red-200";
  return <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${color}`}>{score}</span>;
}

export default function Catalog() {
  const { data: summary } = useCatalogSummary();
  const { data: assets } = useCatalogAssets();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const s = summary as Record<string, unknown> | undefined;
  const all = (assets as Record<string, unknown>[] | undefined) ?? [];

  const filtered = all.filter((a) => {
    const matchSearch = !search || (a.name as string).toLowerCase().includes(search.toLowerCase()) || (a.study as string).toLowerCase().includes(search.toLowerCase()) || ((a.tags as string[]) || []).some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchType = typeFilter === "all" || a.type === typeFilter;
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-[#003DA5] to-[#1a56d6] text-white px-8 py-10">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-1">Platform Data Catalog</p>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Governed Imaging Asset Registry</h1>
          <p className="text-blue-100 text-sm max-w-2xl">Searchable catalog of all datasets, AI models, and pipelines — with FAIR scores, ownership, and access tiers.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-6">
        {/* Summary KPIs */}
        {s && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Assets", value: String(s.total), color: "text-[#003DA5]" },
              { label: "Governed", value: String(s.governed), color: "text-emerald-700" },
              { label: "AI-Ready", value: String(s.aiReady), color: "text-purple-700" },
              { label: "Avg FAIR Score", value: String(s.avgFairScore), color: "text-amber-700" },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{k.label}</p>
                <p className={`text-3xl font-bold mt-1 ${k.color}`}>{k.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, study, or tag…" className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#003DA5]/30" />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none">
            <option value="all">All Types</option>
            <option value="dataset">Datasets</option>
            <option value="model">Models</option>
            <option value="pipeline">Pipelines</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none">
            <option value="all">All Statuses</option>
            <option value="governed">Governed</option>
            <option value="deployed">Deployed</option>
            <option value="active">Active</option>
            <option value="curated">Curated</option>
            <option value="raw">Raw</option>
            <option value="validation">Validation</option>
          </select>
          <span className="text-sm text-slate-500">{filtered.length} results</span>
        </div>

        {/* Asset grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((a) => {
            const Icon = typeIcon[a.type as string] ?? Database;
            const tColor = typeColor[a.type as string] ?? typeColor.dataset;
            return (
              <div key={a.id as string} className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold ${tColor}`}>
                      <Icon className="w-3 h-3" />{(a.type as string).charAt(0).toUpperCase() + (a.type as string).slice(1)}
                    </span>
                  </div>
                  <FairBadge score={a.fairScore as number} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 leading-tight">{a.name as string}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{a.study as string} · {a.owner as string}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <span className={`w-2 h-2 rounded-full ${statusDot[a.status as string] ?? "bg-slate-400"}`} />
                    {a.status as string}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-xs text-slate-500">{a.accessTier as string}</span>
                  {(a.aiReady as boolean) && (
                    <>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs text-purple-600 font-medium flex items-center gap-0.5"><CheckCircle className="w-3 h-3" />AI-Ready</span>
                    </>
                  )}
                </div>
                {((a.tags as string[]) || []).length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {(a.tags as string[]).map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-0.5 text-xs bg-slate-100 text-slate-600 rounded px-2 py-0.5">
                        <Tag className="w-2.5 h-2.5" />{tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-1 text-xs text-slate-400 mt-auto">
                  <Clock className="w-3 h-3" />Updated {new Date(a.updatedAt as string).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
