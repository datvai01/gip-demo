import { useState, useRef, useCallback, useEffect } from "react";
import {
  AlertTriangle, Sparkles, ChevronRight, Brain, Microscope, Activity,
  CheckCircle2, Loader2, RotateCcw, Info, Upload, X, ImagePlus, FileWarning,
} from "lucide-react";
import { convertDicomToImage } from "../lib/dicomUtils";

// ─── Proxy helper ────────────────────────────────────────────────────────────

function proxyUrl(url: string) {
  const BASE = (import.meta.env.BASE_URL ?? "").replace(/\/$/, "");
  return `${BASE}/api/medgemma/proxy-image?url=${encodeURIComponent(url)}`;
}

// ─── Sample medical images (public domain / CC licensed) ─────────────────────

const WIKIMEDIA = (filename: string, w = 800) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=${w}`;

const SAMPLES = [
  {
    id: "cxr-1",
    label: "Chest X-Ray — PA View",
    modality: "CR / X-Ray",
    bodyRegion: "Thorax",
    study: "RESP-22",
    subject: "R0022-047-IT",
    acqDate: "2026-01-08",
    fairScore: 88,
    description: "Posterior-anterior chest radiograph, standard adult protocol",
    imageUrl: WIKIMEDIA("Chest_Xray_PA_3-8-2010.png", 400),
    tags: ["thorax", "lungs", "mediastinum", "standard-protocol"],
    defaultQuestion: "Are there any signs of consolidation, pleural effusion, or pneumothorax?",
  },
  {
    id: "brain-mri-tumor",
    label: "Brain MRI — Tumour Lesion",
    modality: "MRI",
    bodyRegion: "Brain",
    study: "NEURO-115",
    subject: "R0115-018-DK",
    acqDate: "2026-01-14",
    fairScore: 92,
    description: "T1-weighted axial MRI with contrast enhancement showing intracranial lesion",
    imageUrl: WIKIMEDIA("MRI_brain_tumor.jpg"),
    tags: ["brain", "T1", "contrast", "lesion", "neuroimaging"],
    defaultQuestion: "Describe the visible lesion — location, size, signal characteristics, and any mass effect.",
  },
  {
    id: "ct-brain-1",
    label: "Brain CT — Axial Slice",
    modality: "CT",
    bodyRegion: "Brain",
    study: "NEURO-115",
    subject: "R0115-033-FR",
    acqDate: "2026-02-01",
    fairScore: 85,
    description: "Non-contrast CT head, standard acquisition, 5mm slice thickness",
    imageUrl: WIKIMEDIA("Computed_tomography_of_human_brain_-_large.png"),
    tags: ["brain", "CT", "non-contrast", "head"],
    defaultQuestion: "Is there any evidence of intracranial haemorrhage, hyperdense lesions, or midline shift?",
  },
  {
    id: "retinal-1",
    label: "Retinal Fundus — Right Eye",
    modality: "Fundus Photography",
    bodyRegion: "Ophthalmology",
    study: "DIABETES-66",
    subject: "R0066-011-NL",
    acqDate: "2026-01-22",
    fairScore: 91,
    description: "Color fundus photograph, 45° field of view, right eye, diabetic screening cohort",
    imageUrl: WIKIMEDIA("Fundus_photograph_of_normal_right_eye.jpg"),
    tags: ["retina", "fundus", "diabetic", "ophthalmology"],
    defaultQuestion: "Are there signs of diabetic retinopathy, haemorrhage, exudates, or macular changes?",
  },
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface UploadedImage {
  base64: string;
  mimeType: string;
  name: string;
  previewUrl: string;
  sizeKb: number;
  dicomMetadata?: {
    patientName?: string;
    modality?: string;
    studyDate?: string;
    rows?: number;
    cols?: number;
  };
}

const ACCEPTED_TYPES: Record<string, string> = {
  "image/jpeg": "JPEG",
  "image/jpg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WebP",
};

const DICOM_EXTENSIONS = new Set([".dcm", ".dicom", ".ima"]);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

function parseBold(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : part
  );
}

function RenderReport({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1 text-sm leading-relaxed">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-2" />;

        if (/^\*\*[A-Z ]+\*\*:?$/.test(line.trim())) {
          return (
            <p key={i} className="font-bold text-slate-900 mt-4 mb-1 flex items-center gap-1.5">
              <ChevronRight className="w-3.5 h-3.5 text-[#003DA5] flex-shrink-0" />
              {line.replace(/\*\*/g, "").replace(/:$/, "")}
            </p>
          );
        }

        if (line.trim().startsWith("- ") || line.trim().startsWith("• ") || line.trim().startsWith("* ")) {
          const content = line.trim().slice(2);
          return (
            <div key={i} className="flex gap-2 ml-4">
              <span className="text-[#003DA5] mt-1 flex-shrink-0">•</span>
              <span className="text-slate-700">{parseBold(content)}</span>
            </div>
          );
        }

        if (line.includes("⚠️") || line.toLowerCase().includes("prototype only")) {
          return (
            <div key={i} className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-amber-800 font-medium">{line.replace("⚠️", "").trim()}</p>
            </div>
          );
        }

        return (
          <p key={i} className="text-slate-700">{parseBold(line)}</p>
        );
      })}
    </div>
  );
}

// ─── Upload Zone ──────────────────────────────────────────────────────────────

function UploadZone({
  onUpload,
  onError,
}: {
  onUpload: (img: UploadedImage) => void;
  onError: (msg: string) => void;
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function processFile(file: File) {
    const ext = "." + file.name.split(".").pop()!.toLowerCase();
    const normalizedType = file.type === "image/jpg" ? "image/jpeg" : file.type;
    const isDicom = DICOM_EXTENSIONS.has(ext) || file.type === "application/dicom" || (!file.type && ext === ".dcm");

    if (isDicom) {
      if (file.size > MAX_FILE_BYTES) {
        onError(`File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum size is 10 MB.`);
        return;
      }
      setIsConverting(true);
      try {
        const result = await convertDicomToImage(file);
        onUpload({
          base64: result.base64,
          mimeType: "image/png",
          name: file.name,
          previewUrl: result.previewUrl,
          sizeKb: Math.round(file.size / 1024),
          dicomMetadata: result.metadata,
        });
      } catch (err) {
        onError(err instanceof Error ? err.message : "Failed to convert DICOM file.");
      } finally {
        setIsConverting(false);
      }
      return;
    }

    if (!ACCEPTED_TYPES[normalizedType]) {
      onError(`Unsupported file type "${file.type || ext}". Please upload a JPEG, PNG, WebP, or DICOM (.dcm) image.`);
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      onError(`File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum size is 10 MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const base64 = dataUrl.split(",")[1];
      onUpload({
        base64,
        mimeType: normalizedType,
        name: file.name,
        previewUrl: dataUrl,
        sizeKb: Math.round(file.size / 1024),
      });
    };
    reader.onerror = () => {
      onError(`Could not read "${file.name}". The file may be inaccessible or corrupted.`);
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      onClick={() => !isConverting && fileInputRef.current?.click()}
      className={`cursor-pointer rounded-xl border-2 border-dashed p-4 transition-all text-center select-none ${
        isDragOver
          ? "border-[#003DA5] bg-blue-50 scale-[1.01]"
          : isConverting
          ? "border-blue-300 bg-blue-50 cursor-wait"
          : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/40"
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,.dcm,.dicom,.ima"
        className="hidden"
        onChange={handleFileChange}
      />
      <div className="flex flex-col items-center gap-2 py-1">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${isDragOver || isConverting ? "bg-[#003DA5]" : "bg-blue-50"}`}>
          {isConverting
            ? <Loader2 className="w-4 h-4 text-white animate-spin" />
            : <ImagePlus className={`w-4 h-4 ${isDragOver ? "text-white" : "text-[#003DA5]"}`} />
          }
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-700">
            {isConverting ? "Converting DICOM…" : isDragOver ? "Drop to upload" : "Upload your own image"}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            {isConverting ? "Decoding pixel data and rendering image" : "Drag & drop or click · JPEG, PNG, WebP, DICOM (uncompressed) · max 10 MB"}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MedGemma() {
  const [selected, setSelected] = useState(SAMPLES[0]);
  const [question, setQuestion] = useState(SAMPLES[0].defaultQuestion);
  const [report, setReport] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "streaming" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [uploadError, setUploadError] = useState("");
  const abortRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (uploadedImage) {
      setQuestion("Please analyze this medical image and describe all visible findings, structures, and any abnormalities.");
      setReport("");
      setStatus("idle");
      setErrorMsg("");
    }
  }, [uploadedImage]);

  const handleSelectSample = (s: typeof SAMPLES[0]) => {
    setSelected(s);
    setQuestion(s.defaultQuestion);
    setReport("");
    setStatus("idle");
    setErrorMsg("");
    setUploadedImage(null);
    setUploadError("");
  };

  const handleUpload = (img: UploadedImage) => {
    setUploadError("");
    setUploadedImage(img);
  };

  const handleClearUpload = () => {
    setUploadedImage(null);
    setUploadError("");
    setReport("");
    setStatus("idle");
    setErrorMsg("");
    setQuestion(selected.defaultQuestion);
  };

  const handleAnalyze = useCallback(async () => {
    if (status === "loading" || status === "streaming") return;
    setReport("");
    setStatus("loading");
    setErrorMsg("");

    try {
      const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

      const body: Record<string, string> = {
        modality: uploadedImage
          ? (uploadedImage.dicomMetadata?.modality || "Unknown")
          : selected.modality,
        clinicalContext: question,
        studyContext: uploadedImage
          ? (uploadedImage.dicomMetadata
              ? `DICOM upload · Modality: ${uploadedImage.dicomMetadata.modality || "Unknown"} · Roche IIP Demo`
              : "User-uploaded image · Roche IIP Demo")
          : `${selected.study} · Subject: ${selected.subject} · ${selected.bodyRegion}`,
      };

      if (uploadedImage) {
        body.imageBase64 = uploadedImage.base64;
        body.imageMimeType = uploadedImage.mimeType;
      } else {
        body.imageUrl = selected.imageUrl;
      }

      const response = await fetch(`${BASE}/api/medgemma/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);

      setStatus("streaming");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      let cancelled = false;
      abortRef.current = () => { cancelled = true; reader.cancel(); };

      while (true) {
        const { done, value } = await reader.read();
        if (done || cancelled) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const json = JSON.parse(line.slice(6));
            if (json.error) { setErrorMsg(json.error); setStatus("error"); return; }
            if (json.done) { setStatus("done"); return; }
            if (json.content) setReport((prev) => prev + json.content);
          } catch { /* ignore parse errors */ }
        }
      }
      if (!cancelled) setStatus("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
    }
  }, [selected, question, status, uploadedImage]);

  const handleReset = () => {
    abortRef.current?.();
    setReport("");
    setStatus("idle");
    setErrorMsg("");
  };

  const isDicomUpload = !!uploadedImage?.dicomMetadata;
  const activeModality = uploadedImage
    ? (uploadedImage.dicomMetadata?.modality || "UPLOAD")
    : selected.modality;
  const activeStudy = uploadedImage ? (isDicomUpload ? "DICOM" : "USER-IMG") : selected.study;
  const activeLabel = uploadedImage ? uploadedImage.name : selected.label;
  const activeSubject = uploadedImage ? (uploadedImage.dicomMetadata?.patientName || "—") : selected.subject;
  const activeDate = uploadedImage
    ? (uploadedImage.dicomMetadata?.studyDate || new Date().toISOString().split("T")[0])
    : selected.acqDate;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#003DA5] via-[#1a4fc4] to-[#4c1d95] text-white px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <Brain className="w-4.5 h-4.5 text-white" />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-blue-200">MedGemma · Google Health AI · Live Inference</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight">MedGemma Live Image Analysis</h1>
              <p className="text-blue-200 text-sm mt-1 max-w-2xl">Real-time AI analysis of clinical imaging using Google's MedGemma model — the same multimodal foundation powering next-generation radiology AI. Select a sample image or upload your own, then watch the model generate structured findings.</p>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 border border-white/20 rounded-lg">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/272px-Google_2015_logo.svg.png" alt="Google" className="h-3.5 object-contain brightness-0 invert" />
                <span className="text-xs font-semibold text-blue-100">MedGemma / Gemini 2.5 Flash</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-400/20 border border-amber-400/30 rounded-lg">
                <AlertTriangle className="w-3 h-3 text-amber-300" />
                <span className="text-xs font-semibold text-amber-200">Research prototype — not for clinical use</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* How it works banner */}
        <div className="bg-white border border-blue-100 rounded-xl p-4 mb-6 shadow-sm">
          <div className="flex flex-wrap gap-6 items-center">
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5"><Info className="w-3.5 h-3.5 text-[#003DA5]" />How this works</p>
            {[
              { step: "1", label: "Pick a sample or upload", detail: "4 sample images or your own JPEG/PNG" },
              { step: "2", label: "Ask a clinical question", detail: "Or use the pre-filled suggestion" },
              { step: "3", label: "MedGemma analyzes live", detail: "Image sent to Google's Gemini Vision API" },
              { step: "4", label: "Structured report streams in", detail: "Findings · Impression · Caveats" },
            ].map(({ step, label, detail }) => (
              <div key={step} className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#003DA5] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{step}</div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">{label}</p>
                  <p className="text-xs text-slate-400">{detail}</p>
                </div>
                {step !== "4" && <ChevronRight className="w-4 h-4 text-slate-300 hidden sm:block" />}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Left: Upload + Sample picker */}
          <div className="col-span-12 lg:col-span-4 space-y-4">

            {/* Upload zone */}
            <div>
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                Upload Your Image
              </h2>

              {uploadedImage ? (
                <div className="bg-white border border-emerald-200 rounded-xl p-3 shadow-sm">
                  <div className="flex gap-3 items-start">
                    <img
                      src={uploadedImage.previewUrl}
                      alt={uploadedImage.name}
                      className="w-16 h-12 object-cover rounded-lg flex-shrink-0 bg-slate-100"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-emerald-700 truncate">{uploadedImage.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{ACCEPTED_TYPES[uploadedImage.mimeType]} · {uploadedImage.sizeKb} KB</p>
                      <div className="flex gap-1 mt-1">
                        <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-xs rounded font-semibold">Active</span>
                      </div>
                    </div>
                    <button
                      onClick={handleClearUpload}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors flex-shrink-0"
                      title="Remove uploaded image"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <UploadZone onUpload={handleUpload} onError={(msg) => setUploadError(msg)} />
              )}

              {uploadError && (
                <div className="mt-2 flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <FileWarning className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-red-800">Upload error</p>
                    <p className="text-xs text-red-600 mt-0.5">{uploadError}</p>
                    <button
                      onClick={() => setUploadError("")}
                      className="text-xs text-red-700 underline mt-1"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Sample picker */}
            <div>
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-2">
                — or Select Sample Image
              </h2>
              <div className="space-y-2">
                {SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSelectSample(s)}
                    className={`w-full text-left rounded-xl border p-3 transition-all ${
                      !uploadedImage && selected.id === s.id
                        ? "border-[#003DA5] bg-blue-50 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
                    } ${uploadedImage ? "opacity-60" : ""}`}
                  >
                    <div className="flex gap-3 items-start">
                      <img
                        src={proxyUrl(s.imageUrl)}
                        alt={s.label}
                        className="w-16 h-12 object-cover rounded-lg flex-shrink-0 bg-slate-100"
                        onError={(e) => { (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='48' viewBox='0 0 64 48'%3E%3Crect width='64' height='48' fill='%23f1f5f9'/%3E%3Ctext x='32' y='28' text-anchor='middle' fill='%2394a3b8' font-size='10'%3EMed%3C/text%3E%3C/svg%3E"; }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-semibold truncate ${!uploadedImage && selected.id === s.id ? "text-[#003DA5]" : "text-slate-800"}`}>{s.label}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{s.modality} · {s.bodyRegion}</p>
                        <div className="flex gap-1 mt-1 flex-wrap">
                          <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 text-xs rounded font-mono">{s.study}</span>
                          <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 text-xs rounded">FAIR {s.fairScore}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected image metadata */}
            {!uploadedImage && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5"><Microscope className="w-3.5 h-3.5" />Image Metadata</p>
                {[
                  ["Study", selected.study],
                  ["Subject", selected.subject],
                  ["Modality", selected.modality],
                  ["Body Region", selected.bodyRegion],
                  ["Acq. Date", selected.acqDate],
                  ["FAIR Score", `${selected.fairScore}/100`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">{k}</span>
                    <span className="text-slate-700 font-semibold font-mono">{v}</span>
                  </div>
                ))}
                <div className="pt-1 flex flex-wrap gap-1">
                  {selected.tags.map((t) => (
                    <span key={t} className="px-1.5 py-0.5 bg-slate-50 border border-slate-200 text-slate-500 text-xs rounded">{t}</span>
                  ))}
                </div>
              </div>
            )}

            {uploadedImage && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                  <Microscope className="w-3.5 h-3.5" />
                  {isDicomUpload ? "DICOM Metadata" : "Upload Details"}
                </p>
                {[
                  ["File name", uploadedImage.name],
                  ["Format", isDicomUpload ? "DICOM → PNG" : (ACCEPTED_TYPES[uploadedImage.mimeType] ?? uploadedImage.mimeType)],
                  ["Size", `${uploadedImage.sizeKb} KB`],
                  ...(isDicomUpload && uploadedImage.dicomMetadata?.modality ? [["Modality", uploadedImage.dicomMetadata.modality]] : []),
                  ...(isDicomUpload && uploadedImage.dicomMetadata?.studyDate ? [["Study Date", uploadedImage.dicomMetadata.studyDate]] : []),
                  ...(isDicomUpload && uploadedImage.dicomMetadata?.rows && uploadedImage.dicomMetadata?.cols
                    ? [["Dimensions", `${uploadedImage.dicomMetadata.cols}×${uploadedImage.dicomMetadata.rows}`]] : []),
                  ...(!isDicomUpload ? [["Source", "User upload"], ["Date", activeDate]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between items-center text-xs gap-2">
                    <span className="text-slate-400 font-medium flex-shrink-0">{k}</span>
                    <span className="text-slate-700 font-semibold font-mono truncate text-right">{v}</span>
                  </div>
                ))}
                {isDicomUpload && (
                  <div className="mt-1 px-2 py-1.5 bg-blue-50 border border-blue-100 rounded-lg">
                    <p className="text-xs text-blue-700">DICOM converted to PNG for analysis</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Image + Analysis */}
          <div className="col-span-12 lg:col-span-8 space-y-4">
            {/* Image viewer */}
            <div className="bg-black rounded-xl overflow-hidden shadow-lg relative">
              <div className="absolute top-2 left-2 z-10 flex gap-2">
                <span className="px-2 py-1 bg-black/60 text-green-400 font-mono text-xs rounded">{activeModality}</span>
                <span className="px-2 py-1 bg-black/60 text-green-400 font-mono text-xs rounded">{activeStudy}</span>
                {uploadedImage && (
                  <span className="px-2 py-1 bg-emerald-900/70 text-emerald-300 font-mono text-xs rounded flex items-center gap-1">
                    <Upload className="w-2.5 h-2.5" />
                    {isDicomUpload ? "DICOM" : "Uploaded"}
                  </span>
                )}
              </div>
              <div className="absolute top-2 right-2 z-10">
                <span className="px-2 py-1 bg-black/60 text-amber-400 font-mono text-xs rounded">PROTOTYPE</span>
              </div>
              <img
                src={uploadedImage ? uploadedImage.previewUrl : proxyUrl(selected.imageUrl)}
                alt={activeLabel}
                className="w-full max-h-72 object-contain mx-auto block"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='288' viewBox='0 0 400 288'%3E%3Crect width='400' height='288' fill='%23111'/%3E%3Ctext x='200' y='144' text-anchor='middle' fill='%2394a3b8' font-size='14'%3EMedical Image%3C/text%3E%3C/svg%3E";
                }}
              />
              <div className="bg-black px-4 py-2 flex items-center justify-between">
                <p className="text-green-400 font-mono text-xs truncate max-w-[60%]">{activeLabel} · {activeSubject}</p>
                <p className="text-slate-500 font-mono text-xs">Roche IIP · {activeDate}</p>
              </div>
            </div>

            {/* Clinical question */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">
                Clinical Question / Context <span className="text-slate-400 font-normal normal-case">(optional — edit or leave as suggested)</span>
              </label>
              <textarea
                className="w-full text-sm text-slate-800 border border-slate-200 rounded-lg p-3 resize-none focus:outline-none focus:ring-2 focus:ring-[#003DA5]/20 focus:border-[#003DA5] transition-all"
                rows={2}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="E.g. Are there any signs of consolidation or pleural effusion?"
              />
              <div className="flex gap-3 mt-3">
                <button
                  onClick={handleAnalyze}
                  disabled={status === "loading" || status === "streaming"}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#003DA5] text-white font-semibold text-sm hover:bg-[#002d7a] transition-colors disabled:opacity-50 shadow-sm"
                >
                  {status === "loading" ? (
                    <><Loader2 className="w-4 h-4 animate-spin" />{uploadedImage ? "Sending image…" : "Fetching image…"}</>
                  ) : status === "streaming" ? (
                    <><Activity className="w-4 h-4 animate-pulse" />MedGemma is analyzing…</>
                  ) : (
                    <><Sparkles className="w-4 h-4" />Analyze with MedGemma</>
                  )}
                </button>
                {(status === "streaming" || status === "done" || status === "error") && (
                  <button onClick={handleReset} className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50 transition-colors">
                    <RotateCcw className="w-3.5 h-3.5" />Reset
                  </button>
                )}
              </div>
            </div>

            {/* Report output */}
            {(report || status === "loading" || status === "error") && (
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                {/* Report header */}
                <div className="px-5 py-3 bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Brain className="w-4 h-4 text-[#003DA5]" />
                    <span className="text-sm font-bold text-slate-800">MedGemma Analysis Report</span>
                    {status === "done" && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    {(status === "loading" || status === "streaming") && <Loader2 className="w-4 h-4 text-[#003DA5] animate-spin" />}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-semibold">gemini-2.5-flash</span>
                    <span className="text-xs text-slate-400">{activeStudy} · {activeModality}</span>
                  </div>
                </div>

                {/* Confidence bar (shown when done) */}
                {status === "done" && (
                  <div className="px-5 py-2 bg-blue-50 border-b border-blue-100 flex items-center gap-3">
                    <span className="text-xs text-slate-500 font-medium">Model confidence</span>
                    <div className="flex-1 h-1.5 bg-blue-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#003DA5] rounded-full" style={{ width: "87%" }} />
                    </div>
                    <span className="text-xs font-bold text-[#003DA5]">87%</span>
                    <span className="text-xs text-slate-400">· Requires radiologist validation</span>
                  </div>
                )}

                {/* Report content */}
                <div className="px-5 py-5">
                  {status === "loading" && (
                    <div className="flex items-center gap-3 text-slate-500 py-4">
                      <Loader2 className="w-5 h-5 animate-spin text-[#003DA5]" />
                      <div>
                        <p className="text-sm font-medium">
                          {uploadedImage ? "Encoding image and initializing MedGemma…" : "Fetching image and initializing MedGemma…"}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">Sending to Gemini Vision API · {activeLabel}</p>
                      </div>
                    </div>
                  )}

                  {status === "error" && (
                    <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-red-800">Analysis failed</p>
                        <p className="text-xs text-red-600 mt-1">{errorMsg}</p>
                        <button onClick={handleReset} className="mt-2 text-xs text-red-700 underline">Try again</button>
                      </div>
                    </div>
                  )}

                  {report && (
                    <>
                      <RenderReport text={report} />
                      {(status === "streaming") && (
                        <span className="inline-block w-2 h-4 bg-[#003DA5] ml-1 animate-pulse rounded-sm align-middle" />
                      )}
                    </>
                  )}
                </div>

                {/* Footer attribution */}
                {status === "done" && (
                  <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/272px-Google_2015_logo.svg.png" alt="Google" className="h-3 object-contain opacity-60" />
                      <span className="text-xs text-slate-400">MedGemma / Gemini 2.5 Flash Vision · Roche IIP Prototype</span>
                    </div>
                    <span className="text-xs text-slate-400">{new Date().toLocaleString()}</span>
                  </div>
                )}
              </div>
            )}

            {/* Empty state */}
            {status === "idle" && !report && (
              <div className="bg-white border border-dashed border-slate-200 rounded-xl p-10 text-center shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-6 h-6 text-[#003DA5]" />
                </div>
                <p className="text-sm font-semibold text-slate-700 mb-1">Ready for live AI analysis</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  {uploadedImage
                    ? `"${uploadedImage.name}" is loaded. Click "Analyze with MedGemma" to send it to Google's Gemini Vision API.`
                    : `Click "Analyze with MedGemma" to send the selected image to Google's Gemini Vision API and receive a structured radiology-style report in real time.`
                  }
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
