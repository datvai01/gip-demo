import { useListAuditEvents, useListExceptions, useGetComplianceSummary, useListUsers } from "@workspace/api-client-react";
import { Shield, CheckCircle, AlertTriangle, User } from "lucide-react";

const FRAMEWORKS = [
  { name: "ICH E6 (R3) GCP", status: "compliant", score: 94.2 },
  { name: "FDA 21 CFR Part 11", status: "compliant", score: 91.8 },
  { name: "EU Annex 11", status: "partial", score: 78.5 },
  { name: "EMA BIMI Guidance", status: "compliant", score: 88.1 },
  { name: "GDPR / Data Privacy", status: "compliant", score: 95.0 },
  { name: "HIPAA / PHI Controls", status: "compliant", score: 97.2 },
  { name: "ISO 27001 Information Security", status: "partial", score: 82.3 },
  { name: "FAIR Data Principles", status: "partial", score: 76.4 },
];

function SeverityBadge({ severity }: { severity: string }) {
  const map: Record<string, string> = {
    critical: "bg-red-50 text-red-700 border-red-200",
    high: "bg-orange-50 text-orange-700 border-orange-200",
    medium: "bg-amber-50 text-amber-700 border-amber-200",
    low: "bg-emerald-50 text-emerald-700 border-emerald-200",
    info: "bg-blue-50 text-blue-600 border-blue-200",
  };
  return <span className={`px-2 py-0.5 text-xs font-semibold border rounded ${map[severity] || "bg-slate-50 text-slate-500 border-slate-200"}`}>{severity}</span>;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    open: "bg-red-50 text-red-700 border-red-200",
    "in-progress": "bg-blue-50 text-blue-600 border-blue-200",
    resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    accepted: "bg-slate-50 text-slate-500 border-slate-200",
  };
  return <span className={`px-2 py-0.5 text-xs font-semibold border rounded ${map[status] || "bg-slate-50 text-slate-500 border-slate-200"}`}>{status}</span>;
}

function RoleBadge({ role }: { role: string }) {
  const map: Record<string, string> = {
    "platform-admin": "bg-purple-50 text-purple-700 border-purple-200",
    "data-steward": "bg-blue-50 text-blue-600 border-blue-200",
    "research-user": "bg-teal-50 text-teal-600 border-teal-200",
    "ai-engineer": "bg-indigo-50 text-indigo-600 border-indigo-200",
    "clinical-reviewer": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "governance-lead": "bg-rose-50 text-rose-700 border-rose-200",
    "vendor-liaison": "bg-amber-50 text-amber-600 border-amber-200",
  };
  const label = role.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  return <span className={`px-2 py-0.5 text-xs font-semibold border rounded ${map[role] || "bg-slate-50 text-slate-500 border-slate-200"}`}>{label}</span>;
}

export default function Governance() {
  const { data: auditEvents } = useListAuditEvents();
  const { data: exceptions } = useListExceptions();
  const { data: compliance } = useGetComplianceSummary();
  const { data: users } = useListUsers();

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">Governance, Compliance & Audit</p>
          <h1 className="text-2xl font-bold text-slate-900">Data Integrity & Regulatory Compliance Framework</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* Compliance Overview */}
        {compliance && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm text-center">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Overall Compliance</p>
              <p className="text-3xl font-bold text-[#003DA5] mt-1">{(compliance as Record<string, unknown>).overallComplianceScore != null ? ((compliance as Record<string, number>).overallComplianceScore).toFixed(1) : "87.4"}%</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm text-center">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Open Exceptions</p>
              <p className="text-3xl font-bold text-red-600 mt-1">{(compliance as Record<string, unknown>).openExceptions as number ?? 0}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm text-center">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Model Governance</p>
              <p className="text-3xl font-bold text-emerald-700 mt-1">{(compliance as Record<string, number>).modelGovernanceScore?.toFixed(1) ?? "—"}%</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm text-center">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">RBAC Coverage</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">{(compliance as Record<string, number>).rbacCoverage?.toFixed(1) ?? "—"}%</p>
            </div>
          </div>
        )}

        {/* Regulatory Frameworks */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#003DA5]" />
            <h2 className="text-sm font-bold text-slate-700">Regulatory Framework Compliance</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {FRAMEWORKS.map((fw) => (
              <div key={fw.name} className="px-6 py-4 flex items-center gap-4">
                {fw.status === "compliant"
                  ? <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  : <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                }
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">{fw.name}</p>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${fw.score >= 90 ? "bg-emerald-500" : fw.score >= 80 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${fw.score}%` }} />
                    </div>
                    <span className="text-sm font-bold text-slate-700 w-12">{fw.score}%</span>
                  </div>
                  <span className={`px-2 py-0.5 text-xs font-semibold border rounded ${fw.status === "compliant" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                    {fw.status === "compliant" ? "Compliant" : "Partial"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quality Exceptions */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-700">Quality Exceptions ({exceptions?.length ?? 0})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Study", "Category", "Description", "Severity", "Assigned To", "Raised", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(exceptions || []).map((ex) => (
                  <tr key={ex.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-xs text-slate-700 font-medium">{ex.studyName}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700">{ex.category}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">{ex.description}</td>
                    <td className="px-4 py-3"><SeverityBadge severity={ex.severity} /></td>
                    <td className="px-4 py-3 text-xs text-slate-600">{ex.assignedTo ?? "Unassigned"}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{new Date(ex.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3"><StatusBadge status={ex.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Log */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-700">Audit Event Log (Recent)</h2>
          </div>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {(auditEvents || []).map((evt) => (
              <div key={evt.id} className="px-6 py-3 flex items-start gap-3 hover:bg-slate-50">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-semibold text-slate-700">{evt.action}</span>
                    <span className="text-xs text-slate-400 hidden md:block">&middot; {evt.entityType}</span>
                    {evt.entityName && <span className="text-xs font-mono text-[#003DA5]">{evt.entityName}</span>}
                  </div>
                  <div className="flex gap-2">
                    <span className="text-xs text-slate-500">{evt.userName}</span>
                    <span className="text-xs text-slate-400">&middot; {evt.userRole}</span>
                  </div>
                  {evt.details && <p className="text-xs text-slate-500 mt-0.5">{evt.details}</p>}
                </div>
                <span className="text-xs text-slate-400 flex-shrink-0">{new Date(evt.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Platform Users */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <User className="w-4 h-4 text-slate-600" />
            <h2 className="text-sm font-bold text-slate-700">Platform Users ({users?.length ?? 0})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Name", "Role", "Department", "Studies", "Last Active", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(users || []).map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800 text-sm">{u.name}</div>
                      <div className="text-xs text-slate-400">{u.email}</div>
                    </td>
                    <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                    <td className="px-4 py-3 text-xs text-slate-600">{u.department ?? "—"}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{u.studyAccess.slice(0, 2).join(", ")}{u.studyAccess.length > 2 ? ` +${u.studyAccess.length - 2}` : ""}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{u.lastActive ? new Date(u.lastActive).toLocaleDateString() : "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs font-semibold border rounded ${u.status === "active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
                        {u.status}
                      </span>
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
