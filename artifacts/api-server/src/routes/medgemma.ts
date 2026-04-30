import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import { GoogleAuth } from "google-auth-library";

const VERTEX_ENDPOINT_ID = process.env.VERTEX_ENDPOINT_ID;       // e.g. mg-endpoint-57dadab1-...
const VERTEX_PROJECT     = process.env.GOOGLE_CLOUD_PROJECT;      // project ID (not number)
const VERTEX_LOCATION    = process.env.GOOGLE_CLOUD_LOCATION ?? "us-central1";
const USE_VERTEX         = !!(VERTEX_ENDPOINT_ID && VERTEX_PROJECT);

const _auth = USE_VERTEX ? new GoogleAuth({ scopes: "https://www.googleapis.com/auth/cloud-platform" }) : null;

async function callVertexEndpoint(base64: string, mimeType: string, systemPrompt: string, userPrompt: string): Promise<string> {
  const client = await _auth!.getClient();
  const token  = await client.getAccessToken();

  // One-click deployed MedGemma uses chatCompletions format via :predict
  const dedicatedDomain = process.env.VERTEX_ENDPOINT_DOMAIN;
  const url = `https://${dedicatedDomain}/v1/projects/${VERTEX_PROJECT}/locations/${VERTEX_LOCATION}/endpoints/${VERTEX_ENDPOINT_ID}:predict`;

  const body = {
    instances: [{
      "@requestFormat": "chatCompletions",
      messages: [
        {
          role: "system",
          content: [{ type: "text", text: systemPrompt }],
        },
        {
          role: "user",
          content: [
            { type: "text", text: userPrompt },
            { type: "image_url", image_url: { url: `data:${mimeType};base64,${base64}` } },
          ],
        },
      ],
      max_tokens: 8192,
    }],
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(JSON.stringify({ message: text, code: res.status, status: res.statusText }));
  }

  const json = await res.json() as { predictions?: { choices?: { message?: { content?: string } }[] } };
  return json.predictions?.choices?.[0]?.message?.content ?? "";
}

const router: IRouter = Router();

// ─── Security: URL allowlist ──────────────────────────────────────────────────
// Only specific Wikimedia domains are permitted for image fetching.
// This prevents SSRF by blocking arbitrary URLs, private IPs, and other hosts.
const ALLOWED_HOSTS = new Set([
  "commons.wikimedia.org",
  "upload.wikimedia.org",
]);

const FETCH_TIMEOUT_MS = 15_000;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

function validateImageUrl(raw: unknown): { valid: true; url: URL } | { valid: false; reason: string } {
  if (!raw || typeof raw !== "string") {
    return { valid: false, reason: "url must be a non-empty string" };
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return { valid: false, reason: "url is not a valid URL" };
  }
  if (parsed.protocol !== "https:") {
    return { valid: false, reason: "only https:// URLs are permitted" };
  }
  if (!ALLOWED_HOSTS.has(parsed.hostname)) {
    return { valid: false, reason: `hostname '${parsed.hostname}' is not on the allowlist` };
  }
  return { valid: true, url: parsed };
}

async function fetchImage(url: URL): Promise<{ ok: false; status: number } | { ok: true; mimeType: string; base64: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; RocheIIP/1.0 MedGemma Research Prototype) AppleWebKit/537.36",
        Accept: "image/png,image/jpeg,image/webp,image/*;q=0.9",
        "Accept-Language": "en-US,en;q=0.5",
        Referer: "https://roche.com/",
      },
    });
    if (!res.ok) return { ok: false, status: res.status };

    // Validate resolved URL after redirects to prevent open-redirect SSRF
    try {
      const resolved = new URL(res.url);
      if (resolved.protocol !== "https:" || !ALLOWED_HOSTS.has(resolved.hostname)) {
        return { ok: false, status: 403 };
      }
    } catch {
      return { ok: false, status: 502 };
    }

    const ct = (res.headers.get("content-type") || "image/jpeg").split(";")[0].trim();
    if (!ct.startsWith("image/")) return { ok: false, status: 415 };

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength > MAX_IMAGE_BYTES) return { ok: false, status: 413 };

    return { ok: true, mimeType: ct, base64: buf.toString("base64") };
  } finally {
    clearTimeout(timer);
  }
}

// ─── System prompt ─────────────────────────────────────────────────────────────

