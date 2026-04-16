import { CheckCircle, Clock, Circle } from "lucide-react";

const MILESTONES = [
  {
    phase: "Phase 0 — Foundation",
    quarter: "Q1 2025",
    status: "complete",
    items: [
      { text: "Platform architecture definition & technology selection", done: true },
      { text: "DICOM ingestion pipeline — proof of concept (3 vendors)", done: true },
      { text: "De-identification service v1.0 (Roche DI-Profile)", done: true },
      { text: "FAIR metadata framework design", done: true },
      { text: "Governance & compliance framework document", done: true },
    ],
  },
  {
    phase: "Phase 1 — Core Platform",
    quarter: "Q2–Q3 2025",
    status: "complete",
    items: [
      { text: "Imaging Lakehouse: raw DICOM object store + curated metadata layer", done: true },
      { text: "CDISC CDASH metadata normalization pipeline", done: true },
      { text: "EDC clinical bridge (USUBJID linkage) — 5 studies", done: true },
      { text: "MONAI Train integration — first 3 models", done: true },
      { text: "IAM / RBAC via Okta (3 roles)", done: true },
      { text: "Audit trail (21 CFR Part 11 compliant)", done: true },
    ],
  },
  {
    phase: "Phase 2 — Operational Scale",
    quarter: "Q4 2025 – Q1 2026",
    status: "in-progress",
    items: [
      { text: "Vendor onboarding scale-out (20 → 50 vendors)", done: true },
      { text: "Prospective ingestion active for 18+ studies", done: true },
      { text: "MONAI Deploy: first 2 models in inference service", done: true },
      { text: "FAIR score ≥90% across curated layer — in progress", done: false },
      { text: "XNAT integration for research neuroimaging", done: false },
      { text: "Business intelligence connector (Tableau/Power BI)", done: false },
    ],
  },
  {
    phase: "Phase 3 — AI Factory & Intelligence",
    quarter: "Q2–Q3 2026",
    status: "planned",
    items: [
      { text: "MONAI Label active learning for annotation acceleration", done: false },
      { text: "10 validated AI models in model registry", done: false },
      { text: "Real-world imaging ingestion from partner hospitals (5 sites)", done: false },
      { text: "FHIR CDS Hooks integration for EHR clinical decision support", done: false },
      { text: "Cross-study AI training library (50+ study datasets)", done: false },
      { text: "Automated bias detection & model fairness reporting", done: false },
    ],
  },
  {
    phase: "Phase 4 — Enterprise Ecosystem",
    quarter: "Q4 2026 – 2027",
    status: "planned",
    items: [
      { text: "Global rollout: 500+ sites, 50+ studies, 5+ modalities", done: false },
      { text: "Federated learning across hospital networks (privacy-preserving)", done: false },
      { text: "HL7 FHIR R4 full interoperability layer", done: false },
      { text: "ISO 27001 certification for platform", done: false },
      { text: "Real-time adaptive clinical trial imaging monitoring", done: false },
      { text: "Regulatory submission readiness: FDA, EMA eSubmission", done: false },
    ],
  },
];

const OPEN_RISKS = [
  { risk: "Vendor DICOM Non-Conformance", mitigation: "Automated conformance reporting; escalation SLA in contracts", severity: "medium" },
  { risk: "GDPR Cross-Border Data Transfer (EU → US)", mitigation: "Standard Contractual Clauses executed; DPA reviewed by legal", severity: "high" },
  { risk: "MONAI GPU Cluster Capacity", mitigation: "Elastic cloud burst to AWS P4 instances; capacity planning in Q2", severity: "medium" },
  { risk: "FAIR Score <90% at database lock", mitigation: "Automated exception alerting; Data Steward escalation workflow", severity: "high" },
  { risk: "EHR Integration Complexity (HL7 FHIR)", mitigation: "FHIR sandbox environment with 2 pilot EHR systems in Q3 2026", severity: "low" },
];

const phaseConfig: Record<string, { color: string; icon: React.ElementType; label: string }> = {
  complete: { color: "border-emerald-500 bg-emerald-50", icon: CheckCircle, label: "Complete" },
  "in-progress": { color: "border-blue-500 bg-blue-50", icon: Clock, label: "In Progress" },
  planned: { color: "border-slate-300 bg-slate-50", icon: Circle, label: "Planned" },
};

