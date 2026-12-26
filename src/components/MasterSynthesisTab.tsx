import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, TrendingUp, CheckCircle, ArrowRight, Brain, Scale, Shield, Bot, Zap, Expand, Printer, FileText, X, Camera, Check, Image as ImageIcon, Download, RefreshCw, Layers, BarChart3, Activity } from "lucide-react";
import { GeneratedImage } from "../types";
import { exportMasterSynthesisToPDF } from "../lib/pdfExport";

interface MasterSynthesisTabProps {
  onNavigate?: (tab: string) => void;
  onAddXp?: (amount: number) => void;
  onAddGeneratedImage?: (img: GeneratedImage) => void;
  generatedImages?: GeneratedImage[];
}

interface TakeawayItem {
  title: string;
  desc: string;
  source: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface HypothesisStateData {
  id: string;
  version: string;
  tag: string;
  title: string;
  statementPrefix: string;
  keyword1: string;
  statementMiddle: string;
  keyword2: string;
  statementSuffix: string;
  crossReferences: number;
  trend: string;
  activeCitations: number;
  velocity: number;
  papersPerHour: string;
  confidenceScore: number;
  chartData: number[];
  takeaways: TakeawayItem[];
}

const HYPOTHESIS_STATES: HypothesisStateData[] = [
  {
    id: "scaffolding",
    version: "Scaffolding v2.1",
    tag: "Scaffolding v2.1",
    title: "AI-GENERATED CORE HYPOTHESIS",
    statementPrefix: "The intersection of ",
    keyword1: "generative AI",
    statementMiddle: " and scaffolding theory suggests a shift from fixed curriculum to ",
    keyword2: "fluid learning pathways",
    statementSuffix: ".",
    crossReferences: 142,
    trend: "+12% vs last sync",
    activeCitations: 9,
    velocity: 84,
    papersPerHour: "1.4 PAPERS/HR",
    confidenceScore: 94,
    chartData: [35, 48, 62, 78, 84],
    takeaways: [
      {
        title: "Empirical Shift",
        desc: "Studies consistently show a 40% increase in retention when AI-tutors mimic Socratic questioning over direct instruction.",
        source: "Chen et al.",
        icon: Brain,
        color: "bg-primary-blue text-white",
      },
      {
        title: "Cognitive Load",
        desc: "Excessive personalization can lead to 'choice paralysis' if the dashboard isn't structured by clear hierarchy.",
        source: "Miller 2024",
        icon: Zap,
        color: "bg-secondary-yellow text-charcoal",
      },
      {
        title: "Ethical Guardrails",
        desc: "The synthesis identifies a lack of consensus on data ownership when models are trained on student reflections.",
        source: "Global Ethic",
        icon: Shield,
        color: "bg-tertiary-red text-white",
      },
    ],
  },
  {
    id: "neuroplasticity",
    version: "Neuroplasticity v3.0",
    tag: "Neuroplasticity",
    title: "NEURO-ADAPTIVE HYPOTHESIS",
    statementPrefix: "Real-time ",
    keyword1: "neuro-cognitive feedback",
    statementMiddle: " loops optimize memory consolidation by pacing problem difficulty to ",
    keyword2: "micro-fatigue signals",
    statementSuffix: ".",
    crossReferences: 189,
    trend: "+28% vs last sync",
    activeCitations: 14,
    velocity: 92,
    papersPerHour: "2.1 PAPERS/HR",
    confidenceScore: 98,
    chartData: [42, 58, 71, 86, 92],
    takeaways: [
      {
        title: "Micro-Fatigue Detection",
        desc: "Eye tracking and EEG latencies detect cognitive saturation 3.2 minutes before subjective user awareness.",
        source: "Kovacs & Zhang 2025",
        icon: Brain,
        color: "bg-purple-600 text-white",
      },
      {
        title: "Memory Encoding",
        desc: "Spacing intervals dynamically lengthen during high-theta rhythm states, boosting 30-day recall by 52%.",
        source: "Nature Neuroscience",
        icon: Zap,
        color: "bg-emerald-400 text-charcoal",
      },
      {
        title: "Bio-Privacy Protocol",
        desc: "Encrypted local processing guarantees neural telemetry never leaves client memory buffers.",
        source: "IEEE BioEthics",
        icon: Shield,
        color: "bg-blue-600 text-white",
      },
    ],
  },
  {
    id: "latency",
    version: "Latency Metrics v1.8",
    tag: "Latency Metrics",
    title: "HIGH-SPEED SYNTHESIS HYPOTHESIS",
    statementPrefix: "Achieving ",
    keyword1: "sub-100ms LLM inference",
    statementMiddle: " latency enables uninterrupted dialogic scaffolding and maintains ",
    keyword2: "deep flow immersion",
    statementSuffix: ".",
    crossReferences: 116,
    trend: "+8% vs last sync",
    activeCitations: 7,
    velocity: 76,
    papersPerHour: "0.9 PAPERS/HR",
    confidenceScore: 89,
    chartData: [28, 41, 55, 66, 76],
    takeaways: [
      {
        title: "Conversational Flow",
        desc: "Latency thresholds above 300ms trigger cognitive context switches, reducing problem-solving momentum.",
        source: "ACM HCI 2025",
        icon: Brain,
        color: "bg-amber-400 text-charcoal",
      },
      {
        title: "Edge Speculation",
        desc: "Speculative decoding models on local NPUs save 64% power while predicting next Socratic hints.",
        source: "SysML Conf",
        icon: Zap,
        color: "bg-primary-blue text-white",
      },
      {
        title: "Quantization Tradeoff",
        desc: "Quantized 8-bit models maintain 96.4% reasoning accuracy with 4x higher inference throughput.",
        source: "ArXiv LLM Bench",
        icon: Scale,
        color: "bg-tertiary-red text-white",
      },
    ],
  },
];

export default function MasterSynthesisTab({
  onNavigate,
  onAddXp,
  onAddGeneratedImage,
  generatedImages = [],
}: MasterSynthesisTabProps) {
  const [activeHypothesisIndex, setActiveHypothesisIndex] = useState<number>(0);
  const [isHypothesisExpanded, setIsHypothesisExpanded] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [snapshotToast, setSnapshotToast] = useState(false);
  const [pdfToast, setPdfToast] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [ollieThinkingText, setOllieThinkingText] = useState(
    "I'm finding some really interesting correlations in the latest 12 papers regarding Scaffolding Theory. Select a hypothesis state below to explore!"
  );

  const currentHypothesis = HYPOTHESIS_STATES[activeHypothesisIndex];

  const handleSynthesizeNew = () => {
    setIsSynthesizing(true);
    setOllieThinkingText("Re-scanning 12 papers... Synthesizing new inter-disciplinary correlations...");
    setTimeout(() => {
      const nextIndex = (activeHypothesisIndex + 1) % HYPOTHESIS_STATES.length;
      setActiveHypothesisIndex(nextIndex);
      setIsSynthesizing(false);
      setOllieThinkingText(
        `Fresh hypothesis state updated to [${HYPOTHESIS_STATES[nextIndex].version}]! Integrated new citations from Nature & ICML.`
      );
      if (onAddXp) onAddXp(80);
    }, 1200);
  };

  const handleSelectHypothesisState = (index: number) => {
    if (index === activeHypothesisIndex) return;
    setActiveHypothesisIndex(index);
    setOllieThinkingText(
      `Switched to state [${HYPOTHESIS_STATES[index].version}]. Updating cross-references and citation charts...`
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const fullStatement = `${currentHypothesis.statementPrefix}${currentHypothesis.keyword1}${currentHypothesis.statementMiddle}${currentHypothesis.keyword2}${currentHypothesis.statementSuffix}`;
    exportMasterSynthesisToPDF({
      hypothesisText: fullStatement,
      tags: HYPOTHESIS_STATES.map((h) => h.version),
      metrics: {
        crossReferences: currentHypothesis.crossReferences,
        activeCitations: currentHypothesis.activeCitations,
        velocity: currentHypothesis.papersPerHour,
      },
      thinkingNote: ollieThinkingText,
      generatedImages: generatedImages,
    });
    if (onAddXp) onAddXp(60);
    setPdfToast(true);
    setTimeout(() => setPdfToast(false), 4500);
  };

  const handleTakeSnapshot = () => {
    const width = 800;
    const height = 600;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 1. Background
    ctx.fillStyle = "#FAF9F5";
    ctx.fillRect(0, 0, width, height);

    // Outer border
    ctx.strokeStyle = "#1B1B1B";
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, width - 12, height - 12);

    // 2. Header Banner
    ctx.fillStyle = "#2563EB";
    ctx.fillRect(20, 20, width - 40, 70);
    ctx.strokeStyle = "#1B1B1B";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, width - 40, 70);

    ctx.fillStyle = "#FFDE59";
    ctx.font = "900 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(`MASTER SYNTHESIS • ${currentHypothesis.version.toUpperCase()}`, 36, 56);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 12px 'Courier New', monospace";
    ctx.fillText(`SNAPSHOT GENERATED: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 36, 78);

    // 3. Core Hypothesis Card
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(20, 110, width - 40, 210);
    ctx.strokeRect(20, 110, width - 40, 210);

    // Card Header Badge
    ctx.fillStyle = "#FFDE59";
    ctx.fillRect(36, 126, 260, 30);
    ctx.strokeRect(36, 126, 260, 30);
    ctx.fillStyle = "#1B1B1B";
    ctx.font = "900 13px 'Courier New', monospace";
    ctx.fillText(currentHypothesis.title, 48, 146);

    // Hypothesis Quote Text
    ctx.fillStyle = "#1B1B1B";
    ctx.font = "900 18px 'Plus Jakarta Sans', sans-serif";
    const line1 = `"${currentHypothesis.statementPrefix}${currentHypothesis.keyword1}`;
    const line2 = `${currentHypothesis.statementMiddle}${currentHypothesis.keyword2}${currentHypothesis.statementSuffix}"`;
    ctx.fillText(line1, 36, 195);
    ctx.fillText(line2, 36, 225);

    // Tags
    const tags = HYPOTHESIS_STATES.map((s) => s.tag);
    let tagX = 36;
    tags.forEach((tag) => {
      const isSel = tag === currentHypothesis.tag;
      ctx.fillStyle = isSel ? "#2563EB" : "#EFF6FF";
      ctx.fillRect(tagX, 260, 150, 32);
      ctx.strokeRect(tagX, 260, 150, 32);
      ctx.fillStyle = isSel ? "#FFFFFF" : "#2563EB";
      ctx.font = "bold 12px 'Courier New', monospace";
      ctx.fillText(tag, tagX + 12, 281);
      tagX += 162;
    });

    // 4. Metrics Cards Grid (3 Columns)
    // Card A: Cross-References
    ctx.fillStyle = "#FF5A5F";
    ctx.fillRect(20, 340, 240, 180);
    ctx.strokeRect(20, 340, 240, 180);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 12px 'Courier New', monospace";
    ctx.fillText("CROSS-REFERENCES", 36, 368);
    ctx.font = "900 54px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(String(currentHypothesis.crossReferences), 36, 440);
    ctx.font = "bold 13px 'Courier New', monospace";
    ctx.fillText(currentHypothesis.trend, 36, 485);

    // Card B: Active Citations
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(280, 340, 240, 180);
    ctx.strokeRect(280, 340, 240, 180);

    ctx.fillStyle = "#6B7280";
    ctx.font = "bold 12px 'Courier New', monospace";
    ctx.fillText("ACTIVE CITATIONS", 296, 368);
    ctx.fillStyle = "#2563EB";
    ctx.font = "900 54px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(String(currentHypothesis.activeCitations).padStart(2, "0"), 296, 440);
    ctx.fillStyle = "#1B1B1B";
    ctx.font = "bold 13px 'Courier New', monospace";
    ctx.fillText("Verified High-Impact", 296, 485);

    // Card C: Velocity
    ctx.fillStyle = "#FFDE59";
    ctx.fillRect(540, 340, 240, 180);
    ctx.strokeRect(540, 340, 240, 180);

    ctx.fillStyle = "#1B1B1B";
    ctx.font = "bold 12px 'Courier New', monospace";
    ctx.fillText("ANALYSIS VELOCITY", 556, 368);
    ctx.font = "900 54px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(`${currentHypothesis.velocity}%`, 556, 440);
    ctx.font = "bold 13px 'Courier New', monospace";
    ctx.fillText(currentHypothesis.papersPerHour, 556, 485);

    // 5. Footer Watermark
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(20, 540, width - 40, 40);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 12px 'Courier New', monospace";
    ctx.fillText("SAVED TO LOCAL GENERATED IMAGES STUDIO • OLLIE SNAPSHOT ENGINE", 36, 565);

    // Export base64 PNG
    const dataUrl = canvas.toDataURL("image/png");
    const base64Data = dataUrl.split(",")[1];

    const snapshotImage: GeneratedImage = {
      id: `snap-${Date.now()}`,
      prompt: `Master Synthesis Metrics Snapshot [${currentHypothesis.version}]`,
      base64: base64Data,
      mimeType: "image/png",
      aspectRatio: "4:3",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    if (onAddGeneratedImage) {
      onAddGeneratedImage(snapshotImage);
    }
    if (onAddXp) {
      onAddXp(50);
    }

    setSnapshotToast(true);
    setTimeout(() => setSnapshotToast(false), 4500);
  };

  return (
    <div className="space-y-10 pb-20 relative">
      {/* Toast Notification Banner - Snapshot */}
      <AnimatePresence>
        {snapshotToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="p-4 bg-emerald-300 border-4 border-charcoal rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-wrap items-center justify-between gap-4 no-print"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white border-2 border-charcoal rounded-xl flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <Check className="w-6 h-6 text-emerald-700" />
              </div>
              <div>
                <h4 className="font-display font-black text-sm uppercase text-charcoal">
                  Hypothesis Snapshot Captured & Saved! (+50 XP)
                </h4>
                <p className="font-mono text-xs text-charcoal/80 font-bold">
                  PNG Thumbnail for [{currentHypothesis.version}] added to Image Studio.
                </p>
              </div>
            </div>
            {onNavigate && (
              <button
                onClick={() => onNavigate("image-lab")}
                className="px-3.5 py-2 bg-white hover:bg-slate-50 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider text-primary-blue flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all cursor-pointer shrink-0"
              >
                <ImageIcon className="w-4 h-4" />
                <span>View in Image Studio</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification Banner - PDF */}
      <AnimatePresence>
        {pdfToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="p-4 bg-blue-300 border-4 border-charcoal rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-wrap items-center justify-between gap-4 no-print"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white border-2 border-charcoal rounded-xl flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <Check className="w-6 h-6 text-primary-blue" />
              </div>
              <div>
                <h4 className="font-display font-black text-sm uppercase text-charcoal">
                  Master Synthesis PDF Exported! (+60 XP)
                </h4>
                <p className="font-mono text-xs text-charcoal/80 font-bold">
                  Compiled research summary PDF for [{currentHypothesis.version}] with {generatedImages.length} embedded visual figures.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header & Analysis Velocity */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)]"
      >
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1 className="font-display font-black text-3xl md:text-5xl text-charcoal flex items-center gap-3">
              Master Synthesis Hub
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleDownloadPDF}
                className="px-3.5 py-1.5 bg-emerald-400 hover:bg-emerald-500 text-charcoal border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer font-display font-black text-xs uppercase tracking-wider flex items-center gap-2 no-print"
                title="Compile and download formatted research summary PDF"
              >
                <Download className="w-4 h-4 text-charcoal" />
                <span>Download PDF</span>
              </button>
              <button
                onClick={handleTakeSnapshot}
                className="px-3.5 py-1.5 bg-primary-blue hover:bg-blue-600 text-white border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer font-display font-black text-xs uppercase tracking-wider flex items-center gap-2 no-print"
                title="Capture PNG thumbnail snapshot of current hypothesis metrics"
              >
                <Camera className="w-4 h-4 text-secondary-yellow" />
                <span>Snapshot</span>
              </button>
              <button
                onClick={() => setShowPrintModal(true)}
                className="px-3.5 py-1.5 bg-secondary-yellow hover:bg-yellow-200 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer font-display font-black text-xs uppercase tracking-wider flex items-center gap-2 text-charcoal no-print"
                title="Print clean synthesis report"
              >
                <Printer className="w-4 h-4 text-charcoal" />
                <span>Print Report</span>
              </button>
            </div>
          </div>
          <p className="font-sans text-sm md:text-base font-semibold text-gray-600 max-w-2xl mt-1">
            Unifying findings across 12 primary sources on 'The Future of Neural-Aided Education'.
          </p>
        </div>

        {/* Velocity Card */}
        <div className="bg-secondary-yellow border-3 border-charcoal p-4 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] w-full md:w-auto min-w-[240px] no-print">
          <div className="flex justify-between items-center mb-2 font-mono text-xs font-black">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-charcoal" />
              VELOCITY
            </span>
            <span className="bg-charcoal text-white px-2 py-0.5 rounded text-[10px] uppercase font-mono font-bold">
              CONFIDENCE {currentHypothesis.confidenceScore}%
            </span>
          </div>
          <div className="h-4 w-full bg-white border-2 border-charcoal rounded-full overflow-hidden p-0.5">
            <motion.div
              key={currentHypothesis.id}
              initial={{ width: 0 }}
              animate={{ width: `${currentHypothesis.velocity}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full bg-amber-400 border-r-2 border-charcoal rounded-full"
            />
          </div>
          <div className="mt-2 flex justify-between font-mono text-[10px] font-bold text-charcoal">
            <span>{currentHypothesis.velocity}% COMPLETE</span>
            <span>{currentHypothesis.papersPerHour}</span>
          </div>
        </div>
      </motion.div>

      {/* Hypothesis State Switcher Selector Bar */}
      <div className="bg-slate-100 border-4 border-charcoal p-3 rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-2 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="font-mono text-xs font-black text-charcoal uppercase flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-primary-blue" />
            SELECT HYPOTHESIS STATE:
          </span>
          <button
            onClick={handleSynthesizeNew}
            disabled={isSynthesizing}
            className="px-3 py-1 bg-amber-300 hover:bg-amber-400 border-2 border-charcoal rounded-xl font-mono text-[11px] font-black uppercase text-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSynthesizing ? "animate-spin" : ""}`} />
            <span>{isSynthesizing ? "SYNTHESIZING..." : "RE-SYNTHESIZE NEXT STATE"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {HYPOTHESIS_STATES.map((stateItem, idx) => {
            const isActive = idx === activeHypothesisIndex;
            return (
              <button
                key={stateItem.id}
                type="button"
                onClick={() => handleSelectHypothesisState(idx)}
                className={`relative p-3 rounded-xl border-2 border-charcoal text-left font-display text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex flex-col justify-between overflow-hidden ${
                  isActive
                    ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_var(--charcoal)]"
                    : "bg-white hover:bg-blue-50 text-charcoal"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeHypothesisIndicator"
                    className="absolute inset-0 bg-primary-blue border-2 border-charcoal rounded-xl -z-0"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="relative z-10 flex items-center justify-between">
                  <span className={isActive ? "text-secondary-yellow" : "text-primary-blue"}>
                    STATE 0{idx + 1}
                  </span>
                  <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${
                    isActive ? "bg-white text-charcoal border-charcoal font-bold" : "bg-slate-100 border-charcoal text-gray-600"
                  }`}>
                    {stateItem.version}
                  </span>
                </div>
                <div className="relative z-10 mt-1.5 font-sans font-bold text-[11px] line-clamp-1 opacity-90">
                  {stateItem.tag}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bento Synthesis Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Main AI Core Hypothesis Card */}
        <div className="md:col-span-8 bg-white border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden flex flex-col justify-between">
          <div className="bg-primary-blue text-white p-4 border-b-3 border-charcoal flex justify-between items-center">
            <AnimatePresence mode="wait">
              <motion.h3
                key={currentHypothesis.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
                className="font-mono font-black text-xs uppercase flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-secondary-yellow" />
                {currentHypothesis.title} [{currentHypothesis.version}]
              </motion.h3>
            </AnimatePresence>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadPDF}
                className="px-2.5 py-1 bg-emerald-300 hover:bg-emerald-400 text-charcoal border-2 border-charcoal rounded-lg font-mono font-bold text-xs uppercase flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all cursor-pointer"
                title="Download formatted summary PDF"
              >
                <Download className="w-3.5 h-3.5 text-charcoal" />
                <span className="hidden sm:inline">PDF</span>
              </button>
              <button
                onClick={handleTakeSnapshot}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 text-charcoal border-2 border-charcoal rounded-lg font-mono font-bold text-xs uppercase flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all cursor-pointer"
                title="Capture PNG thumbnail snapshot"
              >
                <Camera className="w-3.5 h-3.5 text-primary-blue" />
                <span className="hidden sm:inline">Snapshot</span>
              </button>
              <button
                onClick={() => setIsHypothesisExpanded(!isHypothesisExpanded)}
                className="p-1 hover:bg-blue-600 rounded cursor-pointer"
                title="Toggle Expanded View"
              >
                <Expand className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentHypothesis.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <p className="font-display font-black text-2xl md:text-3xl text-charcoal leading-tight">
                  "{currentHypothesis.statementPrefix}
                  <span className="bg-secondary-yellow px-2 py-0.5 border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] inline-block my-1">
                    {currentHypothesis.keyword1}
                  </span>
                  {currentHypothesis.statementMiddle}
                  <span className="bg-blue-100 text-primary-blue px-2 py-0.5 border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] inline-block my-1">
                    {currentHypothesis.keyword2}
                  </span>
                  {currentHypothesis.statementSuffix}"
                </p>

                {isHypothesisExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-4 bg-amber-50 border-2 border-charcoal rounded-xl text-xs font-mono text-charcoal font-semibold space-y-2"
                  >
                    <div className="font-black text-primary-blue uppercase">
                      Expanded State Analysis Notes:
                    </div>
                    <p>
                      Confidence Score: {currentHypothesis.confidenceScore}% based on {currentHypothesis.crossReferences} cross-document node citations across PubMed, arXiv, and IEEE Xplore.
                    </p>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap gap-2.5 pt-2">
              {HYPOTHESIS_STATES.map((stateItem, idx) => (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  key={stateItem.id}
                  onClick={() => handleSelectHypothesisState(idx)}
                  className={`border-2 border-charcoal px-3.5 py-1.5 rounded-full font-mono font-bold text-xs cursor-pointer transition-colors ${
                    activeHypothesisIndex === idx
                      ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_var(--charcoal)]"
                      : "bg-slate-100 hover:bg-yellow-100 text-charcoal"
                  }`}
                >
                  {stateItem.version}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Column */}
        <div className="md:col-span-4 grid grid-rows-2 gap-6">
          {/* Card A: Cross-References */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHypothesis.id + "-crossref"}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.3 }}
              className="bg-tertiary-red text-white border-4 border-charcoal rounded-3xl p-6 shadow-[5px_5px_0px_0px_var(--charcoal)] flex flex-col justify-center"
            >
              <span className="font-mono text-xs font-bold uppercase opacity-80">Cross-References</span>
              <div className="text-5xl font-display font-black my-1">
                {currentHypothesis.crossReferences}
              </div>
              <div className="flex items-center gap-1 font-mono text-xs font-bold">
                <TrendingUp className="w-4 h-4" />
                <span>{currentHypothesis.trend}</span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Card B: Active Citations */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHypothesis.id + "-citations"}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.3, delay: 0.05 }}
              className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[5px_5px_0px_0px_var(--charcoal)] relative overflow-hidden flex flex-col justify-center"
            >
              <span className="font-mono text-xs font-bold uppercase text-gray-500">Active Citations</span>
              <div className="text-5xl font-display font-black text-primary-blue my-1">
                {String(currentHypothesis.activeCitations).padStart(2, "0")}
              </div>
              <p className="font-mono text-xs font-bold uppercase text-charcoal">Verified High-Impact Sources</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Interactive SVG Citation Growth Chart */}
        <div className="md:col-span-12 bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-charcoal pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary-blue" />
              <h3 className="font-display font-black text-lg text-charcoal uppercase">
                Citation Velocity & Correlation Curve
              </h3>
            </div>
            <span className="font-mono text-xs font-bold text-gray-500 bg-amber-100 border border-charcoal px-2.5 py-1 rounded-lg">
              STATE: {currentHypothesis.version}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* SVG Chart */}
            <div className="lg:col-span-8 bg-slate-50 border-3 border-charcoal p-4 rounded-2xl relative overflow-hidden">
              <div className="flex justify-between items-center mb-2 font-mono text-[10px] font-bold text-gray-500">
                <span>PAPER ITERATION (1 - 5)</span>
                <span>CITATION DENSITY CURVE</span>
              </div>
              <div className="h-36 w-full relative flex items-end">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 400 120" preserveAspectRatio="none">
                  {/* Grid lines */}
                  <line x1="0" y1="30" x2="400" y2="30" stroke="#E2E8F0" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="0" y1="60" x2="400" y2="60" stroke="#E2E8F0" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="0" y1="90" x2="400" y2="90" stroke="#E2E8F0" strokeDasharray="4 4" strokeWidth="1" />

                  {/* Animated Path */}
                  <AnimatePresence mode="wait">
                    <motion.path
                      key={currentHypothesis.id + "-path"}
                      d={`M 0 ${120 - (currentHypothesis.chartData[0] / 100) * 100} L 100 ${
                        120 - (currentHypothesis.chartData[1] / 100) * 100
                      } L 200 ${120 - (currentHypothesis.chartData[2] / 100) * 100} L 300 ${
                        120 - (currentHypothesis.chartData[3] / 100) * 100
                      } L 400 ${120 - (currentHypothesis.chartData[4] / 100) * 100}`}
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      exit={{ pathLength: 0 }}
                      transition={{ duration: 0.8, ease: "easeInOut" }}
                    />
                  </AnimatePresence>

                  {/* Animated Data Points */}
                  {currentHypothesis.chartData.map((val, idx) => {
                    const cx = idx * 100;
                    const cy = 120 - (val / 100) * 100;
                    return (
                      <AnimatePresence key={`dot-${currentHypothesis.id}-${idx}`} mode="wait">
                        <motion.circle
                          cx={cx}
                          cy={cy}
                          r="6"
                          fill="#FFDE59"
                          stroke="#1B1B1B"
                          strokeWidth="2.5"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.2 + idx * 0.1, type: "spring" }}
                        />
                      </AnimatePresence>
                    );
                  })}
                </svg>
              </div>

              <div className="flex justify-between font-mono text-[10px] font-bold text-charcoal mt-2 pt-2 border-t border-slate-200">
                <span>Phase 1</span>
                <span>Phase 2</span>
                <span>Phase 3</span>
                <span>Phase 4</span>
                <span>Phase 5 (Current)</span>
              </div>
            </div>

            {/* Metrics Breakdown List */}
            <div className="lg:col-span-4 space-y-3 font-mono text-xs">
              <div className="p-3 bg-blue-50 border-2 border-charcoal rounded-xl flex items-center justify-between">
                <span className="font-bold text-gray-700">Cross-Refs Density:</span>
                <span className="font-black text-primary-blue text-sm">{currentHypothesis.crossReferences} Nodes</span>
              </div>
              <div className="p-3 bg-amber-50 border-2 border-charcoal rounded-xl flex items-center justify-between">
                <span className="font-bold text-gray-700">Active High-Impact Citations:</span>
                <span className="font-black text-amber-700 text-sm">{currentHypothesis.activeCitations} Papers</span>
              </div>
              <div className="p-3 bg-emerald-50 border-2 border-charcoal rounded-xl flex items-center justify-between">
                <span className="font-bold text-gray-700">Synthesizing Speed:</span>
                <span className="font-black text-emerald-700 text-sm">{currentHypothesis.papersPerHour}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Key Takeaways Header & Animated Cards */}
        <div className="md:col-span-12 space-y-4">
          <div className="flex items-center gap-4">
            <h2 className="font-display font-black text-2xl text-charcoal uppercase italic underline decoration-secondary-yellow decoration-4 underline-offset-4">
              KEY SYNTHESIS TAKEAWAYS
            </h2>
            <div className="h-0.5 flex-grow bg-charcoal/20" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentHypothesis.id + "-takeaways"}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {currentHypothesis.takeaways.map((takeaway, idx) => {
                const IconComp = takeaway.icon;
                return (
                  <motion.div
                    key={takeaway.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.1 }}
                    whileHover={{ y: -4 }}
                    className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col justify-between"
                  >
                    <div>
                      <div className={`w-12 h-12 ${takeaway.color} border-3 border-charcoal rounded-2xl flex items-center justify-center mb-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]`}>
                        <IconComp className="w-6 h-6" />
                      </div>
                      <h3 className="font-display font-black text-xl text-charcoal mb-2">
                        {takeaway.title}
                      </h3>
                      <p className="font-sans text-xs font-semibold text-gray-600 mb-6 leading-relaxed">
                        {takeaway.desc}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t-2 border-charcoal pt-4 font-mono text-xs font-bold text-gray-500">
                      <span>Source: {takeaway.source}</span>
                      <ArrowRight className="w-4 h-4 text-primary-blue" />
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Ollie Floating Assistant Widget */}
      <div className="fixed bottom-24 right-6 z-40 group no-print">
        <div className="relative">
          {/* Thought Bubble */}
          <AnimatePresence mode="wait">
            <motion.div
              key={ollieThinkingText}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="absolute bottom-full right-0 mb-4 w-72 bg-white border-4 border-charcoal p-4 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] text-xs font-mono font-bold text-charcoal leading-snug"
            >
              <p>{ollieThinkingText}</p>
              <button
                onClick={handleSynthesizeNew}
                disabled={isSynthesizing}
                className="mt-2 text-[10px] bg-secondary-yellow border border-charcoal px-2 py-0.5 rounded font-black uppercase underline cursor-pointer hover:bg-yellow-300"
              >
                {isSynthesizing ? "Synthesizing..." : "Re-Synthesize Now"}
              </button>
            </motion.div>
          </AnimatePresence>

          {/* Character Widget */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleSynthesizeNew}
            className="w-16 h-16 bg-primary-blue text-white border-4 border-charcoal rounded-full flex items-center justify-center shadow-[6px_6px_0px_0px_var(--charcoal)] cursor-pointer"
          >
            <Bot className={`w-8 h-8 text-secondary-yellow ${isSynthesizing ? "animate-spin" : "animate-pulse"}`} />
          </motion.button>
        </div>
      </div>

      {/* Print Synthesis Preview Modal */}
      <AnimatePresence>
        {showPrintModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-charcoal/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto print:block"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white border-4 border-charcoal rounded-3xl p-6 sm:p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-[12px_12px_0px_0px_var(--charcoal)] text-charcoal space-y-6 print:border-none print:shadow-none print:max-h-none print:p-0 print:w-full print:max-w-none"
            >
              {/* Modal Header Controls (Hidden during print) */}
              <div className="flex items-center justify-between border-b-4 border-charcoal pb-4 no-print">
                <div className="flex items-center gap-2">
                  <FileText className="w-6 h-6 text-primary-blue" />
                  <div>
                    <h3 className="font-display font-black text-xl text-charcoal">
                      Print-Friendly Synthesis Report
                    </h3>
                    <p className="font-sans text-xs font-semibold text-gray-500">
                      Preview report before sending to system printer
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrint}
                    className="px-4 py-2 bg-primary-blue hover:bg-blue-600 text-white font-display font-black text-xs uppercase tracking-wider rounded-xl border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Printer className="w-4 h-4 text-secondary-yellow" />
                    <span>Confirm & Print</span>
                  </button>
                  <button
                    onClick={() => setShowPrintModal(false)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 border-2 border-charcoal rounded-xl text-charcoal cursor-pointer"
                    title="Close Preview"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Printable Document Content */}
              <div className="space-y-6 text-charcoal font-sans print-document-area">
                <div className="border-b-2 border-charcoal pb-4 flex justify-between items-start">
                  <div>
                    <div className="text-[10px] font-mono font-black uppercase text-primary-blue tracking-widest mb-1">
                      OLLIE RESEARCH LAB • EXECUTIVE SYNTHESIS
                    </div>
                    <h1 className="font-display font-black text-2xl sm:text-3xl text-charcoal">
                      The Future of Neural-Aided Education
                    </h1>
                    <p className="font-sans text-xs font-bold text-gray-600 mt-1">
                      Unified Report across 12 Primary Research Sources [{currentHypothesis.version}]
                    </p>
                  </div>
                  <div className="text-right font-mono text-[10px] text-gray-500 font-bold border-l-2 border-charcoal pl-3">
                    <div>
                      Date:{" "}
                      {new Date().toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                    <div>Sources: 12 Papers</div>
                    <div>Cross-Refs: {currentHypothesis.crossReferences}</div>
                  </div>
                </div>

                {/* Core Hypothesis Block */}
                <div className="bg-slate-50 border-3 border-charcoal p-5 rounded-2xl space-y-3 print:bg-white print:border-2">
                  <div className="font-mono font-black text-xs uppercase text-primary-blue flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    CORE SYNTHESIZED HYPOTHESIS [{currentHypothesis.version}]
                  </div>
                  <blockquote className="font-display font-black text-lg sm:text-xl text-charcoal leading-snug">
                    "{currentHypothesis.statementPrefix}{currentHypothesis.keyword1}{currentHypothesis.statementMiddle}{currentHypothesis.keyword2}{currentHypothesis.statementSuffix}"
                  </blockquote>
                  <div className="flex flex-wrap gap-2 pt-1 font-mono text-[10px] font-bold">
                    {HYPOTHESIS_STATES.map((h) => (
                      <span
                        key={h.id}
                        className={`border border-charcoal px-2 py-0.5 rounded ${
                          h.id === currentHypothesis.id
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-800"
                        }`}
                      >
                        {h.version}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Key Takeaways Grid */}
                <div className="space-y-3">
                  <h2 className="font-display font-black text-lg text-charcoal uppercase border-b-2 border-charcoal pb-1">
                    Key Synthesis Takeaways
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {currentHypothesis.takeaways.map((takeaway, idx) => (
                      <div key={idx} className="border-2 border-charcoal p-4 rounded-xl space-y-2 bg-white">
                        <div className="font-display font-black text-sm text-charcoal flex items-center gap-1.5">
                          {idx + 1}. {takeaway.title}
                        </div>
                        <p className="text-xs text-gray-700 font-medium">{takeaway.desc}</p>
                        <div className="font-mono text-[10px] font-bold text-gray-500 border-t border-gray-300 pt-1">
                          Source: {takeaway.source}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Research Metrics & Active Citations */}
                <div className="border-2 border-charcoal p-4 rounded-xl bg-amber-50/50 space-y-2 font-mono text-xs font-bold text-charcoal print:bg-white">
                  <div className="flex justify-between items-center border-b border-charcoal/30 pb-1">
                    <span>ANALYSIS STATUS:</span>
                    <span className="text-primary-blue">
                      {currentHypothesis.velocity}% COMPLETE ({currentHypothesis.papersPerHour})
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>ACTIVE CITATIONS:</span>
                    <span>{String(currentHypothesis.activeCitations).padStart(2, "0")} VERIFIED HIGH-IMPACT SOURCES</span>
                  </div>
                </div>

                {/* Print Footer */}
                <div className="text-center font-mono text-[9px] text-gray-400 pt-4 border-t border-gray-200">
                  Generated via Ollie Research Platform • Master Synthesis Engine
                </div>
              </div>

              {/* Bottom Actions for Modal (Hidden during print) */}
              <div className="flex justify-end gap-3 border-t-2 border-charcoal pt-4 no-print">
                <button
                  onClick={() => setShowPrintModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border-2 border-charcoal rounded-xl text-charcoal font-display font-black text-xs uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePrint}
                  className="px-5 py-2 bg-secondary-yellow hover:bg-yellow-200 text-charcoal font-display font-black text-xs uppercase tracking-wider rounded-xl border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer flex items-center gap-2"
                >
                  <Printer className="w-4 h-4 text-charcoal" />
                  <span>Print Document Now</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
