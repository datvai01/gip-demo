import { useState } from "react";
import { useCatalogAssets } from "@workspace/api-client-react";
import { ZoomIn, ZoomOut, RotateCw, Maximize2, Info, ChevronLeft, ChevronRight, Layers } from "lucide-react";

const SERIES = [
  { id: "s1", label: "T1 MPRAGE (Sagittal)", slices: 176, thickness: "1.0 mm", acqTime: "4:12", modalityTag: "MRI" },
  { id: "s2", label: "FLAIR (Axial)", slices: 48, thickness: "3.0 mm", acqTime: "3:44", modalityTag: "MRI" },
  { id: "s3", label: "DWI b=1000", slices: 48, thickness: "3.0 mm", acqTime: "1:58", modalityTag: "MRI" },
  { id: "s4", label: "T2 TSE (Coronal)", slices: 64, thickness: "2.0 mm", acqTime: "2:30", modalityTag: "MRI" },
];

function DicomViewport({ series, slice, brightness }: { series: typeof SERIES[0]; slice: number; brightness: number }) {
  const pct = slice / series.slices;
  const cx = 150 + Math.sin(pct * Math.PI) * 18;
  const cy = 150 + Math.cos(pct * Math.PI * 0.3) * 12;
  const ventR = 24 + Math.sin(pct * Math.PI) * 8;
  const bgL = Math.round(18 + brightness * 0.15);
  const grayMatter = Math.round(100 + brightness * 0.3);
  const whiteMatter = Math.round(145 + brightness * 0.35);
  const ventricle = Math.round(8 + brightness * 0.05);

  return (
    <div className="w-full aspect-square bg-black rounded overflow-hidden relative">
      <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <rect width="300" height="300" fill={`rgb(${bgL},${bgL},${bgL})`} />
        <ellipse cx="150" cy="150" rx="115" ry="130" fill={`rgb(${grayMatter},${grayMatter - 8},${grayMatter - 8})`} />
        <ellipse cx="150" cy="145" rx="95" ry="108" fill={`rgb(${whiteMatter},${whiteMatter},${whiteMatter})`} />
        <ellipse cx="150" cy="140" rx="80" ry="92" fill={`rgb(${whiteMatter - 10},${whiteMatter - 10},${whiteMatter - 10})`} />
        <ellipse cx="150" cy="148" rx="60" ry="75" fill={`rgb(${grayMatter - 5},${grayMatter - 5},${grayMatter - 5})`} />
        <ellipse cx={cx - 18} cy={cy} rx={ventR * 0.8} ry={ventR * 0.6} fill={`rgb(${ventricle},${ventricle},${ventricle + 8})`} opacity="0.85" />
        <ellipse cx={cx + 18} cy={cy} rx={ventR * 0.8} ry={ventR * 0.6} fill={`rgb(${ventricle},${ventricle},${ventricle + 8})`} opacity="0.85" />
        <ellipse cx="150" cy="145" rx="4" ry="6" fill={`rgb(${ventricle + 5},${ventricle + 5},${ventricle + 5})`} opacity="0.7" />
        {series.id === "s2" && (
          <ellipse cx="168" cy="128" rx="6" ry="5" fill={`rgb(220,200,180)`} opacity={0.6 + pct * 0.2} />
        )}
        {series.id === "s3" && (
          <ellipse cx="165" cy="130" rx="5" ry="4" fill={`rgb(240,240,240)`} opacity={0.55 + pct * 0.2} />
        )}
        <text x="8" y="16" fill="#00ff00" fontSize="9" fontFamily="monospace">Roche IIP</text>
        <text x="8" y="27" fill="#00ff00" fontSize="9" fontFamily="monospace">SUB: R0115-018-DK</text>
        <text x="8" y="38" fill="#00ff00" fontSize="9" fontFamily="monospace">SER: {series.label}</text>
        <text x="8" y="284" fill="#00ff00" fontSize="9" fontFamily="monospace">SL: {slice}/{series.slices}</text>
        <text x="8" y="294" fill="#00ff00" fontSize="9" fontFamily="monospace">W:{Math.round(700 + brightness * 2)} L:{Math.round(350 + brightness)}</text>
        <text x="290" y="16" fill="#00ff00" fontSize="9" fontFamily="monospace" textAnchor="end">NEURO-115</text>
        <text x="290" y="27" fill="#00ff00" fontSize="9" fontFamily="monospace" textAnchor="end">{series.thickness}</text>
        <text x="150" y="18" fill="#ffff00" fontSize="8" fontFamily="monospace" textAnchor="middle">A</text>
        <text x="150" y="295" fill="#ffff00" fontSize="8" fontFamily="monospace" textAnchor="middle">P</text>
        <text x="8" y="153" fill="#ffff00" fontSize="8" fontFamily="monospace">R</text>
        <text x="285" y="153" fill="#ffff00" fontSize="8" fontFamily="monospace">L</text>
        <line x1="135" y1="150" x2="150" y2="150" stroke="#ff4444" strokeWidth="0.8" opacity="0.6" />
        <line x1="150" y1="135" x2="150" y2="150" stroke="#ff4444" strokeWidth="0.8" opacity="0.6" />
      </svg>
    </div>
  );
}

