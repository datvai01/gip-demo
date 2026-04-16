import { Router, type IRouter } from "express";
import { db, assistantMessagesTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

const MOCK_RESPONSES: Record<string, { message: string; sources: Array<{ field: string; value: string; studyId?: string }> }> = {
  default: {
    message: "Based on my analysis of the imaging metadata and study records, I can provide the following summary. Please note this is for research and demonstration purposes only, and findings require validation by qualified scientific and clinical personnel before any use in regulated contexts.",
    sources: [
      { field: "Study Metadata Index", value: "Roche Imaging Platform - Demo Dataset", studyId: "RO-204" },
      { field: "MONAI Pipeline Log", value: "Preprocessing validation complete - 2024-11-15" },
    ],
  },
};

const generateResponse = (message: string): { message: string; sources: Array<{ field: string; value: string; studyId?: string }>; confidence: number } => {
  const lowerMsg = message.toLowerCase();

  if (lowerMsg.includes("image quality") || lowerMsg.includes("quality issue")) {
    return {
      message: `**Image Quality Summary for Study RO-204** (PROTOTYPE ANALYSIS - NOT FOR CLINICAL USE)\n\nAnalysis of 847 imaging series in Study RO-204 reveals the following quality findings:\n\n• **28 series flagged** for sub-optimal SNR (signal-to-noise ratio below protocol threshold of 18 dB)\n• **12 series** exhibit motion artifacts exceeding acceptable limits per acquisition protocol v2.3\n• **3 sites** (Hamburg DE, Lyon FR, Boston US) show systematic protocol deviation on TR/TE parameters\n• Overall quality score: **84.2/100** — above threshold but below the 90+ target\n\nRecommended actions: Re-acquisition requested for 8 critical endpoint series. Protocol retraining scheduled for 3 sites.\n\n*Sources cited from MONAI QC pipeline output and DICOM validation logs.*`,
      sources: [
        { field: "MONAI QC Pipeline Output", value: "Study RO-204 - Run 2024-11-15T09:23:00Z", studyId: "RO-204" },
        { field: "DICOM Validation Log", value: "847 series validated, 43 flagged", studyId: "RO-204" },
        { field: "Site Compliance Report", value: "Q4 2024 - Hamburg, Lyon, Boston", studyId: "RO-204" },
      ],
      confidence: 0.87,
    };
  }

  if (lowerMsg.includes("metadata") || lowerMsg.includes("missing field")) {
    return {
      message: `**Metadata Completeness Analysis** (PROTOTYPE ANALYSIS - NOT FOR CLINICAL USE)\n\nFor the current MRI batch (Batch ID: BTC-2024-089) in Study RO-204:\n\n**Missing or non-conformant fields detected:**\n• \`USUBJID\` (Patient Clinical Identifier) — missing in 14 of 62 series\n• \`Acquisition Protocol Version\` — value "v1.8" does not match expected "v2.3"\n• \`Study Timepoint Label\` — free-text format; not mapped to controlled vocabulary\n• \`Imaging Endpoint Type\` — absent in all series from 2 sites\n• \`DICOM Study Instance UID\` linkage to clinical identifier — 8 series unlinked\n\n**Recommended remediation:** Contact IQVIA imaging operations to resubmit header corrections. Estimated resolution time: 48-72 hours.\n\n*Confidence: HIGH — based on direct DICOM header parsing and CDISC mapping rules.*`,
      sources: [
        { field: "DICOM Header Parser", value: "BTC-2024-089 - 62 series analyzed", studyId: "RO-204" },
        { field: "CDISC CDASH Mapping Rules v3.1", value: "Required fields: USUBJID, VISITNUM, EPOCH" },
        { field: "FAIR Completeness Index", value: "Score: 71/100 - 14 critical fields missing" },
      ],
      confidence: 0.93,
    };
  }

  if (lowerMsg.includes("lesion") || lowerMsg.includes("tumor") || lowerMsg.includes("progression")) {
    return {
      message: `**Lesion Progression Pattern Analysis — Mock Cases** (PROTOTYPE ONLY - SYNTHETIC DATA - NOT FOR CLINICAL USE)\n\nComparison across 3 mock subject cohorts (RO204-001, RO204-047, RO204-103) at Weeks 0, 6, 12, 24:\n\n• **Subject RO204-001:** Target lesion SLD reduction of 34% by Week 12 — consistent with partial response (PR) per RECIST 1.1 criteria\n• **Subject RO204-047:** Stable disease observed through Week 24. No new lesions. SLD change: -8% (within SD bounds)\n• **Subject RO204-103:** Progressive disease confirmed at Week 6 — 23% SLD increase + 2 new lesions identified\n\n**Note:** These are MONAI-generated measurements on synthetic imaging data for prototype demonstration. All AI-derived measurements require radiologist verification and clinical adjudication before any endpoint assessment.\n\n*Source: MONAI Lesion Segmentation v2.1 inference outputs on mock study dataset*`,
      sources: [
        { field: "MONAI Lesion Segmentation v2.1", value: "Synthetic cohort analysis - Mock data only", studyId: "RO-204" },
        { field: "RECIST 1.1 Criteria", value: "Applied for response assessment" },
        { field: "Imaging Endpoint Database", value: "Weeks 0/6/12/24 timepoints" },
      ],
      confidence: 0.79,
    };
  }

  if (lowerMsg.includes("review summary") || lowerMsg.includes("draft") || lowerMsg.includes("imaging review")) {
    return {
      message: `**Draft Imaging Review Summary for Study RO-204** (PROTOTYPE DRAFT - REQUIRES HUMAN REVIEW AND VALIDATION)\n\n---\n**Study:** RO-204 | **Period:** Q4 2024 | **Prepared by:** Roche IIP Research Assistant (Prototype)\n\n**Executive Summary**\nStudy RO-204 is tracking on schedule with 847 imaging series received across 12 sites. Overall imaging quality score of 84.2 is above the minimum threshold of 80 but below the optimal target of 90+.\n\n**Key Findings**\n1. Prospective ingestion rate has improved to 78% this quarter (vs 52% baseline)\n2. Metadata completeness stands at 84% — 3 sites below the 95% SLA requirement\n3. MONAI AI pipeline processed all CT/MRI series with mean inference time of 4.2 min/series\n4. 23 open quality exceptions; 8 require urgent remediation before database lock\n\n**Recommended Actions**\n- Schedule metadata remediation call with IQVIA (Priority: High)\n- Re-acquire 8 motion-affected series at Hamburg and Boston sites\n- Escalate 3 critical FAIR metadata exceptions to Data Governance Committee\n\n*This draft was generated from prototype AI analysis and must be reviewed, corrected, and approved by a qualified Imaging Scientist or Study Lead before any official use.*`,
      sources: [
        { field: "Study RO-204 Metadata Index", value: "847 series, 12 sites, Q4 2024" },
        { field: "MONAI Pipeline Performance Logs", value: "Inference metrics Q4 2024" },
        { field: "Exception Management Queue", value: "23 open items - 8 critical" },
      ],
      confidence: 0.82,
    };
  }

  return {
    message: `**Research Assistant Response** (PROTOTYPE ONLY - NOT FOR CLINICAL USE)\n\nThank you for your query. Based on available imaging metadata and study records in the demo dataset, I've analyzed the relevant information.\n\nYour query relates to: "${message}"\n\nThis is a prototype demonstration of MedGemma-style multimodal reasoning over curated imaging metadata. In a production deployment, this assistant would retrieve and synthesize information from:\n• DICOM metadata indexes\n• Study protocol documents\n• MONAI pipeline output logs\n• Clinical data linkages\n• FAIR quality assessments\n\nFor your specific query, I would need access to the relevant study context. Please select a study from the context panel or try one of the example prompts for a more detailed demonstration.\n\n*All outputs from this assistant are for research and demonstration purposes only. No outputs should be used for diagnosis, treatment decisions, or regulated clinical purposes without full validation.*`,
    sources: [
      { field: "Roche IIP Demo Dataset", value: "Illustrative prototype data only" },
    ],
    confidence: 0.65,
  };
};

router.post("/assistant/chat", async (req, res): Promise<void> => {
  const { message, context } = req.body;
  if (!message) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const userMsg = await db.insert(assistantMessagesTable).values({
    role: "user",
    content: message,
    sources: [],
    timestamp: new Date(),
  }).returning();

  const { message: responseText, sources, confidence } = generateResponse(message);

  const sourcesArray = sources.map(s => JSON.stringify(s));
  const assistantMsg = await db.insert(assistantMessagesTable).values({
    role: "assistant",
    content: responseText,
    sources: sourcesArray,
    timestamp: new Date(),
  }).returning();

  res.json({
    id: assistantMsg[0].id.toString(),
    message: responseText,
    sources,
    confidence,
    disclaimer: "PROTOTYPE RESEARCH ASSISTANT ONLY. Not for diagnosis, treatment, or regulated clinical decision-making. All outputs require validation by qualified scientific and clinical personnel.",
    timestamp: new Date().toISOString(),
  });
});

router.get("/assistant/history", async (_req, res): Promise<void> => {
  const messages = await db.select().from(assistantMessagesTable)
    .orderBy(sql`${assistantMessagesTable.timestamp} DESC`)
    .limit(50);

  res.json(messages.reverse().map((m) => ({
    id: m.id.toString(),
    role: m.role,
    content: m.content,
    timestamp: m.timestamp.toISOString(),
    sources: m.sources.map((s) => {
      try {
        return JSON.parse(s);
      } catch {
        return { field: s, value: "" };
      }
    }),
  })));
});

export default router;
