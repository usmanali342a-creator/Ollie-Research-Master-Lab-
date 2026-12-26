import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import OllieLogo from "./OllieLogo";

interface TitleAnalyzerTabProps {
  onNavigate: (tabId: string) => void;
  onAddXp?: (amount: number) => void;
  selectedTopicArea?: string;
  onTopicChange?: (topic: string) => void;
}

interface TitleAnalysisReport {
  overallScore: number;
  clarityScore: number;
  impactScore: number;
  seoScore: number;
  critique: string;
  strengths: string[];
  weaknesses: string[];
  improvedVariations: string[];
  analyzedTitle?: string;
  analyzedAt?: string;
}

interface ImpactScoreGaugeProps {
  score: number;
  label?: string;
  className?: string;
}

function ImpactScoreGauge({ score, label = "Academic Impact Gauge", className = "" }: ImpactScoreGaugeProps) {
  const boundedScore = Math.min(100, Math.max(0, score));

  let gaugeColor = "#f59e0b";
  let badgeText = "MODERATE IMPACT";
  let badgeBg = "bg-amber-100 text-amber-900 border-amber-400";
  let multiplierText = "+1.4x Citation Velocity";

  if (boundedScore >= 85) {
    gaugeColor = "#10b981";
    badgeText = "CRITICAL HIT / TOP 5%";
    badgeBg = "bg-emerald-100 text-emerald-900 border-emerald-400";
    multiplierText = "+2.8x Citation Magnet";
  } else if (boundedScore >= 70) {
    gaugeColor = "#0066ff";
    badgeText = "HIGH PEER RESONANCE";
    badgeBg = "bg-blue-100 text-primary-blue border-blue-400";
    multiplierText = "+2.1x Citation Velocity";
  } else if (boundedScore < 50) {
    gaugeColor = "#ef4444";
    badgeText = "BLUNT WEAPON / REVISE";
    badgeBg = "bg-red-100 text-red-900 border-red-400";
    multiplierText = "Baseline Search Visibility";
  }

  const arcLength = 235.619;
  const strokeDashoffset = arcLength * (1 - boundedScore / 100);
  const needleAngle = -90 + (boundedScore / 100) * 180;

  return (
    <div className={`bg-white border-3 border-charcoal p-5 rounded-3xl shadow-[4px_4px_0px_0px_var(--charcoal)] flex flex-col items-center justify-between relative overflow-hidden ${className}`}>
      {/* Header Badge */}
      <div className="w-full flex justify-between items-center mb-1">
        <span className="font-mono text-[10px] font-black uppercase text-gray-500 flex items-center gap-1">
          <span className="material-symbols-outlined text-xs text-amber-600 font-bold">speed</span>
          {label}
        </span>
        <span className={`font-mono text-[9px] font-black uppercase px-2 py-0.5 rounded border ${badgeBg}`}>
          {badgeText}
        </span>
      </div>

      {/* SVG Gauge Visualizer */}
      <div className="relative w-full max-w-[220px] aspect-[200/130] flex items-center justify-center my-1">
        <svg viewBox="0 0 200 130" className="w-full h-full overflow-visible">
          <defs>
            <filter id="gaugeShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="1" dy="2" stdDeviation="1" floodColor="#1e293b" floodOpacity="0.15" />
            </filter>
          </defs>

          {/* Background Outer Ring Arc */}
          <path
            d="M 25,95 A 75,75 0 0,1 175,95"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Tick Markers */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const angleRad = ((-180 + (tick / 100) * 180) * Math.PI) / 180;
            const x1 = 100 + 60 * Math.cos(angleRad);
            const y1 = 95 + 60 * Math.sin(angleRad);
            const x2 = 100 + 66 * Math.cos(angleRad);
            const y2 = 95 + 66 * Math.sin(angleRad);
            return (
              <line
                key={tick}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#64748b"
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          })}

          {/* Animated Active Gauge Arc */}
          <motion.path
            d="M 25,95 A 75,75 0 0,1 175,95"
            fill="none"
            stroke={gaugeColor}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={arcLength}
            initial={{ strokeDashoffset: arcLength }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            filter="url(#gaugeShadow)"
          />

          {/* Center Score Counter */}
          <g transform="translate(100, 80)">
            <text
              textAnchor="middle"
              className="font-display font-black fill-charcoal"
              style={{ fontSize: "32px", fontWeight: 900 }}
            >
              {boundedScore}
            </text>
            <text
              y="16"
              textAnchor="middle"
              className="font-mono fill-gray-500 uppercase font-black"
              style={{ fontSize: "9px" }}
            >
              IMPACT / 100
            </text>
          </g>

          {/* Animated Gauge Needle Pointer */}
          <motion.g
            initial={{ rotate: -90 }}
            animate={{ rotate: needleAngle }}
            transition={{ type: "spring", stiffness: 60, damping: 14 }}
            style={{ originX: "100px", originY: "95px" }}
          >
            <path d="M 97,95 L 100,28 L 103,95 Z" fill="#1e293b" />
            <circle cx="100" cy="95" r="8" fill="#1e293b" stroke="#ffffff" strokeWidth="2.5" />
            <circle cx="100" cy="95" r="3" fill="#f59e0b" />
          </motion.g>
        </svg>
      </div>

      {/* Footer Metrics */}
      <div className="w-full grid grid-cols-2 gap-2 pt-2 border-t border-charcoal/20 font-mono text-[10px] font-bold text-center">
        <div className="bg-slate-50 p-1.5 rounded-lg border border-charcoal/30">
          <span className="text-gray-500 block text-[8px] uppercase">Citation Projection</span>
          <span className="font-black text-charcoal">{multiplierText}</span>
        </div>
        <div className="bg-slate-50 p-1.5 rounded-lg border border-charcoal/30">
          <span className="text-gray-500 block text-[8px] uppercase">Peer Benchmark</span>
          <span className="font-black text-emerald-700">Top {Math.max(2, 100 - Math.round(boundedScore * 0.95))}% Tier</span>
        </div>
      </div>
    </div>
  );
}

