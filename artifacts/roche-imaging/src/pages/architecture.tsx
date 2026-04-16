const LAYERS = [
  {
    id: "acquisition",
    label: "Data Acquisition Layer",
    color: "bg-slate-100 border-slate-300",
    headerColor: "bg-slate-700",
    components: [
      { name: "Study Sites (200+)", desc: "CT, MRI, PET scanners at global clinical sites" },
      { name: "PACS Systems", desc: "Site-level PACS/VNA with DICOM push/pull" },
      { name: "Vendor Portals", desc: "CRO/vendor SFTP & API endpoints" },
      { name: "Telemedicine Devices", desc: "Portable imaging, wearable sensors" },
    ],
  },
  {
    id: "ingestion",
    label: "Prospective Ingestion & MONAI Orchestration",
    color: "bg-blue-50 border-blue-200",
    headerColor: "bg-[#003DA5]",
    components: [
      { name: "Secure API / SFTP Gateway", desc: "mTLS encrypted endpoint; vendor authentication" },
      { name: "DICOM Validation Engine", desc: "SOP class, conformance & completeness checks" },
      { name: "De-identification Service", desc: "Roche DI-Profile v3.1; PS3.15 compliant" },
      { name: "MONAI Label Orchestrator", desc: "Pipeline scheduling, job management" },
    ],
  },
  {
    id: "standardization",
    label: "FAIR Standardization & Metadata Layer",
    color: "bg-indigo-50 border-indigo-200",
    headerColor: "bg-indigo-700",
    components: [
      { name: "CDISC CDASH Mapper", desc: "USUBJID / VISITNUM / EPOCH normalization" },
      { name: "Ontology Enrichment", desc: "SNOMED CT, RadLex, LOINC annotation" },
      { name: "EDC Clinical Bridge", desc: "Real-time linkage to clinical trial data" },
      { name: "FAIR Quality Scorer", desc: "Automated F-A-I-R dimension scoring" },
    ],
  },
  {
    id: "lakehouse",
    label: "Imaging Lakehouse (Storage & Compute)",
    color: "bg-emerald-50 border-emerald-200",
    headerColor: "bg-emerald-700",
    components: [
      { name: "Raw DICOM Object Store", desc: "Immutable, versioned; petabyte-scale" },
      { name: "Curated Metadata Store", desc: "FAIR-aligned, searchable metadata DB" },
      { name: "Governed Research Layer", desc: "RBAC-controlled analysis-ready datasets" },
      { name: "Catalog & Lineage Engine", desc: "Apache Atlas-based data catalog + provenance" },
    ],
  },
  {
    id: "ai-platform",
    label: "AI Factory (MONAI Platform)",
    color: "bg-purple-50 border-purple-200",
    headerColor: "bg-purple-700",
    components: [
      { name: "MONAI Train", desc: "Distributed GPU training on curated datasets" },
      { name: "MONAI Label", desc: "Active learning annotation tooling" },
      { name: "MONAI Deploy", desc: "Containerized inference service (K8s)" },
      { name: "Model Registry & Validation", desc: "Versioning, performance tracking, bias audit" },
    ],
  },
  {
    id: "access",
    label: "Access & Integration Layer",
    color: "bg-amber-50 border-amber-200",
    headerColor: "bg-amber-700",
    components: [
      { name: "Research API (REST / GraphQL)", desc: "Authenticated access for internal teams" },
      { name: "Clinical Decision Support (CDS) Hooks", desc: "FHIR CDS Hooks for EHR integration" },
      { name: "BI / Analytics Connectors", desc: "Tableau, Power BI, Python SDK" },
      { name: "XNAT Integration", desc: "Research neuroimaging project management" },
    ],
  },
  {
    id: "governance",
    label: "Governance & Compliance Framework",
    color: "bg-red-50 border-red-200",
    headerColor: "bg-[#C60C30]",
    components: [
      { name: "IAM / RBAC", desc: "Okta-integrated role-based access control" },
      { name: "Audit Trail (21 CFR Pt 11)", desc: "Immutable audit log; full user action tracking" },
      { name: "eQMS Integration", desc: "Automated quality deviation reporting" },
      { name: "Data Privacy & GDPR", desc: "Consent tracking, DPA documentation" },
    ],
  },
];

