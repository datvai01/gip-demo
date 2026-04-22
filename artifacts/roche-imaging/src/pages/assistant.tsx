import { useState, useRef, useEffect, useCallback } from "react";
import { Send, MessageSquare, AlertTriangle, User, Bot, ChevronRight, Sparkles, BarChart2, Shield, Activity, Database, BrainCircuit } from "lucide-react";

// ─── Static Knowledge Base ──────────────────────────────────────────────────

interface KBResponse {
  answer: string;
  sources: string[];
  confidence: number;
  followUps: string[];
}

const KB: { patterns: RegExp[]; response: KBResponse }[] = [
  {
    patterns: [/mri.*(dataset|available|study|how many)/i, /alzheimer|neuro.?115|neuroscience.*mri/i],
    response: {
      answer: `**MRI Datasets — Platform Summary**

The platform currently holds **4 active MRI datasets** across 2 studies:

| Dataset | Study | Subjects | FAIR Score | Status |
|---------|-------|----------|------------|--------|
| NEURO-115 T1 MPRAGE Collection | NEURO-115 | 312 | 92 | Governed Research |
| NEURO-115 fMRI Resting State | NEURO-115 | 289 | 84 | Curated Metadata |
| DIABETES-66 Whole-Brain MRI | DIABETES-66 | 66 | 87 | Governed Research |
| RESP-22 Structural MRI | RESP-22 | 156 | 68 | Raw DICOM |

**Total MRI series ingested:** 2,096 across 378 subjects
**AI-ready datasets:** 3 of 4 (RESP-22 below FAIR threshold of 80)
**Pending annotation:** NEURO-115 fMRI resting-state cortical parcellation (est. completion: Q3 2026)`,
      sources: ["Imaging Lakehouse · Catalog v2", "FAIR Assessment Engine · 2026-04-15", "AI Factory · Model Linkage Index"],
      confidence: 0.94,
      followUps: [
        "What is the FAIR score breakdown for NEURO-115?",
        "Which MRI datasets are ready for AI model training?",
        "Show AI models trained on MRI data",
      ],
    },
  },
  {
    patterns: [/fair.*(score|breakdown|metric|assessment)/i, /findab|accessib|interop|reusab/i],
    response: {
      answer: `**FAIR Scores — Platform-Wide Assessment**

Current FAIR dimension scores (all studies, rolling 30-day):

| Dimension | Score | Trend | Key Gap |
|-----------|-------|-------|---------|
| **Findability** | 89.4 | ↑ +2.1 | Missing persistent identifiers (8 series) |
| **Accessibility** | 84.7 | → stable | 3 datasets behind RBAC access tier |
| **Interoperability** | 82.3 | ↑ +1.4 | Incomplete SNOMED CT mapping (IMMUNO-44) |
| **Reusability** | 91.2 | ↑ +3.8 | — |
| **Overall** | **86.9** | ↑ +2.1 | — |

**Top 3 open metadata exceptions:**
• \`VISITNUM\` not mapped to CDISC CDASH (12 series — ONCOLOGY-301, Covance)
• Protocol version mismatch "v1.8 vs v2.3" (CARDIO-88, Medidata)
• Missing \`ImageEndpointType\` controlled vocabulary (RESP-22, BioClinica)

**Studies at risk of falling below FAIR threshold (80):** RESP-22 (68), IMMUNO-44 (71)`,
      sources: ["FAIR Engine · Run 2026-04-18", "Quality Exception Queue · 7 open items", "CDISC CDASH Mapping v3.1"],
      confidence: 0.97,
      followUps: [
        "What exceptions need urgent remediation for RESP-22?",
        "Which vendor has the worst metadata completeness?",
        "How do I improve the Interoperability score?",
      ],
    },
  },
  {
    patterns: [/vendor.*(sla|compliance|below|performance|rate)/i, /sla.*(vendor|compl|miss)/i],
    response: {
      answer: `**Vendor SLA Compliance — Last 90 Days**

| Vendor | On-Time Delivery | DICOM Quality | Metadata Completeness | Overall SLA |
|--------|-----------------|---------------|----------------------|-------------|
| LabCorp | 100% ✓ | 97.8% ✓ | 99% ✓ | **Exceeding** |
| IQVIA | 97% ✓ | 94.2% ✓ | 96% ✓ | **Compliant** |
| Covance | 88% ⚠ | 88.1% ⚠ | 90% ⚠ | **Watch** |
| Medidata | 84% ⚠ | 76.4% ✗ | 78% ✗ | **At Risk** |
| BioClinica | 79% ✗ | 71.2% ✗ | 70% ✗ | **Breach** |

**Action required:** BioClinica is in SLA breach for the third consecutive month on RESP-22. A formal performance improvement plan (PIP) has been initiated. Medidata has an open critical DICOM conformance issue (non-standard SOP class UID) pending vendor remediation.

**Recommended escalation:** Engage CRO governance for BioClinica RESP-22; consider site-level transfer to alternate vendor.`,
      sources: ["Vendor Registry · SLA Dashboard", "Ingestion Hub · Quality Check Batches", "Control Tower · Study Coverage Report"],
      confidence: 0.91,
      followUps: [
        "What is the BioClinica issue on RESP-22?",
        "What DICOM conformance issue does Medidata have?",
        "How many files were flagged by BioClinica last week?",
      ],
    },
  },
  {
    patterns: [/ai.*(model|validation|lung|current|status|review)/i, /model.*(validation|deployed|training|stage)/i],
    response: {
      answer: `**AI Model Registry — Current Status**

**Models currently in validation (2):**
• \`Tumour Volume Tracker v1.0\` — Modality: CT · Study: ONCOLOGY-301 · AUC: 0.928 · Dice: 0.876
  → External validation on hold-out set complete. Governance review scheduled 2026-04-28.
• \`Cardiac EF Detector v0.3\` — Modality: US · Study: CARDIO-88 · AUC: 0.851
  → Sensitivity analysis ongoing. Bias check (age/sex stratification) pending.

**Deployed models (2):**
• \`Lung Nodule Segmentation v1.3\` — Dice: 0.892, AUC: 0.941, monitoring active (no drift detected)
• \`MedGemma Research Assistant Core v0.2\` — RAG multimodal model, AUC: 0.962

**In development (2):**
• \`Brain Lesion Detector (FLAIR)\` — Data preparation phase
• \`Multi-Site MRI Harmonisation\` — Annotation in progress (186/312 subjects labelled)

**Platform summary:** 6 total models · 2 deployed · 2 in validation · 2 in development`,
      sources: ["AI Factory · Model Registry 2026-04-22", "MONAI Platform · Inference Metrics", "Governance · Model Review Queue"],
      confidence: 0.96,
      followUps: [
        "What are the performance metrics for the Lung Nodule model?",
        "When is the Tumour Volume Tracker governance review?",
        "Has any deployed model detected drift recently?",
      ],
    },
  },
  {
    patterns: [/lung.*(nodule|model|segment|performance)/i, /nodule.*(segm|model|dice)/i],
    response: {
      answer: `**Lung Nodule Segmentation Pipeline v1.3 — Performance Report**

**Model:** Lung Nodule Segmentation Pipeline v1.3
**Architecture:** MONAI SegResNet · Modality: CT · Study: ONCOLOGY-301
**Status:** ✅ Deployed · Monitoring active · No drift detected (last check: 6h ago)

**Validation Metrics (hold-out set, n=62):**
| Metric | Value | Benchmark | Status |
|--------|-------|-----------|--------|
| Dice Coefficient | **0.892** | > 0.85 | ✓ Pass |
| Sensitivity | **0.914** | > 0.90 | ✓ Pass |
| Specificity | **0.971** | > 0.95 | ✓ Pass |
| AUC | **0.941** | > 0.92 | ✓ Pass |
| Mean Inference Time | **4.2 min/series** | < 8 min | ✓ Pass |

**Training data:** 1,012 PET/CT series from ONCOLOGY-301 (Covance) · FAIR score 88 · 5-fold cross-validation
**Last training run:** 2026-03-22 · GPU: NVIDIA A100 · Duration: 6h 14m
**Governance approval:** Approved 2026-04-02 · Reviewer: Dr. A. Patel`,
      sources: ["AI Factory · Lung Nodule v1.3 Model Card", "MONAI Train · Run logs 2026-03-22", "Governance · Approval Record #AI-2026-011"],
      confidence: 0.98,
      followUps: [
        "Is there any drift detected in the deployed models?",
        "What training data was used for this model?",
        "Compare this model against the Tumour Volume Tracker",
      ],
    },
  },
  {
    patterns: [/ingestion.*(status|pipeline|latest|batch|recent)/i, /dicom.*(ingest|batch|vendor|upload)/i],
    response: {
      answer: `**Ingestion Pipeline — Current Status**

**Active pipeline:** MONAI Orchestrated Ingestion (7-stage)
**Last 24h summary:**
• Files received: **211** across 3 vendors
• Successfully processed end-to-end: **206** (97.6%)
• Currently in pipeline: 5 files (de-identification stage)
• Errors: 3 — all from BioClinica (RESP-22) · quarantined pending vendor review

**Streaming pipeline (Kafka):**
• Events/hour: **35,025** across 10 active topics
• Consumer lag: 49 ms avg (healthy)
• 1 degraded topic: \`dicom.ingest.raw\` — BioClinica partition (lag: 211 ms)

**Recent batch highlights:**
| Batch ID | Study | Vendor | Files | Status |
|----------|-------|--------|-------|--------|
| IQ-2026-041-NEURO | NEURO-115 | IQVIA | 48 | ✅ Complete |
| CV-2026-040-ONCO | ONCOLOGY-301 | Covance | 62 | ✅ Complete (7 flagged) |
| BC-2026-037-RESP | RESP-22 | BioClinica | 41 | ⚠ 4 failed (PHI detected in 1) |`,
      sources: ["Ingestion Hub · Pipeline Monitor", "Streaming Monitor · Topic Health", "AI Quality Checks · Batch Log"],
      confidence: 0.93,
      followUps: [
        "What is the BioClinica PHI detection issue?",
        "Which Kafka topics are degraded?",
        "Show quality check results for the Covance batch",
      ],
    },
  },
  {
    patterns: [/phi|de.?ident|residual.*(phi|patient)|quarantin/i],
    response: {
      answer: `**PHI Detection Alert — RESP-22 · BioClinica**

⚠️ **Critical Issue Detected** (Auto-quarantined · Data Steward notified)

**File:** \`R0022-031-IT-009_CR_BL.dcm\`
**Batch:** BC-2026-037-RESP · RESP-22 · BioClinica
**Check type:** De-identification validation
**Finding:** DICOM tag \`(0010,0010) PatientName\` not cleared — residual PHI in header

**Automated actions taken:**
1. File immediately quarantined (moved to secure review store)
2. Alert dispatched to Data Steward (response time: < 5 min SLA)
3. Audit trail event logged (immutable, SHA-256 hash)
4. Batch processing paused for remaining RESP-22 BioClinica files
5. Incident ticket raised: INC-2026-0089

**Root cause (preliminary):** BioClinica uses a custom de-identification profile not aligned with Roche DI-Profile v3.1. Their DICOM toolkit version (3.6.2) does not handle private manufacturer tags. Vendor has been notified.

**Resolution path:** Vendor must update to Roche-certified de-identification toolkit v4.x. Estimated remediation: 48-72 hours.`,
      sources: ["AI Quality Checks · Flagged Issues Log", "Audit Trail · INC-2026-0089", "De-identification Service · PHI Scanner"],
      confidence: 0.99,
      followUps: [
        "What is BioClinica's overall SLA compliance?",
        "What is Roche DI-Profile v3.1?",
        "How many files from BioClinica are currently quarantined?",
      ],
    },
  },
  {
    patterns: [/compliance.*(score|overall|rate|percent)/i, /regulatory.*(status|gcp|fda|21 cfr|annex)/i, /gxp|21.?cfr/i],
    response: {
      answer: `**Regulatory Compliance — Platform Summary**

**Overall Compliance Score: 87.4%** (↑ 2.1pp this month)
**GxP Readiness:** In Progress — targeting Q3 2026 full certification

| Framework | Score | Status | Gap |
|-----------|-------|--------|-----|
| ICH E6 (R3) GCP | 94.2% | ✅ Compliant | — |
| FDA 21 CFR Part 11 | 91.8% | ✅ Compliant | Minor e-record controls gap |
| EU Annex 11 | 78.5% | ⚠ Partial | Audit trail export format |
| EMA BIMI Guidance | 88.1% | ✅ Compliant | — |
| GDPR / Data Privacy | 95.0% | ✅ Compliant | — |
| HIPAA / PHI Controls | 97.2% | ✅ Compliant | — |
| ISO 27001 | 82.3% | ⚠ Partial | Penetration test overdue |
| FAIR Data Principles | 76.4% | ⚠ Partial | RESP-22, IMMUNO-44 below threshold |

**Open exceptions:** 5 (1 critical PHI, 2 high, 2 medium)
**Audit trail:** 18,420 events in last 24h · immutable · SHA-256 verified
**RBAC Coverage:** 96.8% of users have roles assigned`,
      sources: ["Governance · Compliance Dashboard", "Audit Trail · 24h Summary", "RBAC Registry · April 2026"],
      confidence: 0.95,
      followUps: [
        "What are the EU Annex 11 gaps?",
        "How many open exceptions are critical?",
        "What is the RBAC coverage breakdown by role?",
      ],
    },
  },
  {
    patterns: [/exception|open.*(issue|problem|error)|quality.*(exception|issue)/i],
    response: {
      answer: `**Open Quality Exceptions — Current Queue**

**Total open exceptions: 5** (1 critical, 2 high, 2 medium)

**Critical (immediate action required):**
• \`QE-2026-041\` — Residual PHI in BioClinica DICOM file (RESP-22) · Assigned: Data Steward · SLA: 4h

**High severity:**
• \`QE-2026-038\` — Non-standard SOP class UID · Medidata · CARDIO-88 · Pending vendor fix (est. 5 days)
• \`QE-2026-035\` — VISITNUM missing in 7 Covance series · ONCOLOGY-301 · EDC lookup in progress

**Medium severity:**
• \`QE-2026-033\` — Collimation artifact in 2 CR images · BioClinica · RESP-22 · Re-acquisition requested
• \`QE-2026-030\` — Gain setting outside protocol window · Medidata · CARDIO-88 · Radiologist review scheduled

**Auto-remediated in last 7d:** 8 exceptions resolved via Agentic Workflow (Auto-FAIRify)
**Average time to resolve (all time):** 3.2 days`,
      sources: ["Governance · Exception Queue", "AI Quality Checks · Flagged Issues", "Agentic Workflows · Remediation Log"],
      confidence: 0.93,
      followUps: [
        "What is the BioClinica PHI issue?",
        "How does the auto-remediation workflow work?",
        "Show all open exceptions for ONCOLOGY-301",
      ],
    },
  },
  {
    patterns: [/drift|model.*(monitor|degrad|perform|decay)/i, /inference.*(drift|shift|degr)/i],
    response: {
      answer: `**AI Model Drift Monitoring — Latest Report**

**Monitoring cadence:** Every 6 hours (Agentic Workflow: AI Model Drift Monitor)
**Last run:** 6h ago · Status: ✅ No critical drift detected

| Model | Baseline Dice | Current Dice | Δ | Drift Alert? |
|-------|--------------|-------------|---|-------------|
| Lung Nodule Seg v1.3 | 0.892 | 0.889 | -0.003 | ✅ No (< 3% threshold) |
| Tumour Volume Tracker | — | Validation stage | — | Not applicable |
| MedGemma Core v0.2 | AUC 0.962 | AUC 0.960 | -0.002 | ✅ No |

**Long-term trend:** Lung Nodule model showing very slight performance decline over 90 days (-0.8%). Within acceptable bounds. Next scheduled retraining evaluation: 2026-06-01.

**Drift threshold policy:** Alert triggered if Dice score drops > 3% from deployment baseline or if AUC drops > 0.02. Triggers Governance review + optional retraining job.

**Last drift alert (resolved):** 2025-12-14 · Brain MRI Harmonisation model retrained and re-deployed within 72h.`,
      sources: ["AI Factory · Monitoring Dashboard", "Agentic Workflows · Drift Monitor Run Log", "Governance · Model Performance Policy v2"],
      confidence: 0.94,
      followUps: [
        "When will the Lung Nodule model be retrained?",
        "What triggers a drift alert?",
        "Show all agentic workflows related to AI models",
      ],
    },
  },
  {
    patterns: [/agentic|workflow.*(auto|trigger|pipeline|orchestrat)/i, /auto.*fair|auto.*ingest/i],
    response: {
      answer: `**Agentic Workflows — Active Pipelines**

The platform runs **4 active autonomous workflows** (1 paused):

**1. Auto-FAIRify on Ingest** ✅ Active
→ Trigger: New DICOM batch received · 312 runs in last 7d · 97.4% success
→ Steps: Validate → De-identify → FAIR Score → If score < 80: raise exception → Else: commit to Lakehouse

**2. AI Model Drift Monitor** ✅ Active
→ Trigger: Every 6 hours · 28 runs (7d) · 100% success
→ Checks deployed models against baseline, logs to audit trail

**3. Missing Timepoint Escalation** ✅ Active
→ Trigger: Daily at 06:00 UTC · 7 runs (7d) · 100% success
→ Queries overdue timepoints (> 7 days), notifies Site Coordinators

**4. New AI Model Training Pipeline** ✅ Active
→ Trigger: New approved dataset in Lakehouse · 4 runs (7d) · 75% success
→ Checks FAIR ≥ 85 → Provisions MONAI GPU job → Evaluates → Submits for governance if AUC > 0.88

**5. Regulatory Submission Packager** ⏸ Paused
→ Manual trigger · Last run: 7d ago · Bundles FAIR-compliant datasets + generates CDISC CDASH manifest`,
      sources: ["Agentic Workflows · Definitions + Execution Log", "Governance · Workflow Audit Trail"],
      confidence: 0.97,
      followUps: [
        "Which workflow failed recently?",
        "How does the FAIRify workflow decide to raise an exception?",
        "Can I trigger the submission packager manually?",
      ],
    },
  },
  {
    patterns: [/control.?tower|coverage.*(study|imaging|portfolio)|missing.?timepoint|overdue/i],
    response: {
      answer: `**Image Control Tower — Portfolio Coverage**

**Overall imaging coverage: 88.6%** across 6 studies · 137 sites · 864 subjects

| Study | Coverage | Status | Missing TPs | Overdue TPs |
|-------|----------|--------|-------------|-------------|
| IMMUNO-44 | **100%** | ✅ Complete | 0 | 0 |
| DIABETES-66 | **96.5%** | ✅ On-track | 4 | 1 |
| NEURO-115 | **91.6%** | ✅ On-track | 28 | 6 |
| ONCOLOGY-301 | **85.2%** | ⚠ At-risk | 44 | 14 |
| CARDIO-88 | **82.7%** | ⚠ At-risk | 18 | 9 |
| RESP-22 | **79.8%** | 🔴 Critical | 38 | 21 |

**Total missing timepoints:** 132 · **Total overdue:** 51

**Most urgent:** RESP-22 (BioClinica) — 21 overdue timepoints + ongoing vendor issues. Missing Timepoint Escalation workflow has already notified 12 site coordinators. Escalation to Study Lead recommended.

**Modality breakdown:** MRI 39% · CT 24% · PET 16% · US 9% · CR 7% · Pathology 5%`,
      sources: ["Control Tower · Study Coverage Dashboard", "Agentic Workflows · Timepoint Escalation Log", "Study Registry · April 2026"],
      confidence: 0.96,
      followUps: [
        "What actions are being taken for RESP-22?",
        "Which sites are responsible for the most missing timepoints?",
        "How many subjects have complete imaging in ONCOLOGY-301?",
      ],
    },
  },
  {
    patterns: [/observ|service.*(health|uptime|latency)|pipeline.*(latency|trace|p95|p50)/i, /distributed.?trac/i],
    response: {
      answer: `**Platform Observability — Service Health Summary**

**Pipeline success rate (24h):** 97.8% · **Avg end-to-end latency:** 17.8s · **P95:** 28.4s

| Service | Uptime | P50 | P95 | Error Rate | Health |
|---------|--------|-----|-----|------------|--------|
| API Gateway | 99.98% | 120ms | 890ms | 0.02% | ✅ |
| DICOM Validator | 99.91% | 340ms | 2.1s | 0.41% | ✅ |
| De-identification | 99.99% | 2.8s | 6.2s | 0.01% | ✅ |
| Metadata Tagger | 100% | 1.4s | 3.8s | 0% | ✅ |
| FAIR Engine | 99.96% | 1.1s | 3.2s | 0.04% | ✅ |
| EDC Bridge | 99.72% | 4.2s | 9.8s | 0.28% | ⚠ |
| Lakehouse Writer | 99.97% | 2.9s | 6.4s | 0.03% | ✅ |

**Performance concern:** EDC Bridge has the highest error rate (0.28%) and worst P95 latency (9.8s). Root cause: intermittent timeouts from the clinical data EDC system (Medidata Rave). Known issue — engineering ticket open.

**Total traces (24h):** 18,420 · **Errors:** 405 · **Warnings:** 912`,
      sources: ["Observability · Service Health", "Distributed Trace · 24h Summary", "Incident Log · EDC Bridge Timeout"],
      confidence: 0.95,
      followUps: [
        "What is the EDC Bridge issue?",
        "Which files had trace errors in the last hour?",
        "What is the average time for de-identification?",
      ],
    },
  },
  {
    patterns: [/catalog|asset.*(govern|registry|browse|search)/i, /data.*(catalog|asset|inventory)/i],
    response: {
      answer: `**Data Catalog — Asset Summary**

**Total governed assets: 12** · 4 datasets · 4 AI models · 4 pipelines
**AI-ready assets:** 8 of 12 · **Average FAIR score:** 86.2

**Datasets (4):**
| Name | Study | Subjects | FAIR | Access Tier |
|------|-------|----------|------|-------------|
| NEURO-115 T1 MRI Collection | NEURO-115 | 312 | 92 | Governed Research |
| ONCOLOGY-301 PET/CT Corpus | ONCOLOGY-301 | 198 | 88 | Governed Research |
| CARDIO-88 Echo Validation Set | CARDIO-88 | 88 | 79 | Curated Metadata |
| IMMUNO-44 Whole Slide Images | IMMUNO-44 | 44 | 71 | Raw DICOM |

**Models (4):** MedGemma Core v0.2 (AUC 0.962) · Lung Nodule Seg v1.3 · Tumour Volume Tracker · Cardiac EF Detector
**Pipelines (4):** Lung Nodule Seg Pipeline · FAIR Harmonisation v2 · Clinical EDC Bridge v3 · Auto-FAIR Ingest

**New this week:** 3 assets added (RESP-22 Chest X-Ray baseline, Cardiac EF model v0.3, EDC Bridge v3)`,
      sources: ["Data Catalog · Asset Registry v2", "AI Factory · Model Registry", "Pipeline Registry · April 2026"],
      confidence: 0.94,
      followUps: [
        "Which datasets are AI-ready?",
        "What is the access policy for Governed Research tier?",
        "Show me all oncology datasets",
      ],
    },
  },
  {
    patterns: [/streaming|kafka|kinesis|topic|consumer.?lag|throughput/i],
    response: {
      answer: `**Streaming Pipeline — Kafka / Kinesis Status**

**Platform throughput:** 35,025 events/hour · 100 KB/s · Uptime: 99.93%

| Topic | Events/hr | Consumer Lag | Status |
|-------|-----------|-------------|--------|
| dicom.ingest.raw (IQVIA) | 4,820 | 42ms | ✅ Healthy |
| dicom.ingest.raw (Covance) | 3,105 | 18ms | ✅ Healthy |
| dicom.deidentify.out | 7,200 | 125ms | ⚠ Warning |
| dicom.validate.results | 6,950 | 9ms | ✅ Healthy |
| fair.metadata.scored | 6,890 | 0ms | ✅ Healthy |
| ai.inference.triggers | 1,240 | 77ms | ⚠ Warning |
| lakehouse.commit.events | 6,720 | 5ms | ✅ Healthy |
| dicom.ingest.raw (BioClinica) | 1,870 | **211ms** | 🔴 Degraded |

**Alerts:** 2 topics in warning, 1 degraded (BioClinica consumer group falling behind — correlates with vendor-side PHI remediation pause)

**Healthy/Warning/Degraded:** 7 / 2 / 1`,
      sources: ["Streaming Monitor · Topic Health Dashboard", "Kafka Consumer Group Metrics · 2026-04-22"],
      confidence: 0.93,
      followUps: [
        "Why is the BioClinica topic degraded?",
        "What does consumer lag mean for data freshness?",
        "Show the 24h throughput trend",
      ],
    },
  },
  {
    patterns: [/quality.*(check|score|batch|pass|fail|rate)/i, /dicom.*(valid|confor|quality)/i],
    response: {
      answer: `**AI Quality Checks — Batch Summary**

**Total files checked (all time):** 211 · **Pass rate:** 85.8% · **Avg quality score:** 85.5

| Batch | Study | Vendor | Files | Passed | Flagged | Failed | Score |
|-------|-------|--------|-------|--------|---------|--------|-------|
| IQ-2026-041-NEURO | NEURO-115 | IQVIA | 48 | 46 | 2 | 0 | 94.2 |
| LC-2026-039-IMMU | IMMUNO-44 | LabCorp | 36 | 36 | 0 | 0 | 97.8 |
| CV-2026-040-ONCO | ONCOLOGY-301 | Covance | 62 | 54 | 7 | 1 | 88.1 |
| MD-2026-038-CARD | CARDIO-88 | Medidata | 24 | 17 | 5 | 2 | 76.4 |
| BC-2026-037-RESP | RESP-22 | BioClinica | 41 | 28 | 9 | **4** | 71.2 |

**Check pass rates:** De-identification 99.8% · Conformance 96.4% · Completeness 91.2% · Consistency 89.1% · Image Quality (AI) 87.3%

**1 critical issue:** Residual PHI detected in RESP-22 BioClinica file — quarantined immediately
**Auto-remediated:** 8 exceptions resolved by Auto-FAIRify workflow`,
      sources: ["AI Quality Checks · Batch Reports", "Flagged Issues Queue · 2026-04-22", "De-identification Service · PHI Scanner"],
      confidence: 0.96,
      followUps: [
        "What exactly was the PHI issue in RESP-22?",
        "How does the AI image quality check work?",
        "Compare IQVIA vs BioClinica quality scores",
      ],
    },
  },
  {
    patterns: [/medgemma|research.*(assistant|query)|rag|multimodal.*model/i],
    response: {
      answer: `**MedGemma Research Assistant Core v0.2 — Model Profile**

**Architecture:** Google MedGemma · RAG-augmented · Multimodal (text + imaging metadata)
**Status:** ✅ Deployed · AUC: 0.962 · No drift detected
**Use case:** Natural language queries over curated imaging metadata, FAIR assessments, study records, and pipeline logs

**Capabilities:**
• Query study metadata, FAIR scores, vendor compliance, AI model status
• Summarise quality check findings and compliance reports
• Cross-reference DICOM data with clinical EDC records
• Generate draft imaging review summaries (requires human validation)
• Explain platform anomalies and suggest remediation steps

**Limitations:**
• Cannot access raw DICOM pixel data (privacy by design)
• Cannot make clinical diagnoses or treatment recommendations
• Outputs must be validated by qualified scientific/clinical personnel
• Knowledge base is scoped to this platform's data only

**Data sources indexed:** 12 catalog assets · 18,420 audit events · 5 active studies · real-time ingestion logs`,
      sources: ["AI Factory · MedGemma Model Card v0.2", "Research Assistant · System Documentation", "Data Catalog · Asset #c4"],
      confidence: 0.97,
      followUps: [
        "What are the main example queries I can ask?",
        "Can this assistant access patient-level data?",
        "How often is the knowledge base updated?",
      ],
    },
  },
  {
    patterns: [/rbac|role.*(access|user|permiss)|user.*(access|role|permiss)/i, /access.*(control|policy|tier)/i],
    response: {
      answer: `**RBAC & User Access Control — Current State**

**RBAC Coverage:** 96.8% of active users have roles assigned (3 pending role assignment)
**Active platform users:** 18 · Last 30 days active: 14

| Role | Users | Key Permissions |
|------|-------|-----------------|
| Data Steward | 4 | Full lakehouse access, exception management, vendor comms |
| AI Engineer | 3 | AI Factory, model registry, training jobs |
| Clinical Reviewer | 4 | Read-only dataset access, annotation review |
| Regulatory Affairs | 3 | Governance, compliance dashboard, submission packager |
| Platform Admin | 2 | Full admin, RBAC management, system config |
| Site Coordinator | 2 | Study onboarding, ingestion status for assigned studies |

**Access tiers:**
• **Raw DICOM:** Platform Admin, Data Steward only
• **Curated Metadata:** + AI Engineer, Clinical Reviewer
• **Governed Research:** All roles (with study assignment)
• **AI Registry:** + AI Engineer

**Open RBAC actions:** 3 users pending role assignment (new joiners from Q2 2026 onboarding)`,
      sources: ["Governance · RBAC Registry April 2026", "Platform Users · Access Log", "IAM · Okta Group Sync"],
      confidence: 0.95,
      followUps: [
        "Who are the Data Stewards on the platform?",
        "What access does a Clinical Reviewer have to raw data?",
        "How is RBAC enforced in the data access layer?",
      ],
    },
  },
];