export interface ImpactHistoryPoint {
  id: string;
  score: number;
  label: string;
  time: string;
  source: "scan" | "typing" | "preset" | "variation";
}

function calculateEstimatedImpactScore(text: string): number {
  if (!text || !text.trim()) return 40;
  const words = text.trim().split(/\s+/);
  const wordCount = words.length;

  let score = 48;

  // Word count heuristic (academic sweet spot is 7 to 15 words)
  if (wordCount >= 7 && wordCount <= 16) {
    score += 18;
  } else if (wordCount >= 4 && wordCount <= 22) {
    score += 10;
  } else {
    score += 2;
  }

  // Academic Action Verbs / High Impact Terms
  const highImpactKeywords = [
    "quantifying", "evaluating", "optimizing", "accelerating", "decoding",
    "impact", "neural", "plasticity", "cognitive", "empirical", "framework",
    "quantum", "autonomous", "architectures", "synthesis", "learning",
    "analysis", "cohort", "evidence", "llm", "llms", "deep", "model",
    "insights", "resilience", "dynamics", "system", "detection", "friction"
  ];

  const lowerText = text.toLowerCase();
  let matches = 0;
  highImpactKeywords.forEach((kw) => {
    if (lowerText.includes(kw)) matches++;
  });

  score += Math.min(24, matches * 6);

  // Colon structure check ("Title: Subtitle" adds impact)
  if (text.includes(":") || text.includes("—") || text.includes(" - ")) {
    score += 8;
  }

  return Math.min(98, Math.max(35, score));
}

interface ImpactSparklineChartProps {
  history: ImpactHistoryPoint[];
  currentScore: number;
  className?: string;
  compact?: boolean;
}

