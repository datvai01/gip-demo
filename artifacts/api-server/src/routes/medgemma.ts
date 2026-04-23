import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";

const router: IRouter = Router();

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

router.get("/medgemma/proxy-image", async (req, res): Promise<void> => {
  const { url } = req.query;
  if (!url || typeof url !== "string") {
    res.status(400).json({ error: "url query param required" });
    return;
  }
  try {
    const upstream = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; RocheIIP/1.0 MedGemma Research Prototype) AppleWebKit/537.36",
        "Accept": "image/png,image/jpeg,image/webp,image/*;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "Referer": "https://roche.com/",
      },
    });
    if (!upstream.ok) {
      res.status(502).send(`Upstream returned ${upstream.status}`);
      return;
    }
    const ct = upstream.headers.get("content-type") || "image/jpeg";
    res.setHeader("Content-Type", ct);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.setHeader("Access-Control-Allow-Origin", "*");
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.send(buf);
  } catch {
    res.status(502).send("Proxy error");
  }
});

router.post("/medgemma/analyze", async (req, res): Promise<void> => {
  const { imageUrl, modality, clinicalContext, studyContext } = req.body;

  if (!imageUrl) {
    res.status(400).json({ error: "imageUrl is required" });
    return;
  }

  // Set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    // Fetch the image and convert to base64
    const imageResponse = await fetch(imageUrl, {
      headers: { "User-Agent": "RocheIIP/1.0 MedGemma-Demo" },
    });

    if (!imageResponse.ok) {
      res.write(`data: ${JSON.stringify({ error: "Failed to fetch image" })}\n\n`);
      res.end();
      return;
    }

    const contentType = imageResponse.headers.get("content-type") || "image/jpeg";
    const mimeType = contentType.split(";")[0].trim();
    const arrayBuffer = await imageResponse.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    // Build the prompt
    const userPrompt = `Please analyze this ${modality || "medical"} image from the Roche Imaging Intelligence Platform.

Study context: ${studyContext || "Roche IIP Research Dataset"}
Modality: ${modality || "Unknown"}
${clinicalContext ? `Clinical question: ${clinicalContext}` : ""}

Provide a structured analysis as per your instructions.`;

    // Stream from Gemini
    const stream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: mimeType as "image/jpeg" | "image/png" | "image/webp",
                data: base64Data,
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
      if (text) {
        res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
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