// Default response when no pattern matches
const defaultResponse = (query: string): KBResponse => ({
  answer: `**Research Assistant — Platform Query**

I've searched the platform knowledge base for: *"${query}"*

While I don't have a specific pre-configured response for this exact query, here's what I can tell you based on current platform state:

**Platform at a glance (2026-04-22):**
• **9 studies** onboarded · **864 subjects** enrolled across 6 active studies
• **18,420 DICOM files** ingested in last 24h · 97.8% pipeline success rate
• **86.9 average FAIR score** across all governed datasets
• **6 AI models** in registry: 2 deployed, 2 in validation, 2 in development
• **87.4% overall compliance** (FDA 21 CFR Pt 11: 91.8%, GDPR: 95%)
• **5 open quality exceptions** (1 critical PHI issue — BioClinica RESP-22)

**Try asking about:**
• Specific studies (NEURO-115, ONCOLOGY-301, CARDIO-88)
• Vendor SLA compliance or DICOM quality
• AI model performance or drift
• FAIR scores and metadata exceptions
• Ingestion pipeline or streaming status
• Governance, compliance, or RBAC
• Agentic workflows or quality checks

*All responses are for research and demonstration purposes only.*`,
  sources: ["Platform · Live Dashboard", "Study Registry · April 2026", "AI Factory · Model Registry"],
  confidence: 0.72,
  followUps: [
    "What is the overall platform compliance score?",
    "Which vendor has the worst SLA compliance?",
    "Show me AI models currently in validation",
  ],
});