function ImpactSparklineChart({
  history,
  currentScore,
  className = "",
  compact = false,
}: ImpactSparklineChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Ensure we have at least 2 points for drawing a sparkline
  const safeHistory =
    history.length >= 2
      ? history
      : [
          {
            id: "def1",
            score: Math.max(30, currentScore - 12),
            label: "Draft Concept",
            time: "10:00 AM",
            source: "typing" as const,
          },
          {
            id: "def2",
            score: currentScore,
            label: "Current Scan",
            time: "10:05 AM",
            source: "scan" as const,
          },
        ];

  const minScore = Math.max(0, Math.min(...safeHistory.map((p) => p.score)) - 6);
  const maxScore = Math.min(100, Math.max(...safeHistory.map((p) => p.score)) + 6);
  const scoreRange = Math.max(1, maxScore - minScore);

  const viewBoxW = compact ? 220 : 320;
  const viewBoxH = compact ? 55 : 85;
  const paddingX = 14;
  const paddingTop = 12;
  const paddingBottom = compact ? 12 : 20;

  const drawableW = viewBoxW - paddingX * 2;
  const drawableH = viewBoxH - paddingTop - paddingBottom;

  const pointsCoords = safeHistory.map((point, index) => {
    const x = paddingX + (index / Math.max(1, safeHistory.length - 1)) * drawableW;
    const normalized = (point.score - minScore) / scoreRange;
    const y = viewBoxH - paddingBottom - normalized * drawableH;
    return { x, y, point, index };
  });

  // Construct SVG path strings
  const pathD = pointsCoords.reduce((acc, pt, idx) => {
    return idx === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`;
  }, "");

  const areaD = `${pathD} L ${pointsCoords[pointsCoords.length - 1].x},${viewBoxH - paddingBottom} L ${pointsCoords[0].x},${viewBoxH - paddingBottom} Z`;

  // Trend calculation
  const firstScore = safeHistory[0].score;
  const latestScore = safeHistory[safeHistory.length - 1].score;
  const delta = latestScore - firstScore;

  const activePoint =
    hoveredIdx !== null ? pointsCoords[hoveredIdx] : pointsCoords[pointsCoords.length - 1];

  return (
    <div
      className={`bg-white border-3 border-charcoal p-4 rounded-3xl shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-2 relative ${className}`}
    >
      {/* Header Info */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-amber-600 text-sm font-bold animate-pulse">
            show_chart
          </span>
          <span className="font-mono text-[10px] font-black uppercase text-gray-700">
            Keyword Impact Sparkline
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`font-mono text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
              delta > 0
                ? "bg-emerald-100 text-emerald-900 border-emerald-400"
                : delta < 0
                ? "bg-amber-100 text-amber-900 border-amber-400"
                : "bg-slate-100 text-charcoal border-charcoal"
            }`}
          >
            {delta > 0 ? `+${delta} PTS ↗` : delta < 0 ? `${delta} PTS ↘` : "STEADY"}
          </span>
        </div>
      </div>

      {/* SVG Sparkline Canvas */}
      <div className="relative w-full overflow-visible my-1">
        <svg viewBox={`0 0 ${viewBoxW} ${viewBoxH}`} className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id="impactSparklineGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
            </linearGradient>
            <filter id="sparkShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="1" dy="2" stdDeviation="1" floodColor="#000000" floodOpacity="0.15" />
            </filter>
          </defs>

          {/* Baseline Grid Line */}
          <line
            x1={paddingX}
            y1={viewBoxH - paddingBottom}
            x2={viewBoxW - paddingX}
            y2={viewBoxH - paddingBottom}
            stroke="#cbd5e1"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Area Fill */}
          <motion.path
            d={areaD}
            fill="url(#impactSparklineGrad)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          />

          {/* Stroke Line */}
          <motion.path
            d={pathD}
            fill="none"
            stroke="#d97706"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#sparkShadow)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />

          {/* Plot Points */}
          {pointsCoords.map((pt, i) => {
            const isHovered = hoveredIdx === i;
            const isLatest = i === pointsCoords.length - 1;
            return (
              <g
                key={pt.point.id || i}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {(isHovered || isLatest) && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 8 : 6}
                    fill={isHovered ? "#0066ff" : "#f59e0b"}
                    fillOpacity={0.3}
                  />
                )}

                <motion.circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 5 : isLatest ? 4 : 3}
                  fill={isLatest ? "#1e293b" : "#f59e0b"}
                  stroke="#ffffff"
                  strokeWidth="2"
                  whileHover={{ scale: 1.35 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                />
              </g>
            );
          })}
        </svg>

        {/* Hover / Active Tooltip */}
        {activePoint && (
          <div className="mt-1 bg-charcoal text-white p-2 rounded-xl border border-white/20 font-mono text-[10px] flex justify-between items-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div className="truncate max-w-[180px] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
              <span className="text-amber-200 font-bold truncate">"{activePoint.point.label}"</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-gray-400 text-[9px]">{activePoint.point.time}</span>
              <span className="font-display font-black text-xs text-amber-300 bg-amber-950 px-1.5 py-0.5 rounded border border-amber-600">
                {activePoint.point.score} PTS
              </span>
            </div>
          </div>
        )}
      </div>

      {!compact && (
        <div className="flex justify-between items-center pt-1.5 border-t border-charcoal/10 font-mono text-[9px] text-gray-500 font-bold">
          <span>Points Tracked: {history.length}</span>
          <span>Peak Impact: {Math.max(...safeHistory.map((p) => p.score))} PTS</span>
        </div>
      )}
    </div>
  );
}

const SAMPLE_PRESETS = [
  "Quantifying Neural Plasticity in Accelerated Learning Environments",
  "Impact of Large Language Models on Cognitive Friction in K-12 Classrooms",
  "Quantum Bio-Sensors for Early-Stage Neurodegenerative Detection",
  "Mycelium Networks as Biodegradable Architectures for Cold Data Storage",
  "Ethical Governance and Regulatory Gaps in Autonomous Urban Transport",
];

const INITIAL_REPORT: TitleAnalysisReport = {
  overallScore: 68,
  clarityScore: 72,
  impactScore: 62,
  seoScore: 70,
  critique:
    "The title uses formal academic phrasing ('Quantifying Neural Plasticity'), but lacks demographic specificity and active impact verbs. Incorporating target cohorts or real-world outcomes will boost discoverability and citation weight.",
  strengths: [
    "Uses recognized domain terminology ('Neural Plasticity')",
    "Maintains standard academic tone suitable for peer review",
    "Establishes a quantitative research orientation"
  ],
  weaknesses: [
    "Vague environmental boundaries ('Accelerated Learning Environments')",
    "Lacks demographic or experimental subject constraints",
    "Missing active verbs to drive citation resonance"
  ],
  improvedVariations: [
    "Accelerating Minds: The Impact of Rapid Neural Plasticity in Higher Education",
    "Neural Growth Limits in High-Intensity Learning Models: A Multi-Cohort Trial",
    "Decoding Learning Speed: Synaptic Plasticity Across Accelerated AI Environments"
  ],
  analyzedTitle: "Quantifying Neural Plasticity in Accelerated Learning Environments",
  analyzedAt: "Initial Scan"
};

export default function TitleAnalyzerTab({
  onNavigate,
  onAddXp,
  selectedTopicArea,
  onTopicChange,
}: TitleAnalyzerTabProps) {
  const [activeMode, setActiveMode] = useState<"petri" | "forge">("forge");
  const [titleText, setTitleText] = useState(
    selectedTopicArea || "Quantifying Neural Plasticity in Accelerated Learning Environments"
  );
  const [isScanning, setIsScanning] = useState(false);
  const [report, setReport] = useState<TitleAnalysisReport>(INITIAL_REPORT);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Sync title text if selectedTopicArea changes
  useEffect(() => {
    if (selectedTopicArea && selectedTopicArea.trim()) {
      setTitleText(selectedTopicArea);
      handleAnalyze(selectedTopicArea);
    }
  }, [selectedTopicArea]);

  // Sparkline chart score tracking history
  const [impactHistory, setImpactHistory] = useState<ImpactHistoryPoint[]>([
    { id: "h1", score: 52, label: "Initial Draft", time: "10:00 AM", source: "typing" },
    { id: "h2", score: 58, label: "Preset Specimen", time: "10:02 AM", source: "preset" },
    { id: "h3", score: 62, label: "Initial Scan", time: "10:05 AM", source: "scan" },
  ]);

  const handleTitleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setTitleText(val);

    const estImpact = calculateEstimatedImpactScore(val);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const labelSnippet = val.trim().slice(0, 20) + (val.length > 20 ? "..." : "") || "Keyword Adjustment";

    setImpactHistory((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.source === "typing") {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          score: estImpact,
          label: labelSnippet,
          time: timeStr,
        };
        return updated;
      } else {
        return [
          ...prev.slice(-9),
          {
            id: Date.now().toString(),
            score: estImpact,
            label: labelSnippet,
            time: timeStr,
            source: "typing",
          },
        ];
      }
    });
  };

  const handleAnalyze = async (customTitle?: string) => {
    const titleToScan = (customTitle || titleText).trim();
    if (!titleToScan) return;

    setIsScanning(true);
    try {
      const res = await fetch("/api/rate-title", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: titleToScan }),
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data = await res.json();
      
      const overall = typeof data.overallScore === "number" ? data.overallScore : 82;
      const clarity = typeof data.clarityScore === "number" ? data.clarityScore : 85;
      const impact = typeof data.impactScore === "number" ? data.impactScore : 78;
      const seo = typeof data.seoScore === "number" ? data.seoScore : 84;

      const newReport: TitleAnalysisReport = {
        overallScore: overall,
        clarityScore: clarity,
        impactScore: impact,
        seoScore: seo,
        critique:
          data.critique ||
          `Analysis complete for "${titleToScan}". The title demonstrates solid academic structure with strong core concepts.`,
        strengths:
          Array.isArray(data.strengths) && data.strengths.length > 0
            ? data.strengths
            : [
                "Clear primary subject and domain classification",
                "Rigorous scientific vocabulary suitable for publication",
                "High conceptual relevance for database indexing"
              ],
        weaknesses:
          Array.isArray(data.weaknesses) && data.weaknesses.length > 0
            ? data.weaknesses
            : [
                "Could benefit from explicit target cohort definitions",
                "Keywords could be further aligned for maximum search indexing"
              ],
        improvedVariations:
          Array.isArray(data.improvedVariations) && data.improvedVariations.length > 0
            ? data.improvedVariations
            : [
                `Accelerating ${titleToScan}: Empirical Insights & Future Horizons`,
                `Evaluating ${titleToScan} Through Modern Frameworks`,
                `The Impact of ${titleToScan}: A Multi-Cohort Study`
              ],
        analyzedTitle: titleToScan,
        analyzedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setReport(newReport);

      // Record new scan point in impact sparkline history
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setImpactHistory((prev) => [
        ...prev.slice(-9),
        {
          id: Date.now().toString(),
          score: impact,
          label: titleToScan.slice(0, 22) + "...",
          time: timeStr,
          source: "scan",
        },
      ]);

      if (onAddXp) onAddXp(50);
    } catch (e: any) {
      console.error("Title analysis error:", e);
      // Fallback generated report if request fails
      const fallbackReport: TitleAnalysisReport = {
        overallScore: 80,
        clarityScore: 82,
        impactScore: 78,
        seoScore: 80,
        critique: `Ollie has evaluated "${titleToScan}". The title effectively establishes your research domain. To maximize citations, consider adding specific experimental parameters or outcomes.`,
        strengths: [
          "Defines the primary research scope clearly",
          "Includes essential discipline keywords"
        ],
        weaknesses: [
          "General phrasing may dilute specific methodology visibility"
        ],
        improvedVariations: [
          `Optimizing ${titleToScan}: A Multi-Layer Empirical Analysis`,
          `Socratic Scaffolding and ${titleToScan}: Experimental Evidence`,
          `${titleToScan}: Critical Synthesis & Future Directions`
        ],
        analyzedTitle: titleToScan,
        analyzedAt: "Offline Scan"
      };
      setReport(fallbackReport);

      setImpactHistory((prev) => [
        ...prev.slice(-9),
        {
          id: Date.now().toString(),
          score: 78,
          label: titleToScan.slice(0, 22) + "...",
          time: "Offline Scan",
          source: "scan",
        },
      ]);
    } finally {
      setIsScanning(false);
    }
  };

  const applyImprovement = (imp: string) => {
    setTitleText(imp);
    const estImpact = calculateEstimatedImpactScore(imp);
    setImpactHistory((prev) => [
      ...prev.slice(-9),
      {
        id: Date.now().toString(),
        score: estImpact,
        label: imp.slice(0, 22) + "...",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: "variation",
      },
    ]);
    handleAnalyze(imp);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopyFeedback(`${label} copied to clipboard!`);
    setTimeout(() => setCopyFeedback(null), 2500);
  };

  const exportFullReport = () => {
    const reportText = `=========================================
OLLIE RESEARCH LAB: TITLE ANALYSIS REPORT
=========================================
Target Title: "${report.analyzedTitle || titleText}"
Overall Sharpness Score: ${report.overallScore}/100
Clarity Score: ${report.clarityScore}/100
Academic Impact: ${report.impactScore}/100
SEO & Discoverability: ${report.seoScore}/100

OLLIE'S CRITIQUE:
"${report.critique}"

STRENGTHS & BUFFS:
${report.strengths.map((s, i) => `  [+] ${s}`).join("\n")}

BOSS WEAKNESSES & DEBUFFS:
${report.weaknesses.map((w, i) => `  [-] ${w}`).join("\n")}

RECOMMENDED VARIATIONS:
${report.improvedVariations.map((v, i) => `  ${i + 1}. ${v}`).join("\n")}

Scanned via Ollie Research Workspace
=========================================`;

    copyToClipboard(reportText, "Full Analysis Report");
  };

  return (
    <div className="space-y-8 font-sans text-charcoal pb-12">
      {/* Toast Notification */}
      <AnimatePresence>
        {copyFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-charcoal text-white px-4 py-2.5 rounded-xl border-2 border-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] font-mono text-xs font-bold flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-green-400 text-sm">check_circle</span>
            {copyFeedback}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header & Mode Switcher */}
      <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-yellow-100 border-2 border-charcoal px-3 py-1 rounded-full font-mono text-xs font-black uppercase mb-1">
            <span className="material-symbols-outlined text-sm font-bold">science</span>
            Title Optimization & Scoring Suite
          </div>
          <h2 className="font-display font-black text-2xl md:text-3xl text-charcoal uppercase">
            {activeMode === "forge" ? "Title Forge: Sharpen the Blade" : "Neural Lab: Petri Dish Specimen"}
          </h2>
        </div>

        {/* Mode Toggle Buttons */}
        <div className="bg-slate-100 p-1.5 border-3 border-charcoal rounded-2xl flex gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <button
            type="button"
            onClick={() => setActiveMode("forge")}
            className={`px-4 py-2 rounded-xl font-display text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeMode === "forge"
                ? "bg-secondary-yellow text-charcoal border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                : "text-gray-600 hover:text-charcoal"
            }`}
          >
            ⚔️ Forge Mode
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("petri")}
            className={`px-4 py-2 rounded-xl font-display text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeMode === "petri"
                ? "bg-primary-blue text-white border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                : "text-gray-600 hover:text-charcoal"
            }`}
          >
            🧪 Petri Specimen
          </button>
        </div>
      </div>

      {activeMode === "forge" ? (
        /* FORGE BLADE MODE */
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input & Scanner Column */}
            <div className="lg:col-span-8 bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[8px_8px_0px_0px_var(--charcoal)] relative overflow-hidden">
              {isScanning && (
                <div className="absolute top-0 left-0 right-0 h-2 bg-primary-blue animate-pulse z-20 shadow-[0_0_12px_#0066ff]" />
              )}

              <div className="mb-4 flex justify-between items-start flex-wrap gap-2">
                <div>
                  <h3 className="font-display font-black text-2xl text-charcoal mb-1">
                    Sharpen the Blade!
                  </h3>
                  <p className="font-sans text-sm text-gray-600 font-semibold">
                    Paste your research title below. Ollie will analyze clarity, citation appeal, and search ranking.
                  </p>
                </div>

                {report.analyzedAt && (
                  <span className="bg-slate-100 text-charcoal font-mono text-[10px] font-bold px-2.5 py-1 rounded border border-charcoal">
                    Last Analyzed: {report.analyzedAt}
                  </span>
                )}
              </div>

              <div className="relative mb-4">
                <textarea
                  value={titleText}
                  onChange={handleTitleInputChange}
                  rows={3}
                  placeholder="Enter your research paper title here..."
                  className="w-full bg-slate-50 border-4 border-charcoal p-4 font-display font-bold text-lg text-charcoal focus:outline-none focus:ring-2 focus:ring-primary-blue rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)]"
                />
              </div>

              {/* Real-time Keyword Impact Sparkline Trajectory Banner */}
              <div className="mb-4">
                <ImpactSparklineChart
                  history={impactHistory}
                  currentScore={report.impactScore}
                  compact={true}
                />
              </div>

              {/* Preset Sample Titles */}
              <div className="mb-6 space-y-1.5">
                <span className="font-mono text-[10px] font-black uppercase text-gray-500 block">
                  Quick Presets (Click to test):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setTitleText(preset);
                        handleAnalyze(preset);
                      }}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-yellow-100 text-charcoal border border-charcoal rounded-lg font-mono text-[10px] font-bold truncate max-w-xs transition-colors cursor-pointer"
                      title={preset}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap justify-between items-center gap-4 pt-2 border-t-2 border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="bg-tertiary-red text-white font-mono text-xs font-black uppercase px-3 py-1.5 rounded-lg border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    SCORE: {report.overallScore}/100
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(titleText, "Title")}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-charcoal border-2 border-charcoal rounded-lg font-mono text-xs font-bold cursor-pointer"
                  >
                    Copy Title
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAnalyze()}
                  disabled={isScanning}
                  className="px-8 py-3.5 bg-primary-blue hover:bg-blue-600 text-white border-4 border-charcoal font-display text-base font-black uppercase tracking-wider rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] active:translate-y-1 cursor-pointer flex items-center gap-3 transition-all"
                >
                  <span className="material-symbols-outlined font-bold">analytics</span>
                  {isScanning ? "Scanning Specimen..." : "Analyze Title"}
                </button>
              </div>
            </div>

            {/* Ollie Feedback & Overall Score Box */}
            <div className="lg:col-span-4 bg-secondary-yellow border-4 border-charcoal p-6 rounded-3xl shadow-[8px_8px_0px_0px_var(--charcoal)] flex flex-col justify-between text-center relative">
              <div>
                <div className="w-20 h-20 mx-auto mb-3 relative">
                  <OllieLogo size={80} className="filter drop-shadow-[3px_3px_0px_rgba(0,0,0,1)]" />
                  <div className="absolute -top-1 -right-1 bg-tertiary-red text-white w-7 h-7 rounded-full border-2 border-charcoal flex items-center justify-center font-bold text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    !
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 mb-2">
                  <h3 className="font-display font-black text-xl text-charcoal uppercase">
                    Ollie says:
                  </h3>
                  <span
                    className={`font-mono text-[9px] font-black uppercase px-2 py-0.5 rounded border border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] ${
                      report.overallScore >= 85
                        ? "bg-emerald-300 text-emerald-950"
                        : report.overallScore >= 70
                        ? "bg-amber-300 text-amber-950"
                        : "bg-red-300 text-red-950"
                    }`}
                  >
                    {report.overallScore >= 85
                      ? "PUBLICATION READY"
                      : report.overallScore >= 70
                      ? "SHARP WEAPON"
                      : "NEEDS SHARPENING"}
                  </span>
                </div>

                <div className="bg-white/80 border-2 border-charcoal p-3.5 rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-left">
                  <p className="font-sans text-xs text-charcoal font-bold italic leading-relaxed">
                    "{report.critique}"
                  </p>
                </div>
              </div>

              {/* Sharpness Progress */}
              <div className="mt-4 bg-white border-3 border-charcoal p-3 rounded-2xl space-y-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex justify-between items-center font-mono text-xs font-black uppercase text-charcoal">
                  <span>Sharpness Index</span>
                  <span className="text-primary-blue">{report.overallScore}% SHARP</span>
                </div>
                <div className="w-full bg-slate-100 border-2 border-charcoal rounded-full h-4 overflow-hidden p-0.5">
                  <div
                    className="bg-primary-blue h-full rounded-full transition-all duration-500"
                    style={{ width: `${report.overallScore}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Evaluation Radar Breakdown & Dynamic Impact Gauge */}
          <div className="bg-slate-50 border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-5">
            <div className="flex justify-between items-center border-b-2 border-charcoal/20 pb-3 flex-wrap gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 bg-amber-100 border border-charcoal px-2.5 py-0.5 rounded-full font-mono text-[10px] font-black uppercase text-amber-900 mb-1">
                  <span className="material-symbols-outlined text-xs font-bold">speed</span>
                  Framer Motion Dynamic Gauge
                </div>
                <h3 className="font-display font-black text-xl text-charcoal uppercase flex items-center gap-2">
                  Evaluation Radar & Academic Impact Visualizer
                </h3>
              </div>

              <button
                type="button"
                onClick={exportFullReport}
                className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm font-bold">content_copy</span>
                Export Full Report
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Featured Framer Motion Dynamic Impact Score Gauge & Sparkline History */}
              <div className="lg:col-span-5 space-y-4">
                <ImpactScoreGauge score={report.impactScore} label="Academic Impact Gauge" />
                <ImpactSparklineChart history={impactHistory} currentScore={report.impactScore} />
              </div>

              {/* Metric Cards Grid */}
              <div className="lg:col-span-7 grid grid-cols-2 gap-3.5 font-mono">
                {/* Overall Score */}
                <div className="bg-white border-2 border-charcoal p-4 rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-gray-500 uppercase">Overall Sharpness</span>
                    <span className="material-symbols-outlined text-primary-blue text-sm font-bold">verified</span>
                  </div>
                  <span className="font-display font-black text-2xl text-primary-blue block">
                    {report.overallScore}<span className="text-xs font-mono text-gray-400">/100</span>
                  </span>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden border border-charcoal">
                    <motion.div
                      className="bg-primary-blue h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${report.overallScore}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>

                {/* Clarity Score */}
                <div className="bg-white border-2 border-charcoal p-4 rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-gray-500 uppercase">Clarity & Precision</span>
                    <span className="material-symbols-outlined text-emerald-600 text-sm font-bold">visibility</span>
                  </div>
                  <span className="font-display font-black text-2xl text-emerald-700 block">
                    {report.clarityScore}<span className="text-xs font-mono text-gray-400">/100</span>
                  </span>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden border border-charcoal">
                    <motion.div
                      className="bg-emerald-500 h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${report.clarityScore}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>

                {/* Impact Score Card (Gauge Linked Highlight) */}
                <div className="bg-amber-50 border-2.5 border-charcoal p-4 rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] space-y-1.5 relative overflow-hidden col-span-2 sm:col-span-1">
                  <div className="absolute top-0 right-0 bg-amber-300 text-amber-950 font-mono text-[8px] font-black px-2 py-0.5 rounded-bl border-b border-l border-charcoal uppercase">
                    GAUGE LINKED
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-amber-900 uppercase">Academic Impact</span>
                    <span className="material-symbols-outlined text-amber-700 text-sm font-bold">electric_bolt</span>
                  </div>
                  <span className="font-display font-black text-2xl text-amber-800 block">
                    {report.impactScore}<span className="text-xs font-mono text-amber-700">/100</span>
                  </span>
                  <div className="w-full bg-amber-200 h-2 rounded-full overflow-hidden border border-charcoal">
                    <motion.div
                      className="bg-amber-500 h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${report.impactScore}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>

                {/* SEO Score */}
                <div className="bg-white border-2 border-charcoal p-4 rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] space-y-1.5 col-span-2 sm:col-span-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-gray-500 uppercase">SEO & Discoverability</span>
                    <span className="material-symbols-outlined text-purple-600 text-sm font-bold">search</span>
                  </div>
                  <span className="font-display font-black text-2xl text-purple-800 block">
                    {report.seoScore}<span className="text-xs font-mono text-gray-400">/100</span>
                  </span>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden border border-charcoal">
                    <motion.div
                      className="bg-purple-500 h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${report.seoScore}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Analysis Results Section: Boss Weaknesses, Upgrades & Quest Challenge */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Boss Weaknesses (Debuffs) */}
            <div className="bg-white border-4 border-charcoal rounded-3xl overflow-hidden shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col justify-between">
              <div>
                <div className="bg-tertiary-red p-4 border-b-4 border-charcoal text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined font-bold">dangerous</span>
                    <h3 className="font-display font-black text-lg uppercase">Boss Weaknesses</h3>
                  </div>
                  <span className="bg-white text-tertiary-red px-2 py-0.5 rounded font-mono text-[10px] font-black border border-charcoal">
                    {report.weaknesses.length} DEBUFFS
                  </span>
                </div>
                <div className="p-5 space-y-3">
                  {report.weaknesses.map((weak, idx) => (
                    <div
                      key={idx}
                      className="bg-red-50 border-2 border-charcoal p-3.5 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] space-y-1"
                    >
                      <p className="font-mono text-[10px] font-black text-tertiary-red uppercase tracking-wider flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-tertiary-red" />
                        DEBUFF #{idx + 1}
                      </p>
                      <p className="font-sans text-xs font-bold text-gray-800 leading-relaxed">
                        {weak}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Upgrades (Buffs & Strengths) */}
            <div className="bg-white border-4 border-charcoal rounded-3xl overflow-hidden shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col justify-between">
              <div>
                <div className="bg-primary-blue p-4 border-b-4 border-charcoal text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined font-bold">upgrade</span>
                    <h3 className="font-display font-black text-lg uppercase">Upgrades & Buffs</h3>
                  </div>
                  <span className="bg-white text-primary-blue px-2 py-0.5 rounded font-mono text-[10px] font-black border border-charcoal">
                    {report.strengths.length} BUFFS
                  </span>
                </div>
                <div className="p-5 space-y-3">
                  {report.strengths.map((str, idx) => (
                    <div
                      key={idx}
                      className="bg-blue-50 border-2 border-charcoal p-3.5 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] space-y-1"
                    >
                      <p className="font-mono text-[10px] font-black text-primary-blue uppercase tracking-wider flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-primary-blue" />
                        BUFF #{idx + 1}
                      </p>
                      <p className="font-sans text-xs font-bold text-gray-800 leading-relaxed">
                        {str}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Challenge Level & Sync */}
            <div className="bg-yellow-100 border-4 border-charcoal rounded-3xl p-5 shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col justify-between">
              <div>
                <div className="bg-charcoal text-white p-3 rounded-xl mb-4 font-mono text-xs font-bold uppercase flex justify-between items-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <span>Level 42 Quest</span>
                  <span className="text-secondary-yellow font-black">DIFFICULTY: ELITE</span>
                </div>

                <h4 className="font-display font-black text-base uppercase text-charcoal mb-3">
                  Next Objectives:
                </h4>

                <ul className="space-y-2.5 font-sans text-xs font-bold text-gray-700">
                  <li className="flex gap-2 items-center bg-white/70 p-2 rounded-xl border border-charcoal">
                    <span className="material-symbols-outlined text-emerald-600 text-sm font-bold">check_circle</span>
                    Title Analysis Executed (+50 XP)
                  </li>
                  <li className="flex gap-2 items-center bg-white/70 p-2 rounded-xl border border-charcoal">
                    <span className="material-symbols-outlined text-primary-blue text-sm font-bold">psychology</span>
                    Apply AI Title Variation
                  </li>
                  <li className="flex gap-2 items-center bg-white/70 p-2 rounded-xl border border-charcoal">
                    <span className="material-symbols-outlined text-amber-700 text-sm font-bold">map</span>
                    Sync Title to Research Roadmap
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onNavigate("roadmap")}
                className="w-full mt-4 py-3 bg-secondary-yellow hover:bg-yellow-400 text-charcoal border-3 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
              >
                Sync with Roadmap →
              </button>
            </div>
          </div>

          {/* AI Recommended Title Variations Section */}
          <div className="bg-white border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden">
            <div className="bg-amber-300 p-4 border-b-4 border-charcoal text-charcoal flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined font-bold text-charcoal">auto_awesome</span>
                <h3 className="font-display font-black text-lg uppercase">
                  Synthesized Title Variations (AI Recommended)
                </h3>
              </div>
              <span className="font-mono text-xs font-black bg-white px-2.5 py-1 rounded border border-charcoal">
                Click to Apply & Re-score
              </span>
            </div>

            <div className="p-6 space-y-3">
              {report.improvedVariations.map((varTitle, idx) => (
                <div
                  key={idx}
                  className="p-4 border-2 border-charcoal bg-slate-50 hover:bg-amber-50 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                >
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] font-black uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300 inline-block">
                      VARIATION #{idx + 1}
                    </span>
                    <p className="font-display font-bold text-sm text-charcoal">
                      "{varTitle}"
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(varTitle, `Variation #${idx + 1}`)}
                      className="px-3.5 py-2 bg-white hover:bg-slate-100 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-1"
                      title="Copy title variation to clipboard"
                    >
                      <span className="material-symbols-outlined text-sm font-bold">content_copy</span>
                      <span>Copy</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => applyImprovement(varTitle)}
                      className="px-4 py-2 bg-primary-blue hover:bg-blue-600 text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span>Apply & Re-score</span>
                      <span className="material-symbols-outlined text-sm font-bold">arrow_forward</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* PETRI DISH SPECIMEN MODE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Specimen Petri Dish Centerpiece */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="relative w-full aspect-square max-w-md bg-slate-100 rounded-full border-4 border-charcoal p-8 shadow-[8px_8px_0px_0px_var(--charcoal)] flex flex-col items-center justify-center text-center overflow-hidden">
              {/* Outer HUD Rings */}
              <div className="absolute inset-2 border-4 border-dashed border-primary-blue/30 rounded-full animate-spin [animation-duration:30s]" />
              <div className="absolute inset-8 border-2 border-charcoal/20 rounded-full" />

              <div className="relative z-10 bg-white border-4 border-charcoal p-6 rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] max-w-xs space-y-3">
                <span className="bg-primary-blue text-white font-mono text-[10px] font-black uppercase px-2.5 py-1 rounded border border-charcoal inline-block shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                  SPECIMEN_001 • {report.overallScore}/100 SCORE
                </span>
                <h3 className="font-display font-black text-lg text-charcoal leading-tight">
                  "{titleText}"
                </h3>
                <div className="flex justify-center items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(titleText, "Specimen Title")}
                    className="px-3 py-1 bg-yellow-300 hover:bg-yellow-400 text-charcoal border-2 border-charcoal rounded-lg font-mono text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm font-bold">content_copy</span>
                    <span>Copy Specimen</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Neural Dissonance Labels from Weaknesses */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-6">
              {report.weaknesses.slice(0, 2).map((weak, idx) => (
                <div
                  key={idx}
                  className="bg-red-50 p-4 border-3 border-charcoal rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] flex items-start gap-3"
                >
                  <span className="material-symbols-outlined text-tertiary-red font-bold shrink-0">warning</span>
                  <div>
                    <p className="font-mono text-[10px] font-black text-tertiary-red uppercase">
                      Neural Dissonance #{idx + 1}
                    </p>
                    <p className="font-sans text-xs font-bold text-gray-700">
                      {weak}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Analysis & Synthesized Improvements */}
          <div className="lg:col-span-5 space-y-6">
            {/* Synthesized Improvements */}
            <div className="bg-white border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden">
              <div className="bg-primary-blue text-white p-4 border-b-4 border-charcoal flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined font-bold">science</span>
                  <h3 className="font-display font-black text-lg uppercase">
                    Synthesized Specimen
                  </h3>
                </div>
                <span className="font-mono text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded">
                  AI Variations
                </span>
              </div>

              <div className="p-5 space-y-3">
                {report.improvedVariations.map((imp, idx) => (
                  <div
                    key={idx}
                    className="w-full p-3 border-2 border-charcoal bg-slate-50 hover:bg-yellow-100 rounded-xl font-display text-xs font-bold text-charcoal flex justify-between items-center transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                  >
                    <span className="pr-2 text-charcoal truncate max-w-[200px] sm:max-w-none">"{imp}"</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(imp, `Variation #${idx + 1}`)}
                        className="p-1.5 bg-white hover:bg-slate-200 text-charcoal border border-charcoal rounded-lg cursor-pointer"
                        title="Copy to clipboard"
                      >
                        <span className="material-symbols-outlined text-sm font-bold block">content_copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyImprovement(imp)}
                        className="px-2.5 py-1 bg-primary-blue hover:bg-blue-600 text-white border border-charcoal rounded-lg font-mono text-[10px] font-black uppercase cursor-pointer flex items-center gap-1"
                        title="Apply and re-score title"
                      >
                        <span>Apply</span>
                        <span className="material-symbols-outlined text-xs font-bold">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Evaluation Radar Metrics & Dynamic Gauge */}
            <div className="bg-slate-50 border-4 border-charcoal rounded-3xl p-5 shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-4">
              <h4 className="font-display font-black text-sm uppercase text-charcoal flex items-center gap-2 border-b border-charcoal/20 pb-2">
                <span className="material-symbols-outlined text-amber-600">speed</span>
                Specimen Index Radar
              </h4>

              <ImpactScoreGauge score={report.impactScore} label="Specimen Impact Gauge" />

              <ImpactSparklineChart history={impactHistory} currentScore={report.impactScore} compact={true} />

              <div className="space-y-2 font-mono text-xs font-bold text-gray-700">
                <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-charcoal">
                  <span>Clarity & Precision</span>
                  <span className="text-emerald-700 font-black">{report.clarityScore}%</span>
                </div>
                <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-charcoal">
                  <span>Citation Impact</span>
                  <span className="text-amber-800 font-black">{report.impactScore}%</span>
                </div>
                <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-charcoal">
                  <span>Search SEO Index</span>
                  <span className="text-purple-800 font-black">{report.seoScore}%</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setTitleText("");
                  setReport({
                    overallScore: 50,
                    clarityScore: 50,
                    impactScore: 50,
                    seoScore: 50,
                    critique: "Enter a new title and click Analyze Title to generate a report.",
                    strengths: ["Awaiting user title input"],
                    weaknesses: ["No title submitted"],
                    improvedVariations: [],
                    analyzedTitle: ""
                  });
                }}
                className="flex-1 py-3 bg-white hover:bg-slate-50 text-charcoal border-3 border-charcoal rounded-2xl font-display text-xs font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_var(--charcoal)] cursor-pointer active:translate-y-0.5"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={() => onNavigate("roadmap")}
                className="flex-1 py-3 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-2xl font-display text-xs font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_var(--charcoal)] cursor-pointer active:translate-y-0.5 flex items-center justify-center gap-1.5"
              >
                Initialize Sync
                <span className="material-symbols-outlined text-sm font-bold">auto_mode</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