export default function Viewer() {
  const { data: assets } = useCatalogAssets();
  const [selectedSeries, setSelectedSeries] = useState(0);
  const [slice, setSlice] = useState(88);
  const [brightness, setBrightness] = useState(0);
  const [layout, setLayout] = useState<"1x1" | "2x2">("2x2");
  const [showInfo, setShowInfo] = useState(false);

  const series = SERIES[selectedSeries];
  const datasets = (assets as Record<string, unknown>[] | undefined)?.filter((a) => a.type === "dataset") ?? [];

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-[#0a0a0a] to-[#1a1a2e] text-white px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-300 mb-1">DICOM Image Viewer</p>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Imaging Lightbox</h1>
          <p className="text-slate-300 text-sm max-w-2xl">Visualise de-identified DICOM series directly within the platform. For research and QC review only.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-6">
        <div className="flex gap-4 h-full">
          {/* Sidebar: Dataset / Series selector */}
          <div className="w-64 shrink-0 space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Dataset</p>
              </div>
              <div className="divide-y divide-slate-50 max-h-36 overflow-y-auto">
                {datasets.slice(0, 4).map((d, i) => (
                  <div key={i} className={`px-3 py-2 cursor-pointer text-xs hover:bg-blue-50 ${i === 0 ? "bg-blue-50 text-[#003DA5] font-semibold" : "text-slate-600"}`}>
                    {d.name as string}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-1">
                <Layers className="w-3 h-3 text-slate-500" />
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Series</p>
              </div>
              <div className="divide-y divide-slate-50">
                {SERIES.map((s, i) => (
                  <div key={s.id} onClick={() => setSelectedSeries(i)} className={`px-3 py-2.5 cursor-pointer hover:bg-blue-50 ${i === selectedSeries ? "bg-blue-50 border-l-2 border-[#003DA5]" : ""}`}>
                    <p className={`text-xs font-medium ${i === selectedSeries ? "text-[#003DA5]" : "text-slate-700"}`}>{s.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{s.slices} slices · {s.thickness}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Slice</label>
                <input type="range" min={1} max={series.slices} value={slice} onChange={(e) => setSlice(Number(e.target.value))} className="w-full mt-1" />
                <p className="text-xs text-slate-400 text-right">{slice} / {series.slices}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Brightness</label>
                <input type="range" min={-100} max={100} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full mt-1" />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setLayout(layout === "1x1" ? "2x2" : "1x1")} className="flex-1 flex items-center justify-center gap-1 text-xs border border-slate-200 rounded px-2 py-1.5 hover:bg-slate-50">
                  <Maximize2 className="w-3 h-3" />{layout === "1x1" ? "2×2 View" : "1×1 View"}
                </button>
                <button onClick={() => setShowInfo(!showInfo)} className={`flex-1 flex items-center justify-center gap-1 text-xs border rounded px-2 py-1.5 hover:bg-slate-50 ${showInfo ? "border-[#003DA5] text-[#003DA5] bg-blue-50" : "border-slate-200"}`}>
                  <Info className="w-3 h-3" />DICOM Info
                </button>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setSlice(Math.max(1, slice - 1))} className="flex-1 flex items-center justify-center border border-slate-200 rounded py-1.5 hover:bg-slate-50"><ChevronLeft className="w-4 h-4 text-slate-600" /></button>
                <button onClick={() => setSlice(Math.min(series.slices, slice + 1))} className="flex-1 flex items-center justify-center border border-slate-200 rounded py-1.5 hover:bg-slate-50"><ChevronRight className="w-4 h-4 text-slate-600" /></button>
              </div>
            </div>
          </div>

          {/* Viewport area */}
          <div className="flex-1 min-w-0 space-y-3">
            {showInfo && (
              <div className="bg-[#0d1117] text-green-400 font-mono text-xs rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-1">
                {[
                  ["PatientID", "R0115-018-DK (de-id)"], ["StudyDate", "2026-01-14"], ["Modality", "MR"], ["Series", series.label],
                  ["SliceThickness", series.thickness], ["FOV", "240×240 mm"], ["Matrix", "256×256"], ["TE/TR", "2.98/2300 ms"],
                  ["InstitutionName", "[REMOVED]"], ["SOPClassUID", "1.2.840.10008.5.1.4.1.1.4"], ["TransferSyntax", "Explicit LE"], ["DICOMVersion", "3.0"],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-1 text-xs"><span className="text-green-600">{k}:</span><span className="text-green-300">{v}</span></div>
                ))}
              </div>
            )}

            {layout === "1x1" ? (
              <div className="max-w-sm mx-auto">
                <DicomViewport series={series} slice={slice} brightness={brightness} />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {SERIES.map((s, i) => (
                  <div key={s.id} onClick={() => setSelectedSeries(i)} className={`cursor-pointer rounded overflow-hidden border-2 ${i === selectedSeries ? "border-[#003DA5]" : "border-transparent"}`}>
                    <div className="bg-black text-green-400 font-mono text-xs px-2 py-1 border-b border-slate-800">{s.label}</div>
                    <DicomViewport series={s} slice={i === selectedSeries ? slice : Math.round(s.slices / 2)} brightness={brightness} />
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-slate-400 text-center">De-identified data — PROTOTYPE ONLY. Not for clinical use, diagnosis, or treatment decisions.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