function matchQuery(query: string): KBResponse {
  for (const entry of KB) {
    if (entry.patterns.some((p) => p.test(query))) {
      return entry.response;
    }
  }
  return defaultResponse(query);
}

// ─── Markdown-like renderer ──────────────────────────────────────────────────

function RenderAnswer({ text }: { text: string }) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  const renderInline = (str: string) => {
    const parts = str.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((p, idx) => {
      if (p.startsWith("**") && p.endsWith("**")) return <strong key={idx}>{p.slice(2, -2)}</strong>;
      if (p.startsWith("`") && p.endsWith("`")) return <code key={idx} className="bg-slate-100 text-[#003DA5] text-xs px-1.5 py-0.5 rounded font-mono">{p.slice(1, -1)}</code>;
      return p;
    });
  };

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { elements.push(<div key={i} className="h-2" />); i++; continue; }

    // Table
    if (line.trim().startsWith("|") && i + 1 < lines.length && lines[i + 1]?.includes("---")) {
      const headerCells = line.split("|").filter((_, ci) => ci > 0 && ci < line.split("|").length - 1).map((c) => c.trim());
      i += 2; // skip separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(lines[i].split("|").filter((_, ci) => ci > 0 && ci < lines[i].split("|").length - 1).map((c) => c.trim()));
        i++;
      }
      elements.push(
        <div key={`tbl-${i}`} className="overflow-x-auto my-2">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100">
                {headerCells.map((h, hi) => <th key={hi} className="text-left px-2 py-1.5 font-semibold text-slate-700 border border-slate-200">{renderInline(h)}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                  {row.map((cell, ci) => <td key={ci} className="px-2 py-1.5 text-slate-700 border border-slate-200">{renderInline(cell)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Heading
    if (line.startsWith("**") && line.endsWith("**") && !line.slice(2).includes("**")) {
      elements.push(<p key={i} className="font-bold text-slate-900 mt-2">{line.slice(2, -2)}</p>); i++; continue;
    }

    // Horizontal rule
    if (line.trim() === "---") { elements.push(<hr key={i} className="border-slate-200 my-2" />); i++; continue; }

    // Bullet
    if (line.startsWith("• ") || line.startsWith("- ")) {
      elements.push(<li key={i} className="ml-4 text-slate-700 list-none flex gap-2"><span className="text-[#003DA5] mt-0.5">•</span><span>{renderInline(line.slice(2))}</span></li>); i++; continue;
    }

    // Numbered
    if (/^\d+\. /.test(line)) {
      const [num, ...rest] = line.split(". ");
      elements.push(<li key={i} className="ml-4 text-slate-700 list-none flex gap-2"><span className="text-[#003DA5] font-semibold min-w-[1.2rem]">{num}.</span><span>{renderInline(rest.join(". "))}</span></li>); i++; continue;
    }

    // Arrow/step
    if (line.startsWith("→")) {
      elements.push(<p key={i} className="ml-4 text-xs text-slate-500 flex gap-1"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" />{renderInline(line.slice(1).trim())}</p>); i++; continue;
    }

    // Normal paragraph
    elements.push(<p key={i} className="text-slate-700 leading-relaxed">{renderInline(line)}</p>); i++;
  }

  return <div className="space-y-0.5 text-sm">{elements}</div>;
}

// ─── Typewriter hook ─────────────────────────────────────────────────────────

function useTypewriter(target: string, speed = 8) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    if (!target) return;
    let idx = 0;
    const interval = setInterval(() => {
      idx += Math.ceil(Math.random() * 4 + speed);
      if (idx >= target.length) {
        setDisplayed(target);
        setDone(true);
        clearInterval(interval);
      } else {
        setDisplayed(target.slice(0, idx));
      }
    }, 16);
    return () => clearInterval(interval);
  }, [target, speed]);

  return { displayed, done };
}

// ─── Message Types ────────────────────────────────────────────────────────────

interface Msg {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: string[];
  confidence?: number;
  followUps?: string[];
  ts: Date;
}

function UserBubble({ msg }: { msg: Msg }) {
  return (
    <div className="flex gap-3 flex-row-reverse">
      <div className="w-8 h-8 rounded-full bg-[#003DA5] flex items-center justify-center flex-shrink-0">
        <User className="w-4 h-4 text-white" />
      </div>
      <div className="flex flex-col items-end gap-1 max-w-lg">
        <div className="rounded-2xl rounded-tr-sm px-4 py-2.5 bg-[#003DA5] text-white text-sm leading-relaxed">{msg.text}</div>
        <p className="text-xs text-slate-400">{msg.ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
      </div>
    </div>
  );
}

function AssistantBubble({ msg, onFollowUp }: { msg: Msg; onFollowUp: (q: string) => void }) {
  const { displayed, done } = useTypewriter(msg.text, 12);

  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#003DA5] to-[#7c3aed] flex items-center justify-center flex-shrink-0 shadow">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 min-w-0 space-y-2">
        <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm">
          {done ? <RenderAnswer text={msg.text} /> : <RenderAnswer text={displayed} />}
          {!done && <span className="inline-block w-1.5 h-4 bg-[#003DA5] ml-1 animate-pulse rounded-sm" />}
        </div>

        {done && msg.confidence && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400">Confidence:</span>
            <div className="flex items-center gap-1.5">
              <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-[#003DA5]" style={{ width: `${msg.confidence * 100}%` }} />
              </div>
              <span className="text-xs font-semibold text-[#003DA5]">{Math.round(msg.confidence * 100)}%</span>
            </div>
          </div>
        )}

        {done && msg.sources && msg.sources.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {msg.sources.map((src, i) => (
              <span key={i} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-mono">{src}</span>
            ))}
          </div>
        )}

        {done && msg.followUps && msg.followUps.length > 0 && (
          <div className="flex flex-col gap-1 pt-1">
            <p className="text-xs text-slate-400 flex items-center gap-1"><Sparkles className="w-3 h-3" />Suggested follow-ups</p>
            <div className="flex flex-wrap gap-1.5">
              {msg.followUps.map((q) => (
                <button key={q} onClick={() => onFollowUp(q)} className="text-xs px-3 py-1 rounded-full border border-slate-200 text-slate-600 bg-white hover:border-[#003DA5] hover:text-[#003DA5] hover:bg-blue-50 transition-colors text-left">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs text-slate-400">{msg.ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
      </div>
    </div>
  );
}

// ─── Suggested query categories ──────────────────────────────────────────────

const CATEGORIES = [
  { label: "Studies & Data", icon: Database, queries: [
    "How many MRI datasets are available for NEURO-115?",
    "What is the FAIR score breakdown for all studies?",
    "Which studies have AI-ready datasets?",
  ]},
  { label: "AI Models", icon: BrainCircuit, queries: [
    "Show AI models currently in validation",
    "What are the Lung Nodule Segmentation model metrics?",
    "Has any deployed model detected drift recently?",
  ]},
  { label: "Quality & Compliance", icon: Shield, queries: [
    "What is the overall platform compliance score?",
    "Show all open quality exceptions",
    "Was any PHI detected in recent batches?",
  ]},
  { label: "Pipeline & Vendors", icon: Activity, queries: [
    "Which vendors have SLA compliance below 85%?",
    "What is the current ingestion pipeline status?",
    "Show the streaming pipeline health",
  ]},
  { label: "Operations", icon: BarChart2, queries: [
    "Show the platform observability summary",
    "What agentic workflows are currently active?",
    "What is the imaging coverage across all studies?",
  ]},
];

// ─── Main component ───────────────────────────────────────────────────────────

export default function Assistant() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    });
  }, []);

  useEffect(scrollToBottom, [messages.length, thinking, scrollToBottom]);

  const sendMessage = useCallback((text: string) => {
    if (!text.trim() || thinking) return;
    const userMsg: Msg = { id: `u-${Date.now()}`, role: "user", text: text.trim(), ts: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);

    // Short realistic delay then stream the response
    const delay = 600 + Math.random() * 400;
    setTimeout(() => {
      const { answer, sources, confidence, followUps } = matchQuery(text);
      const botMsg: Msg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: answer,
        sources,
        confidence,
        followUps,
        ts: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setThinking(false);
    }, delay);
  }, [thinking]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 56px)" }}>
      {/* Header */}
      <div className="bg-gradient-to-r from-[#003DA5] to-[#4c1d95] text-white px-8 py-6 flex-shrink-0">
        <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-0.5">MedGemma · RAG Multimodal</p>
            <h1 className="text-xl font-bold tracking-tight">Imaging Research Assistant</h1>
            <p className="text-blue-200 text-xs mt-0.5">Natural language queries over platform data — studies, models, compliance, ingestion & more</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-400/20 border border-amber-400/40 rounded-lg">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
            <span className="text-xs font-semibold text-amber-200">Research use only — not for clinical decisions</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Left sidebar — query suggestions */}
        <div className="w-56 shrink-0 border-r bg-slate-50 flex flex-col overflow-y-auto">
          <div className="p-3 border-b">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />Query Topics
            </p>
          </div>
          <div className="flex flex-col gap-0.5 p-2">
            {CATEGORIES.map((cat, idx) => (
              <div key={cat.label}>
                <button onClick={() => setActiveCategory(activeCategory === idx ? -1 : idx)} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs font-medium transition-colors ${activeCategory === idx ? "bg-[#003DA5] text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                  <cat.icon className="w-3.5 h-3.5 flex-shrink-0" />
                  {cat.label}
                </button>
                {activeCategory === idx && (
                  <div className="ml-3 mt-1 space-y-1 pb-1">
                    {cat.queries.map((q) => (
                      <button key={q} onClick={() => sendMessage(q)} className="w-full text-left text-xs text-slate-500 px-2 py-1.5 rounded hover:bg-blue-50 hover:text-[#003DA5] transition-colors leading-snug">
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col min-w-0">
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {messages.length === 0 && (
              <div className="max-w-2xl mx-auto text-center py-12">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#003DA5] to-[#7c3aed] flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Bot className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-slate-800 mb-1">How can I help you?</h2>
                <p className="text-sm text-slate-500 mb-6">Ask me anything about studies, AI models, compliance, ingestion, vendors, or platform health. Select a topic on the left or type your question below.</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {["What is the FAIR score for NEURO-115?", "Which vendors have SLA issues?", "Show AI models in validation"].map((q) => (
                    <button key={q} onClick={() => sendMessage(q)} className="text-xs px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 bg-white hover:border-[#003DA5] hover:text-[#003DA5] hover:bg-blue-50 transition-colors">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) =>
              msg.role === "user"
                ? <UserBubble key={msg.id} msg={msg} />
                : <AssistantBubble key={msg.id} msg={msg} onFollowUp={sendMessage} />
            )}

            {thinking && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#003DA5] to-[#7c3aed] flex items-center justify-center flex-shrink-0 shadow">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm flex items-center gap-2">
                  <span className="text-xs text-slate-400">Searching platform knowledge base</span>
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#003DA5] animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />)}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex-shrink-0 px-6 py-4 border-t bg-white">
            <div className="flex gap-3 items-end bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus-within:border-[#003DA5] focus-within:ring-2 focus-within:ring-[#003DA5]/10 transition-all">
              <textarea
                className="flex-1 text-sm outline-none resize-none bg-transparent text-slate-800 placeholder-slate-400 min-h-[36px] max-h-28 leading-relaxed"
                placeholder="Ask about studies, AI models, vendors, compliance, ingestion pipeline…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || thinking}
                className="w-9 h-9 rounded-lg bg-[#003DA5] text-white flex items-center justify-center hover:bg-[#002d7a] transition-colors disabled:opacity-30 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 text-center">Responses are for research and demonstration only. Not for clinical use.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