const TECH_STACK = [
  { category: "Imaging AI / ML", items: ["MONAI (Train, Label, Deploy)", "PyTorch 2.x", "scikit-learn", "NVIDIA Clara"] },
  { category: "Data Standards", items: ["DICOM", "HL7 FHIR R4", "CDISC CDASH/CDASH v1.2", "RadLex / SNOMED CT"] },
  { category: "Storage & Compute", items: ["Apache Parquet + Delta Lake", "AWS S3 / Azure ADLS Gen2", "GPU Cluster (A100/H100)", "Kubernetes"] },
  { category: "Integration", items: ["Apache Kafka (event streaming)", "REST / GraphQL APIs", "Apache Atlas (catalog)", "XNAT"] },
  { category: "Security & Compliance", items: ["Okta (IAM)", "mTLS", "AES-256 encryption at rest", "GDPR / HIPAA controls"] },
  { category: "Frontend / API", items: ["React + Vite", "Express.js", "PostgreSQL", "OpenAPI 3.1"] },
];

export default function Architecture() {
  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">Technical Architecture</p>
          <h1 className="text-2xl font-bold text-slate-900">Platform Architecture & Technology Stack</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* Architecture Flow */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Layered Platform Architecture</h2>
          <div className="space-y-3">
            {LAYERS.map((layer) => (
              <div key={layer.id} className={`border rounded-lg overflow-hidden shadow-sm ${layer.color}`}>
                <div className={`px-4 py-2 ${layer.headerColor}`}>
                  <span className="text-xs font-bold text-white uppercase tracking-wide">{layer.label}</span>
                </div>
                <div className="px-4 py-3 grid grid-cols-2 md:grid-cols-4 gap-3">
                  {layer.components.map((c) => (
                    <div key={c.name} className="bg-white/70 border border-white rounded-md px-3 py-2">
                      <p className="text-xs font-bold text-slate-800">{c.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5 leading-tight">{c.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Data Flow */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Prospective Ingestion Data Flow</h2>
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-2 flex-wrap text-sm">
              {[
                "Site Scanner", "PACS/VNA", "Vendor API/SFTP", "Roche Ingestion Gateway",
                "DICOM Validation", "De-identification", "FAIR Standardization", "EDC Linkage",
                "Imaging Lakehouse", "MONAI AI Platform", "Research / Clinical Access"
              ].map((step, i, arr) => (
                <div key={step} className="flex items-center gap-2 flex-shrink-0">
                  <div className={`px-3 py-1.5 text-xs font-semibold rounded-full border ${
                    i <= 2 ? "bg-slate-100 text-slate-700 border-slate-300" :
                    i <= 5 ? "bg-blue-50 text-blue-700 border-blue-200" :
                    i <= 7 ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
                    i === 8 ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                    i === 9 ? "bg-purple-50 text-purple-700 border-purple-200" :
                    "bg-amber-50 text-amber-700 border-amber-200"
                  }`}>{step}</div>
                  {i < arr.length - 1 && <span className="text-slate-400 font-bold">→</span>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Tech Stack */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Technology Stack</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {TECH_STACK.map((ts) => (
              <div key={ts.category} className="bg-white border border-slate-200 rounded-lg shadow-sm p-4">
                <p className="text-xs font-bold text-[#003DA5] uppercase tracking-wide mb-2">{ts.category}</p>
                <ul className="space-y-1">
                  {ts.items.map((item) => (
                    <li key={item} className="text-xs text-slate-700 flex items-center gap-1.5">
                      <span className="w-1 h-1 bg-[#003DA5] rounded-full flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Security Principles */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Security & Compliance Design Principles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "Zero Trust Architecture",
                points: ["mTLS for all service-to-service communication", "JWT / OAuth 2.0 + PKCE authentication", "Network micro-segmentation per sensitivity zone", "Just-in-time access provisioning"],
              },
              {
                title: "Privacy by Design",
                points: ["De-identification before storage (not at query time)", "Data minimization: only required attributes propagated", "Purpose limitation enforced via dataset metadata", "Consent tracking integrated with EDC"],
              },
              {
                title: "Audit & Accountability",
                points: ["Immutable audit log (append-only event store)", "All data access events captured (21 CFR Part 11)", "ML model decisions logged for explainability audit", "Automated SIEM alerting on anomalous access patterns"],
              },
            ].map((p) => (
              <div key={p.title} className="bg-white border border-slate-200 rounded-lg shadow-sm p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-[#C60C30] rounded-full" />
                  <p className="text-sm font-bold text-slate-800">{p.title}</p>
                </div>
                <ul className="space-y-1.5">
                  {p.points.map((pt) => (
                    <li key={pt} className="text-xs text-slate-600 flex items-start gap-1.5">
                      <span className="w-1 h-1 bg-slate-400 rounded-full flex-shrink-0 mt-1.5" />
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
