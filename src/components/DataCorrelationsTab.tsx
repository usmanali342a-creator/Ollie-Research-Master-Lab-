import React, { useState } from "react";
import { Search, RefreshCw, Star, BarChart3, Share2, CheckCircle, Eye, X, Filter, TrendingUp, Compass, Award, FileText, Activity } from "lucide-react";
import OllieLogo from "./OllieLogo";

interface DataCorrelationsTabProps {
  onNavigate?: (tab: string) => void;
  onAddXp?: (amount: number) => void;
}

interface PlotPoint {
  id: string;
  x: number; // Confidence Score %
  y: number; // Impact Factor %
  color: string;
  dataset: string;
  title: string;
  doi: string;
}

interface PaperDriftData {
  id: string;
  title: string;
  author: string;
  category: string;
  alignmentScore: number;
  driftStatus: "Converging" | "Stabilizing" | "Diverging";
  driftDescription: string;
  keywords: {
    name: string;
    color: string;
    data: number[]; // 2021..2026
  }[];
}

export default function DataCorrelationsTab({ onNavigate, onAddXp }: DataCorrelationsTabProps) {
  const [selectedPoint, setSelectedPoint] = useState<PlotPoint | null>(null);
  const [activeDatasets, setActiveDatasets] = useState<Record<string, boolean>>({
    "Global Trends 2024": true,
    "User Behavior Study": true,
    "Market Analysis (v2)": true,
  });
  const [showCorrelationReport, setShowCorrelationReport] = useState(false);
  const [dismissedCorrelation, setDismissedCorrelation] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Topic Drift State
  const papersDriftList: PaperDriftData[] = [
    {
      id: "paper-1",
      title: "Neural Drift in Fast Memory Recall",
      author: "Dr. A. Vance et al.",
      category: "Cognitive Neuroscience",
      alignmentScore: 92,
      driftStatus: "Converging",
      driftDescription: "Keywords show a +34% upward surge aligning directly with 2026 Transformer Memory Optimization trends.",
      keywords: [
        { name: "Neural Plasticity", color: "#2563eb", data: [30, 42, 58, 70, 85, 94] },
        { name: "LLM Memory Latency", color: "#d97706", data: [15, 28, 45, 62, 80, 91] },
      ],
    },
    {
      id: "paper-2",
      title: "Global AI Regulation Benchmarks",
      author: "Prof. S. Chen et al.",
      category: "AI Governance & Policy",
      alignmentScore: 88,
      driftStatus: "Converging",
      driftDescription: "High convergence with recent European & North American AI Safety mandates and policy shifts.",
      keywords: [
        { name: "Compliance Frameworks", color: "#2563eb", data: [20, 35, 50, 75, 88, 95] },
        { name: "Ethical Auditability", color: "#d97706", data: [10, 22, 40, 68, 82, 89] },
      ],
    },
    {
      id: "paper-3",
      title: "User Flow Optimization in Socratic Tutors",
      author: "M. K. Ross & Ollie Lab",
      category: "EdTech & Human-AI UX",
      alignmentScore: 81,
      driftStatus: "Stabilizing",
      driftDescription: "Maintains steady alignment with personalized tutoring models, with a slight keyword shift towards adaptive gamification.",
      keywords: [
        { name: "Adaptive Learning", color: "#2563eb", data: [40, 50, 62, 72, 79, 84] },
        { name: "Cognitive Load", color: "#d97706", data: [55, 60, 65, 70, 74, 78] },
      ],
    },
  ];

  const [selectedDriftPaperId, setSelectedDriftPaperId] = useState<string>("paper-1");
  const [hoveredYearIdx, setHoveredYearIdx] = useState<number | null>(null);
  const [showBenchmarkTrend, setShowBenchmarkTrend] = useState<boolean>(true);
  const [driftReportGenerated, setDriftReportGenerated] = useState<boolean>(false);

  const years = [2021, 2022, 2023, 2024, 2025, 2026];
  // Global Scholarly Benchmark trend data
  const globalBenchmarkData = [25, 38, 52, 68, 80, 92];

  const selectedDriftPaper =
    papersDriftList.find((p) => p.id === selectedDriftPaperId) || papersDriftList[0];

  const points: PlotPoint[] = [
    { id: "p1", x: 25, y: 35, color: "#705d00", dataset: "User Behavior Study", title: "Neural Drift in Fast Memory Recall", doi: "10.1016/j.neu.2023" },
    { id: "p2", x: 50, y: 50, color: "#0066ff", dataset: "Global Trends 2024", title: "Global AI Regulation Benchmarks", doi: "10.1038/s41586-024" },
    { id: "p3", x: 35, y: 70, color: "#e2111d", dataset: "Market Analysis (v2)", title: "Conversion Latency in Web Interfaces", doi: "10.1145/chi.2024" },
    { id: "p4", x: 75, y: 25, color: "#fdd400", dataset: "User Behavior Study", title: "User Flow Optimization in Socratic Tutors", doi: "10.1007/ai.2024" },
    { id: "p5", x: 60, y: 20, color: "#0066ff", dataset: "Global Trends 2024", title: "Ethical Guardrails in Large Language Models", doi: "10.1016/j.ethics.2022" },
    { id: "p6", x: 80, y: 70, color: "#fdd400", dataset: "User Behavior Study", title: "Attention Span & Cognitive Load", doi: "10.1002/glia.2024" },
  ];

  const visiblePoints = points.filter((p) => activeDatasets[p.dataset]);

  const toggleDataset = (datasetName: string) => {
    setActiveDatasets((prev) => ({
      ...prev,
      [datasetName]: !prev[datasetName],
    }));
  };

  const handleSyncPapers = () => {
    setSyncMessage("Syncing latest paper datasets from Semantic Scholar & PubMed...");
    setTimeout(() => {
      setSyncMessage("Synced 3 new datasets successfully! +50 XP");
      if (onAddXp) onAddXp(50);
      setTimeout(() => setSyncMessage(null), 3000);
    }, 1200);
  };

  const handleExportDriftReport = () => {
    setDriftReportGenerated(true);
    if (onAddXp) onAddXp(35);
  };

  // Helper to convert array of points to SVG path d string
  const createSvgPath = (data: number[]) => {
    const width = 500;
    const height = 180;
    const padding = 20;

    const pointsCoordinates = data.map((val, idx) => {
      const x = padding + (idx / (data.length - 1)) * (width - 2 * padding);
      const y = height - padding - (val / 100) * (height - 2 * padding);
      return { x, y };
    });

    return pointsCoordinates.reduce((acc, point, i) => {
      if (i === 0) return `M ${point.x} ${point.y}`;
      // Smooth cubic bezier curve
      const prev = pointsCoordinates[i - 1];
      const cx1 = prev.x + (point.x - prev.x) / 2;
      const cy1 = prev.y;
      const cx2 = prev.x + (point.x - prev.x) / 2;
      const cy2 = point.y;
      return `${acc} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${point.x} ${point.y}`;
    }, "");
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Hero Section */}
      <div className="bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col md:flex-row items-center gap-8">
        <div className="w-full md:w-1/3 flex justify-center shrink-0">
          <div className="relative w-48 h-48 bg-blue-100 border-4 border-charcoal rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] flex items-center justify-center p-4 rotate-2">
            <OllieLogo size={120} className="drop-shadow-md" />
            <div className="absolute -bottom-3 -right-3 bg-secondary-yellow border-2 border-charcoal px-3 py-1 font-mono font-black text-[10px] uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              MAGNIFIER ACTIVE
            </div>
          </div>
        </div>

        <div className="w-full md:w-2/3 space-y-3">
          <div className="inline-block bg-secondary-yellow text-charcoal border-2 border-charcoal px-3 py-1 font-mono font-black text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            ANALYSIS MODE: ACTIVE
          </div>
          <h1 className="font-display font-black text-3xl md:text-5xl text-charcoal">Data Correlations</h1>
          <p className="font-sans text-sm md:text-base font-semibold text-gray-600">
            I've scanned through your research articles and mapped variable overlaps alongside a real-time <strong className="text-primary-blue">Topic Drift</strong> line graph tracking keyword alignment with trending global literature over time.
          </p>
        </div>
      </div>

      {syncMessage && (
        <div className="bg-yellow-100 border-3 border-charcoal p-4 rounded-2xl flex items-center gap-3 text-charcoal font-mono font-bold text-xs shadow-[3px_3px_0px_0px_var(--charcoal)] animate-bounce">
          <RefreshCw className="w-5 h-5 text-amber-700 animate-spin shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* TOPIC DRIFT LINE GRAPH CARD */}
      <div className="bg-white border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden space-y-0">
        {/* Card Header */}
        <div className="bg-charcoal text-white px-6 py-4 border-b-3 border-charcoal flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-400 text-charcoal border-2 border-white rounded-xl shadow-[2px_2px_0px_0px_rgba(255,255,255,0.4)]">
              <TrendingUp className="w-6 h-6 stroke-[3]" />
            </div>
            <div>
              <h3 className="font-display font-black text-xl uppercase tracking-wide flex items-center gap-2">
                Topic Drift Analysis over Time
              </h3>
              <p className="font-mono text-xs text-slate-300 font-semibold">
                Keyword Frequency Trajectory vs. Global Scholarly Trends (2021–2026)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => setShowBenchmarkTrend(!showBenchmarkTrend)}
              className={`px-3 py-1.5 border-2 border-white rounded-xl font-mono text-xs font-black uppercase transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(255,255,255,0.3)] ${
                showBenchmarkTrend
                  ? "bg-emerald-400 text-charcoal"
                  : "bg-slate-700 text-slate-300"
              }`}
            >
              Global Trend Benchmark: {showBenchmarkTrend ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 bg-slate-50">
          {/* Left Controls & Metrics */}
          <div className="lg:col-span-4 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <label className="block font-display font-black text-xs uppercase text-charcoal tracking-wider">
                Select Target Paper to Inspect Drift:
              </label>
              <div className="space-y-2.5">
                {papersDriftList.map((paper) => {
                  const isSelected = paper.id === selectedDriftPaperId;
                  return (
                    <button
                      key={paper.id}
                      onClick={() => setSelectedDriftPaperId(paper.id)}
                      className={`w-full p-3.5 border-3 border-charcoal rounded-2xl text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-amber-100 shadow-[4px_4px_0px_0px_var(--charcoal)] -translate-y-0.5 ring-2 ring-primary-blue"
                          : "bg-white hover:bg-slate-100 shadow-[2px_2px_0px_0px_var(--charcoal)]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[9px] font-black uppercase bg-primary-blue text-white px-2 py-0.5 rounded border border-charcoal">
                          {paper.category}
                        </span>
                        <span className="font-display font-black text-xs text-amber-900 bg-yellow-300 px-2 py-0.5 rounded border border-charcoal">
                          {paper.alignmentScore}% Match
                        </span>
                      </div>
                      <p className="font-display font-bold text-sm text-charcoal mt-2 leading-snug">
                        {paper.title}
                      </p>
                      <p className="font-sans text-xs text-gray-500 mt-0.5 font-medium">
                        {paper.author}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Drift Summary Indicator */}
            <div className="p-4 bg-white border-3 border-charcoal rounded-2xl shadow-[3px_3px_0px_0px_var(--charcoal)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-display font-black text-xs uppercase text-charcoal flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-primary-blue" />
                  Drift Trajectory
                </span>
                <span className="font-mono text-xs font-black uppercase text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-400">
                  {selectedDriftPaper.driftStatus}
                </span>
              </div>
              <p className="font-sans text-xs text-gray-700 leading-relaxed font-semibold">
                {selectedDriftPaper.driftDescription}
              </p>
              <button
                onClick={handleExportDriftReport}
                className="w-full py-2 bg-primary-blue hover:bg-blue-600 text-white font-mono font-black text-xs uppercase rounded-xl border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-0.5 transition-all"
              >
                <Award className="w-4 h-4" />
                <span>{driftReportGenerated ? "Drift Log Saved (+35 XP)" : "Save Drift Benchmark"}</span>
              </button>
            </div>
          </div>

          {/* Right Line Graph Canvas */}
          <div className="lg:col-span-8 bg-white border-3 border-charcoal rounded-2xl p-6 shadow-[4px_4px_0px_0px_var(--charcoal)] flex flex-col justify-between space-y-6">
            {/* Graph Header Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-200 pb-3">
              <div className="flex flex-wrap items-center gap-4">
                {selectedDriftPaper.keywords.map((kw, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                      style={{ backgroundColor: kw.color }}
                    />
                    <span className="font-display font-bold text-xs text-charcoal">
                      {kw.name}
                    </span>
                  </div>
                ))}
                {showBenchmarkTrend && (
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-0.5 bg-emerald-500 border-t-2 border-dashed border-emerald-600" />
                    <span className="font-display font-bold text-xs text-emerald-800">
                      Global Trending Benchmark
                    </span>
                  </div>
                )}
              </div>

              <span className="font-mono text-[10px] uppercase font-black bg-yellow-200 text-charcoal px-2 py-0.5 rounded border border-charcoal">
                Interactive Timeline
              </span>
            </div>

            {/* SVG Interactive Line Chart */}
            <div className="relative w-full h-64 bg-[radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] [background-size:20px_20px] rounded-xl border border-slate-300 p-2 flex flex-col justify-between">
              <svg viewBox="0 0 500 180" className="w-full h-full overflow-visible">
                {/* Horizontal Grid lines */}
                {[0, 25, 50, 75, 100].map((val) => {
                  const y = 180 - 20 - (val / 100) * (180 - 40);
                  return (
                    <g key={val}>
                      <line
                        x1="20"
                        y1={y}
                        x2="480"
                        y2={y}
                        stroke="#e2e8f0"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      <text
                        x="10"
                        y={y + 3}
                        fontSize="8"
                        fontFamily="monospace"
                        fill="#94a3b8"
                        textAnchor="end"
                      >
                        {val}%
                      </text>
                    </g>
                  );
                })}

                {/* Global Benchmark Line (Dashed) */}
                {showBenchmarkTrend && (
                  <path
                    d={createSvgPath(globalBenchmarkData)}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                    className="opacity-90"
                  />
                )}

                {/* Keyword Lines */}
                {selectedDriftPaper.keywords.map((kw, kwIdx) => (
                  <g key={kwIdx}>
                    <path
                      d={createSvgPath(kw.data)}
                      fill="none"
                      stroke={kw.color}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    {/* Points on Line */}
                    {kw.data.map((val, idx) => {
                      const x = 20 + (idx / (kw.data.length - 1)) * (500 - 40);
                      const y = 180 - 20 - (val / 100) * (180 - 40);
                      const isHovered = hoveredYearIdx === idx;
                      return (
                        <circle
                          key={idx}
                          cx={x}
                          cy={y}
                          r={isHovered ? "6" : "4.5"}
                          fill={kw.color}
                          stroke="#1e293b"
                          strokeWidth="2"
                          className="transition-all cursor-pointer"
                          onMouseEnter={() => setHoveredYearIdx(idx)}
                          onMouseLeave={() => setHoveredYearIdx(null)}
                        />
                      );
                    })}
                  </g>
                ))}

                {/* Year Markers & Vertical Hover Line */}
                {years.map((yr, idx) => {
                  const x = 20 + (idx / (years.length - 1)) * (500 - 40);
                  const isHovered = hoveredYearIdx === idx;
                  return (
                    <g key={yr}>
                      {isHovered && (
                        <line
                          x1={x}
                          y1="20"
                          x2={x}
                          y2="160"
                          stroke="#3b82f6"
                          strokeWidth="2"
                          strokeDasharray="2 2"
                        />
                      )}
                      <text
                        x={x}
                        y="176"
                        fontSize="9"
                        fontWeight="bold"
                        fontFamily="monospace"
                        fill={isHovered ? "#1e293b" : "#64748b"}
                        textAnchor="middle"
                      >
                        {yr}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Hover Details Floating Tooltip */}
              {hoveredYearIdx !== null && (
                <div className="p-3 bg-charcoal text-white rounded-xl border-2 border-white shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-xs font-mono space-y-1 animate-fade-in">
                  <div className="flex justify-between items-center border-b border-gray-600 pb-1">
                    <span className="font-bold text-yellow-300">Year {years[hoveredYearIdx]} Snapshot</span>
                    <span className="text-[10px] text-emerald-400">
                      Global Benchmark: {globalBenchmarkData[hoveredYearIdx]}%
                    </span>
                  </div>
                  {selectedDriftPaper.keywords.map((kw, i) => (
                    <div key={i} className="flex justify-between items-center gap-4">
                      <span className="text-slate-300">{kw.name}:</span>
                      <span className="font-bold" style={{ color: kw.color }}>
                        {kw.data[hoveredYearIdx]}% Frequency
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Key Findings */}
            <div className="p-3 bg-yellow-50 border-2 border-charcoal rounded-xl flex items-center justify-between text-xs font-mono font-bold text-charcoal">
              <span className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-amber-700" />
                <span>Drift Alignment Velocity: +6.8% per annum</span>
              </span>
              <span className="text-gray-500 hidden sm:inline">
                Hover nodes for precise yearly metrics
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Scatter Plot Card */}
        <div className="md:col-span-8 bg-white border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden flex flex-col min-h-[420px]">
          <div className="bg-primary-blue text-white px-6 py-4 border-b-3 border-charcoal flex justify-between items-center">
            <h3 className="font-display font-black text-xl uppercase tracking-wide">Variable Distribution</h3>
            <span className="material-symbols-outlined font-bold text-2xl">scatter_plot</span>
          </div>

          <div className="p-8 flex-1 relative bg-[radial-gradient(#cbd5e1_2px,transparent_2px)] [background-size:24px_24px] flex items-center justify-center">
            {/* Plot Axis Lines */}
            <div className="absolute left-14 bottom-14 right-10 h-1 bg-charcoal" />
            <div className="absolute left-14 top-10 bottom-14 w-1 bg-charcoal" />

            {/* Axis Labels */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 font-mono font-black text-xs uppercase text-charcoal">
              Confidence Score (X)
            </div>
            <div className="absolute left-2 top-1/2 -rotate-90 origin-left -translate-y-1/2 font-mono font-black text-xs uppercase text-charcoal shrink-0">
              Impact Factor (Y)
            </div>

            {/* Plot Points */}
            <div className="relative w-full h-full">
              {visiblePoints.map((pt) => (
                <button
                  key={pt.id}
                  onClick={() => setSelectedPoint(pt)}
                  style={{ left: `${pt.x}%`, top: `${100 - pt.y}%` }}
                  className="absolute w-8 h-8 -ml-4 -mt-4 rounded-full border-3 border-charcoal shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:scale-125 transition-transform cursor-pointer flex items-center justify-center group"
                >
                  <div className="w-full h-full rounded-full" style={{ backgroundColor: pt.color }} />
                  <span className="absolute bottom-full mb-1 bg-charcoal text-white font-mono text-[9px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none">
                    {pt.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Paper Datasets Legend */}
        <div className="md:col-span-4 bg-white border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden flex flex-col justify-between">
          <div className="bg-secondary-yellow text-charcoal px-6 py-4 border-b-3 border-charcoal">
            <h3 className="font-display font-black text-xl uppercase tracking-wide">Paper Datasets</h3>
          </div>

          <div className="p-6 space-y-4">
            <button
              onClick={() => toggleDataset("Global Trends 2024")}
              className={`w-full flex items-center gap-4 p-4 border-3 border-charcoal rounded-2xl text-left cursor-pointer transition-all ${
                activeDatasets["Global Trends 2024"]
                  ? "bg-blue-50 shadow-[3px_3px_0px_0px_var(--charcoal)]"
                  : "bg-slate-100 opacity-60"
              }`}
            >
              <div className="w-5 h-5 bg-primary-blue border-2 border-charcoal shrink-0" />
              <div>
                <p className="font-display font-black text-sm uppercase text-charcoal">Global Trends 2024</p>
                <p className="font-mono text-xs font-semibold text-gray-500">142 Data Points</p>
              </div>
            </button>

            <button
              onClick={() => toggleDataset("User Behavior Study")}
              className={`w-full flex items-center gap-4 p-4 border-3 border-charcoal rounded-2xl text-left cursor-pointer transition-all ${
                activeDatasets["User Behavior Study"]
                  ? "bg-yellow-50 shadow-[3px_3px_0px_0px_var(--charcoal)]"
                  : "bg-slate-100 opacity-60"
              }`}
            >
              <div className="w-5 h-5 bg-secondary-yellow border-2 border-charcoal shrink-0" />
              <div>
                <p className="font-display font-black text-sm uppercase text-charcoal">User Behavior Study</p>
                <p className="font-mono text-xs font-semibold text-gray-500">89 Data Points</p>
              </div>
            </button>

            <button
              onClick={() => toggleDataset("Market Analysis (v2)")}
              className={`w-full flex items-center gap-4 p-4 border-3 border-charcoal rounded-2xl text-left cursor-pointer transition-all ${
                activeDatasets["Market Analysis (v2)"]
                  ? "bg-red-50 shadow-[3px_3px_0px_0px_var(--charcoal)]"
                  : "bg-slate-100 opacity-60"
              }`}
            >
              <div className="w-5 h-5 bg-tertiary-red border-2 border-charcoal shrink-0" />
              <div>
                <p className="font-display font-black text-sm uppercase text-charcoal">Market Analysis (v2)</p>
                <p className="font-mono text-xs font-semibold text-gray-500">65 Data Points</p>
              </div>
            </button>
          </div>

          <div className="p-6 pt-0">
            <button
              onClick={handleSyncPapers}
              className="w-full bg-primary-blue text-white font-mono font-black text-xs uppercase py-3 border-3 border-charcoal rounded-2xl shadow-[3px_3px_0px_0px_var(--charcoal)] hover:bg-blue-600 active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Sync New Papers
            </button>
          </div>
        </div>

        {/* Bar Chart Card */}
        <div className="md:col-span-6 bg-white border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden">
          <div className="bg-tertiary-red text-white px-6 py-4 border-b-3 border-charcoal flex justify-between items-center">
            <h3 className="font-display font-black text-xl uppercase tracking-wide">Keyword Frequency</h3>
            <span className="material-symbols-outlined font-bold text-2xl">bar_chart</span>
          </div>

          <div className="p-8 h-64 flex items-end justify-around gap-4 bg-slate-50">
            {[
              { label: "AI", val: 60, color: "bg-primary-blue" },
              { label: "UX", val: 90, color: "bg-secondary-yellow" },
              { label: "DATA", val: 40, color: "bg-blue-400" },
              { label: "WEB", val: 75, color: "bg-amber-400" },
              { label: "DEV", val: 55, color: "bg-tertiary-red" },
            ].map((bar) => (
              <div key={bar.label} className="flex flex-col items-center gap-2 flex-1 h-full justify-end">
                <div
                  className={`w-full max-w-[48px] ${bar.color} border-3 border-charcoal rounded-t-xl transition-all duration-500 hover:scale-x-105 shadow-[2px_0px_0px_0px_rgba(0,0,0,1)]`}
                  style={{ height: `${bar.val}%` }}
                />
                <span className="font-mono font-black text-xs uppercase text-charcoal">{bar.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* High Correlation Alert Card */}
        {!dismissedCorrelation && (
          <div className="md:col-span-6 bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col justify-center items-center text-center space-y-4">
            <div className="w-16 h-16 bg-secondary-yellow rounded-full border-3 border-charcoal flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <Star className="w-8 h-8 text-charcoal fill-charcoal" />
            </div>

            <h4 className="font-display font-black text-2xl text-charcoal">High Correlation Found!</h4>
            <p className="font-sans text-sm font-semibold text-gray-600 max-w-md">
              Articles relating to <strong className="text-primary-blue">"User Flow"</strong> and{" "}
              <strong className="text-primary-blue">"Conversion"</strong> show an 87% statistical overlap in current results.
            </p>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowCorrelationReport(true)}
                className="bg-primary-blue text-white px-6 py-2.5 border-2 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_var(--charcoal)] font-mono font-black text-xs uppercase hover:bg-blue-600 cursor-pointer"
              >
                View Report
              </button>
              <button
                onClick={() => setDismissedCorrelation(true)}
                className="bg-white text-charcoal px-6 py-2.5 border-2 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_var(--charcoal)] font-mono font-black text-xs uppercase hover:bg-slate-100 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Point Details Inspector Modal */}
      {selectedPoint && (
        <div className="fixed inset-0 bg-charcoal/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl max-w-md w-full shadow-[8px_8px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex justify-between items-center border-b-2 border-charcoal pb-3">
              <h3 className="font-display font-black text-xl text-charcoal">{selectedPoint.title}</h3>
              <button
                onClick={() => setSelectedPoint(null)}
                className="p-1 border-2 border-charcoal rounded-xl font-mono font-black text-xs hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 font-mono text-xs">
              <p><strong>Dataset:</strong> {selectedPoint.dataset}</p>
              <p><strong>Impact Factor (Y):</strong> {selectedPoint.y}%</p>
              <p><strong>Confidence Score (X):</strong> {selectedPoint.x}%</p>
              <p><strong>DOI:</strong> {selectedPoint.doi}</p>
            </div>
            <button
              onClick={() => setSelectedPoint(null)}
              className="w-full bg-primary-blue text-white font-mono font-black uppercase text-xs p-3 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)]"
            >
              Close Inspector
            </button>
          </div>
        </div>
      )}

      {/* Full Correlation Report Modal */}
      {showCorrelationReport && (
        <div className="fixed inset-0 bg-charcoal/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl max-w-xl w-full shadow-[8px_8px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex justify-between items-center border-b-2 border-charcoal pb-3">
              <h3 className="font-display font-black text-xl text-charcoal">Correlation Overlap Report</h3>
              <button
                onClick={() => setShowCorrelationReport(false)}
                className="p-1 border-2 border-charcoal rounded-xl font-mono font-black text-xs hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <p className="font-sans text-xs font-semibold text-gray-700 leading-relaxed">
              Synthesized from 14 articles across CHI 2024 and User Behavior Studies. User Flow optimization directly correlates with an 87% increase in task conversion in educational AI assistants.
            </p>
            <button
              onClick={() => setShowCorrelationReport(false)}
              className="w-full bg-primary-blue text-white font-mono font-black uppercase text-xs p-3 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)]"
            >
              Done Reading
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
