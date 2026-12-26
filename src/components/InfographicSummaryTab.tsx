import React, { useState } from "react";
import { Download, Presentation, Star, TrendingUp, Lightbulb, MapPin, CheckCircle, FileText, Globe } from "lucide-react";

interface InfographicSummaryTabProps {
  onNavigate?: (tab: string) => void;
  onAddXp?: (amount: number) => void;
}

export default function InfographicSummaryTab({ onNavigate, onAddXp }: InfographicSummaryTabProps) {
  const [isPresenting, setIsPresenting] = useState(false);
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>("GOVERNANCE");
  const [activeRegion, setActiveRegion] = useState<string>("North America");
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const keywords = [
    "ALGORITHMIC BIAS",
    "DATA PRIVACY",
    "GOVERNANCE",
    "SUSTAINABILITY",
    "LLM SAFETY",
    "REGULATION",
    "OPEN SOURCE",
  ];

  const handleExportReport = (type: string) => {
    setExportMessage(`Generating ${type}... File ready!`);
    if (onAddXp) onAddXp(50);
    setTimeout(() => setExportMessage(null), 3500);
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)]">
        <div className="max-w-2xl space-y-3">
          <div className="flex items-center gap-3">
            <span className="bg-secondary-yellow text-charcoal border-2 border-charcoal px-3 py-1 font-mono font-black text-xs rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase">
              REPORT ACTIVE
            </span>
            <span className="text-primary-blue font-mono font-bold text-xs">Last Updated: Oct 24, 2023</span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-5xl text-charcoal leading-tight">
            Literature Review: <span className="text-primary-blue">Global AI Ethics</span>
          </h1>
          <p className="font-sans text-sm md:text-base font-semibold text-gray-600">
            A visual distillation of 450+ academic papers and case studies on machine learning governance frameworks.
          </p>
        </div>

        <button
          onClick={() => setIsPresenting(true)}
          className="bg-primary-blue text-white border-3 border-charcoal px-8 py-4 font-display font-black text-lg rounded-2xl shadow-[5px_5px_0px_0px_var(--charcoal)] hover:bg-blue-600 active:translate-y-0.5 transition-all cursor-pointer flex items-center gap-3 shrink-0"
        >
          <Presentation className="w-6 h-6" />
          PRESENT
        </button>
      </div>

      {exportMessage && (
        <div className="bg-blue-100 border-4 border-charcoal p-4 rounded-2xl flex items-center gap-3 text-primary-blue font-mono font-bold text-xs shadow-[3px_3px_0px_0px_var(--charcoal)] animate-bounce">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>{exportMessage}</span>
        </div>
      )}

      {/* Bento Grid Visuals */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Main Coverage Progress Gauges */}
        <div className="md:col-span-8 bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col justify-between">
          <div>
            <h3 className="font-display font-black text-2xl text-charcoal mb-6 border-b-2 border-charcoal pb-3 uppercase tracking-wide">
              Research Saturation
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {/* Paper Coverage 88% */}
              <div className="flex flex-col items-center text-center p-4 bg-slate-50 border-2 border-charcoal rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <div className="relative w-28 h-28 mb-3">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" r="48" fill="transparent" stroke="#e2e8f0" strokeWidth="10" />
                    <circle
                      cx="56"
                      cy="56"
                      r="48"
                      fill="transparent"
                      stroke="#0066ff"
                      strokeWidth="10"
                      strokeDasharray="301.5"
                      strokeDashoffset="36"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-display font-black text-2xl text-charcoal">
                    88%
                  </div>
                </div>
                <span className="font-mono font-bold text-xs uppercase text-charcoal">Paper Coverage</span>
              </div>

              {/* Ethical Mapping 65% */}
              <div className="flex flex-col items-center text-center p-4 bg-slate-50 border-2 border-charcoal rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <div className="relative w-28 h-28 mb-3">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" r="48" fill="transparent" stroke="#e2e8f0" strokeWidth="10" />
                    <circle
                      cx="56"
                      cy="56"
                      r="48"
                      fill="transparent"
                      stroke="#e2111d"
                      strokeWidth="10"
                      strokeDasharray="301.5"
                      strokeDashoffset="105"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-display font-black text-2xl text-charcoal">
                    65%
                  </div>
                </div>
                <span className="font-mono font-bold text-xs uppercase text-charcoal">Ethical Mapping</span>
              </div>

              {/* Gap Analysis 32% */}
              <div className="flex flex-col items-center text-center p-4 bg-slate-50 border-2 border-charcoal rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <div className="relative w-28 h-28 mb-3">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" r="48" fill="transparent" stroke="#e2e8f0" strokeWidth="10" />
                    <circle
                      cx="56"
                      cy="56"
                      r="48"
                      fill="transparent"
                      stroke="#fdd400"
                      strokeWidth="10"
                      strokeDasharray="301.5"
                      strokeDashoffset="205"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-display font-black text-2xl text-charcoal">
                    32%
                  </div>
                </div>
                <span className="font-mono font-bold text-xs uppercase text-charcoal">Gap Analysis</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t-2 border-charcoal bg-slate-50 p-4 rounded-2xl border-2 italic text-xs font-semibold text-gray-700">
            "We are seeing a 14% increase in policy-focused citations compared to Q2, indicating a shift from theoretical to regulatory discourse."
          </div>
        </div>

        {/* Key Insight Callout - Crucial Pivot 42x */}
        <div className="md:col-span-4 bg-primary-blue text-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-display font-black text-2xl uppercase tracking-wide">Crucial Pivot</h3>
              <Star className="w-6 h-6 text-secondary-yellow fill-secondary-yellow" />
            </div>
            <div className="text-6xl font-display font-black my-2">42x</div>
            <p className="font-sans font-bold text-sm leading-snug">
              Increase in 'Explainability' focus since 2019 across peer-reviewed AI journals.
            </p>
          </div>
          <div className="mt-6">
            <span className="bg-white text-primary-blue border-2 border-charcoal px-4 py-2 font-mono font-black text-xs rounded-xl inline-block shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase">
              STRATEGIC PRIORITY
            </span>
          </div>
        </div>

        {/* Global Publication Density Map */}
        <div className="md:col-span-12 bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="font-display font-black text-2xl text-charcoal uppercase">Global Publication Density</h3>
            <div className="flex gap-3 font-mono text-xs font-bold">
              <button
                onClick={() => setActiveRegion("North America")}
                className={`flex items-center gap-2 px-3 py-1.5 border-2 border-charcoal rounded-xl cursor-pointer ${
                  activeRegion === "North America" ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "bg-slate-100"
                }`}
              >
                <span className="w-3 h-3 bg-primary-blue border border-charcoal rounded-xs" />
                North America (124)
              </button>
              <button
                onClick={() => setActiveRegion("Europe")}
                className={`flex items-center gap-2 px-3 py-1.5 border-2 border-charcoal rounded-xl cursor-pointer ${
                  activeRegion === "Europe" ? "bg-tertiary-red text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "bg-slate-100"
                }`}
              >
                <span className="w-3 h-3 bg-tertiary-red border border-charcoal rounded-xs" />
                Europe (89)
              </button>
              <button
                onClick={() => setActiveRegion("Asia-Pacific")}
                className={`flex items-center gap-2 px-3 py-1.5 border-2 border-charcoal rounded-xl cursor-pointer ${
                  activeRegion === "Asia-Pacific" ? "bg-secondary-yellow text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "bg-slate-100"
                }`}
              >
                <span className="w-3 h-3 bg-secondary-yellow border border-charcoal rounded-xs" />
                Asia-Pacific (56)
              </button>
            </div>
          </div>

          <div className="h-[280px] w-full bg-slate-100 rounded-2xl border-3 border-charcoal relative flex items-center justify-center overflow-hidden p-6 bg-[radial-gradient(#cbd5e1_2px,transparent_2px)] [background-size:20px_20px]">
            <div className="absolute inset-0 flex items-center justify-center opacity-15">
              <Globe className="w-72 h-72 text-charcoal" />
            </div>

            {/* Interactive Region Pins */}
            <div className="relative w-full h-full">
              <div className="absolute top-12 left-1/4 animate-bounce">
                <div className="bg-primary-blue text-white px-4 py-2 border-2 border-charcoal rounded-xl font-mono font-black text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  NORTH AMERICA: 124 PAPERS
                </div>
              </div>

              <div className="absolute top-20 right-1/3 animate-bounce" style={{ animationDelay: "0.4s" }}>
                <div className="bg-tertiary-red text-white px-4 py-2 border-2 border-charcoal rounded-xl font-mono font-black text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  EUROPE: 89 PAPERS
                </div>
              </div>

              <div className="absolute bottom-12 right-1/4 animate-bounce" style={{ animationDelay: "0.8s" }}>
                <div className="bg-secondary-yellow text-charcoal px-4 py-2 border-2 border-charcoal rounded-xl font-mono font-black text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  ASIA-PACIFIC: 56 PAPERS
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Metric Benchmarking Column */}
        <div className="md:col-span-6 bg-secondary-yellow border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-6">
          <h3 className="font-display font-black text-2xl text-charcoal uppercase">Metric Benchmarking</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between font-mono font-black text-xs uppercase mb-2">
                <span>Transparency Scores</span>
                <span>92%</span>
              </div>
              <div className="w-full h-7 bg-white border-3 border-charcoal rounded-full overflow-hidden p-0.5">
                <div className="h-full bg-primary-blue rounded-full w-[92%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-mono font-black text-xs uppercase mb-2">
                <span>Accountability Frameworks</span>
                <span>45%</span>
              </div>
              <div className="w-full h-7 bg-white border-3 border-charcoal rounded-full overflow-hidden p-0.5">
                <div className="h-full bg-tertiary-red rounded-full w-[45%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-mono font-black text-xs uppercase mb-2">
                <span>Public Trust Index</span>
                <span>76%</span>
              </div>
              <div className="w-full h-7 bg-white border-3 border-charcoal rounded-full overflow-hidden p-0.5">
                <div className="h-full bg-primary-blue rounded-full w-[76%]" />
              </div>
            </div>
          </div>
        </div>

        {/* Summary Chips & Analyst Note */}
        <div className="md:col-span-6 bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-black text-2xl text-charcoal uppercase mb-4">Top Keywords</h3>
            <div className="flex flex-wrap gap-2.5">
              {keywords.map((kw) => (
                <button
                  key={kw}
                  onClick={() => setSelectedKeyword(kw)}
                  className={`border-2 border-charcoal px-4 py-2 rounded-xl font-display font-black text-xs transition-all cursor-pointer ${
                    selectedKeyword === kw
                      ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      : "bg-slate-100 hover:bg-yellow-100 text-charcoal"
                  }`}
                >
                  {kw}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 border-3 border-charcoal bg-slate-50 rounded-2xl space-y-2">
            <div className="flex items-center gap-3">
              <Lightbulb className="w-6 h-6 text-primary-blue shrink-0" />
              <h4 className="font-display font-black text-lg text-charcoal">Analyst Note</h4>
            </div>
            <p className="font-sans text-xs font-semibold text-gray-700">
              The convergence of EU and US regulatory frameworks is accelerating. Research should focus on{" "}
              <strong>Harmonized Validation Protocols</strong> for the next six months.
            </p>
          </div>
        </div>
      </div>

      {/* Call to Action Banner */}
      <div className="bg-tertiary-red text-white border-4 border-charcoal p-8 md:p-12 rounded-3xl shadow-[8px_8px_0px_0px_var(--charcoal)] text-center space-y-6">
        <h2 className="font-display font-black text-3xl md:text-4xl">Ready to Export?</h2>
        <p className="font-sans text-sm md:text-base font-semibold max-w-2xl mx-auto opacity-95">
          Generate a high-fidelity PDF report or PowerPoint deck with all live data visualizations included.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 pt-2">
          <button
            onClick={() => handleExportReport("PDF Report")}
            className="bg-white text-charcoal border-3 border-charcoal px-8 py-4 rounded-2xl font-display font-black text-base shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-slate-100 active:translate-y-0.5 transition-all flex items-center justify-center gap-3 cursor-pointer"
          >
            <FileText className="w-5 h-5 text-tertiary-red" />
            PDF REPORT
          </button>
          <button
            onClick={() => handleExportReport("Slide Deck")}
            className="bg-secondary-yellow text-charcoal border-3 border-charcoal px-8 py-4 rounded-2xl font-display font-black text-base shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-yellow-300 active:translate-y-0.5 transition-all flex items-center justify-center gap-3 cursor-pointer"
          >
            <Presentation className="w-5 h-5" />
            SLIDE DECK
          </button>
        </div>
      </div>

      {/* Presentation Mode Modal */}
      {isPresenting && (
        <div className="fixed inset-0 bg-charcoal/90 z-50 p-6 flex flex-col justify-between text-white overflow-y-auto">
          <div className="flex justify-between items-center border-b border-gray-700 pb-4">
            <div className="font-mono text-xs uppercase font-bold text-secondary-yellow">
              Ollie Slide Deck Mode — Global AI Ethics Literature Review
            </div>
            <button
              onClick={() => setIsPresenting(false)}
              className="px-4 py-2 bg-tertiary-red text-white font-mono font-black text-xs border-2 border-white rounded-xl cursor-pointer"
            >
              EXIT PRESENTATION
            </button>
          </div>

          <div className="max-w-4xl mx-auto my-auto text-center space-y-6 py-12">
            <span className="bg-secondary-yellow text-charcoal px-4 py-1.5 font-mono font-black text-xs rounded-full uppercase">
              SLIDE 1 / 4
            </span>
            <h2 className="font-display font-black text-4xl md:text-6xl leading-tight">
              Executive Summary: <br />
              <span className="text-secondary-yellow">Machine Learning Governance Frameworks</span>
            </h2>
            <p className="font-sans text-lg text-gray-300 max-w-2xl mx-auto">
              Synthesized findings from 450+ literature sources. Explainability citations up 42x since 2019.
            </p>
          </div>

          <div className="flex justify-between items-center border-t border-gray-700 pt-4 font-mono text-xs">
            <span>Press ESC or Exit to return</span>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg">Prev Slide</button>
              <button className="px-4 py-2 bg-primary-blue text-white rounded-lg">Next Slide →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