export default function Roadmap() {
  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">Implementation Roadmap</p>
          <h1 className="text-2xl font-bold text-slate-900">Platform Delivery Roadmap 2025–2027</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* Roadmap Status Summary */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Phases Complete", value: "2", color: "text-emerald-700" },
            { label: "Phases In Progress", value: "1", color: "text-blue-700" },
            { label: "Phases Planned", value: "2", color: "text-slate-700" },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm text-center">
              <div className={`text-3xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-xs text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Phase Timeline */}
        <div className="space-y-4">
          {MILESTONES.map((phase) => {
            const cfg = phaseConfig[phase.status];
            const Icon = cfg.icon;
            return (
              <div key={phase.phase} className={`border rounded-lg shadow-sm overflow-hidden border-l-4 ${cfg.color}`}>
                <div className="bg-white px-6 py-4 flex items-center gap-3">
                  <Icon className={`w-5 h-5 flex-shrink-0 ${phase.status === "complete" ? "text-emerald-600" : phase.status === "in-progress" ? "text-blue-600" : "text-slate-400"}`} />
                  <div className="flex-1">
                    <span className="text-base font-bold text-slate-900">{phase.phase}</span>
                    <span className="ml-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">{phase.quarter}</span>
                  </div>
                  <span className={`px-2 py-0.5 text-xs font-semibold border rounded ${
                    phase.status === "complete" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                    phase.status === "in-progress" ? "bg-blue-50 text-blue-700 border-blue-200" :
                    "bg-slate-50 text-slate-500 border-slate-200"
                  }`}>{cfg.label}</span>
                </div>
                <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 gap-2 bg-white/60 border-t border-slate-100">
                  {phase.items.map((item, i) => (
                    <div key={i} className="flex items-start gap-2">
                      {item.done
                        ? <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                        : <Circle className="w-4 h-4 text-slate-300 mt-0.5 flex-shrink-0" />
                      }
                      <span className={`text-sm ${item.done ? "text-slate-700" : "text-slate-500"}`}>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Risk Register */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Open Risks & Mitigations</h2>
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Risk", "Mitigation Plan", "Severity"].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {OPEN_RISKS.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-semibold text-slate-800 text-sm">{r.risk}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{r.mitigation}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 text-xs font-semibold border rounded ${
                        r.severity === "high" ? "bg-red-50 text-red-700 border-red-200" :
                        r.severity === "medium" ? "bg-amber-50 text-amber-700 border-amber-200" :
                        "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}>{r.severity}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Next Steps */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Immediate Next Steps (90-Day Horizon)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "FAIR Score Uplift",
                who: "Data Stewardship Team",
                actions: [
                  "Remediate top 3 metadata exceptions (affects 48 datasets)",
                  "Implement automated FAIR scoring dashboard for all studies",
                  "Target ≥90% completeness across curated layer by Q3 2026",
                ],
              },
              {
                title: "Vendor Onboarding Scale",
                who: "Vendor Governance Team",
                actions: [
                  "Onboard 10 new CRO/imaging vendors to prospective pipeline",
                  "Publish updated Roche DI-Specification v4.0 to all vendors",
                  "Implement vendor compliance scorecard automated reporting",
                ],
              },
              {
                title: "AI Model Delivery",
                who: "AI Engineering Team",
                actions: [
                  "Complete validation for 2 lung CT AI models in MONAI Deploy",
                  "Initiate MRI brain segmentation model development (Alzheimer's)",
                  "Stand up MONAI Label annotation environment for 3 studies",
                ],
              },
            ].map((ns) => (
              <div key={ns.title} className="bg-white border border-slate-200 rounded-lg shadow-sm p-5">
                <div className="mb-1">
                  <p className="text-sm font-bold text-slate-800">{ns.title}</p>
                  <p className="text-xs text-[#003DA5] font-medium">{ns.who}</p>
                </div>
                <ul className="mt-3 space-y-2">
                  {ns.actions.map((a, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                      <span className="w-4 h-4 rounded-full border-2 border-[#003DA5] flex items-center justify-center flex-shrink-0 text-[8px] font-bold text-[#003DA5] mt-0.5">{i + 1}</span>
                      {a}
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