const CLINICAL_SYSTEM_PROMPT = `You are MedGemma, Google's specialized medical AI model built on the Gemini foundation. You are analyzing medical images for the Roche Imaging Intelligence Platform (IIP) — a research prototype.

When analyzing a medical image:
1. Provide a structured radiology-style report with these sections:
   - **TECHNICAL QUALITY**: Comment briefly on image quality, positioning, and adequacy for interpretation.
   - **FINDINGS**: Describe what you observe systematically, organized by anatomical region. Be specific and use appropriate medical terminology.
   - **IMPRESSION**: Provide a concise summary (2–4 bullet points) of the key findings.
   - **CLINICAL CONSIDERATIONS**: Note any findings that may warrant follow-up or clinical correlation.

2. Always end with this disclaimer on its own line:
   ⚠️ PROTOTYPE ONLY — This analysis is AI-generated for research demonstration purposes. Not validated for clinical use. All findings require review by a qualified radiologist before any clinical decision.

3. Be thorough but concise. Use clear medical language appropriate for a clinical research setting.
4. If the image quality is limited or the image is not a genuine medical image, note this professionally and still attempt to describe what is visible.`;

// ─── Routes ───────────────────────────────────────────────────────────────────

router.get("/medgemma/proxy-image", async (req, res): Promise<void> => {
  const check = validateImageUrl(req.query.url);
  if (!check.valid) {
    res.status(400).json({ error: check.reason });
    return;
  }

  const result = await fetchImage(check.url);
  if (!result.ok) {
    res.status(502).send(`Upstream returned ${result.status}`);
    return;
  }

  const imageBuffer = Buffer.from(result.base64, "base64");
  res.setHeader("Content-Type", result.mimeType);
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.send(imageBuffer);
});

const ALLOWED_UPLOAD_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_UPLOAD_BASE64_CHARS = Math.ceil((10 * 1024 * 1024) * (4 / 3)); // ~10 MB decoded

function validateUploadedImage(
  base64: unknown,
  mimeType: unknown,
): { valid: true; base64: string; mimeType: string } | { valid: false; reason: string } {
  if (typeof base64 !== "string" || base64.length === 0) {
    return { valid: false, reason: "imageBase64 must be a non-empty string" };
  }
  if (base64.length > MAX_UPLOAD_BASE64_CHARS) {
    return { valid: false, reason: "uploaded image exceeds the 10 MB size limit" };
  }
  if (typeof mimeType !== "string" || !ALLOWED_UPLOAD_MIME_TYPES.has(mimeType)) {
    return {
      valid: false,
      reason: `imageMimeType must be one of: ${[...ALLOWED_UPLOAD_MIME_TYPES].join(", ")}`,
    };
  }
  if (!/^[A-Za-z0-9+/]+=*$/.test(base64)) {
    return { valid: false, reason: "imageBase64 contains invalid base64 characters" };
  }
  return { valid: true, base64, mimeType };
}

router.post("/medgemma/analyze", async (req, res): Promise<void> => {
  const { imageUrl, imageBase64, imageMimeType, modality, clinicalContext, studyContext } = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  let resolvedBase64: string;
  let resolvedMimeType: string;

  if (imageBase64) {
    const uploadCheck = validateUploadedImage(imageBase64, imageMimeType);
    if (!uploadCheck.valid) {
      res.write(`data: ${JSON.stringify({ error: uploadCheck.reason })}\n\n`);
      res.end();
      return;
    }
    resolvedBase64 = uploadCheck.base64;
    resolvedMimeType = uploadCheck.mimeType;
  } else {
    const check = validateImageUrl(imageUrl);
    if (!check.valid) {
      res.write(`data: ${JSON.stringify({ error: `imageUrl invalid: ${check.reason}` })}\n\n`);
      res.end();
      return;
    }
    const imageResult = await fetchImage(check.url);
    if (!imageResult.ok) {
      res.write(`data: ${JSON.stringify({ error: "Failed to fetch image" })}\n\n`);
      res.end();
      return;
    }
    resolvedBase64 = imageResult.base64;
    resolvedMimeType = imageResult.mimeType;
  }

  try {
    const userPrompt = `Please analyze this ${modality || "medical"} image from the Roche Imaging Intelligence Platform.

Study context: ${studyContext || "Roche IIP Research Dataset"}
Modality: ${modality || "Unknown"}
${clinicalContext ? `Clinical question: ${clinicalContext}` : ""}

Provide a structured analysis as per your instructions.`;

    if (USE_VERTEX) {
      const text = await callVertexEndpoint(resolvedBase64, resolvedMimeType, CLINICAL_SYSTEM_PROMPT, userPrompt);
      if (text) res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
      return;
    } else {
      const stream = await ai.models.generateContentStream({
        model: process.env.MEDGEMMA_MODEL ?? "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: resolvedMimeType as "image/jpeg" | "image/png" | "image/webp",
                  data: resolvedBase64,
                },
              },
              { text: userPrompt },
            ],
          },
        ],
        config: {
          systemInstruction: CLINICAL_SYSTEM_PROMPT,
          maxOutputTokens: 8192,
        },
      });
      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    res.end();
  }
});

export default router;
