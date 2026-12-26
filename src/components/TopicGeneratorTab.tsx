import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import OllieLogo from "./OllieLogo";

interface TopicGeneratorTabProps {
  onNavigate: (tabId: string) => void;
  onAddXp?: (amount: number) => void;
  selectedTopicArea?: string;
  onTopicChange?: (topic: string) => void;
}

interface InterestNode {
  id: string;
  label: string;
  colorClass: string;
  density: "High" | "Medium" | "Emerging";
  category: string;
  citations: string;
}

interface CuratedLead {
  id: string;
  categoryTag: string;
  title: string;
  description: string;
  tags: string[];
  imageSrc: string;
  impactScore: number;
  bgClass: string;
}

export default function TopicGeneratorTab({
  onNavigate,
  onAddXp,
  selectedTopicArea = "Neural Interfaces & AI Architecture",
  onTopicChange,
}: TopicGeneratorTabProps) {
  const [searchPrompt, setSearchPrompt] = useState(selectedTopicArea || "");
  const [isScanning, setIsScanning] = useState(false);
  const [activeNodes, setActiveNodes] = useState<string[]>([
    "Neural Interfaces",
    "Bioethics",
    "Signal Processing",
    "Cognitive Load",
    "LLM Training",
  ]);

  const [sparklines, setSparklines] = useState([
    {
      title: "Citation Velocity",
      value: "+15.4%",
      color: "#0058bd",
      bg: "bg-blue-500/10",
      path: "M0 35 L10 30 L20 32 L30 20 L40 25 L50 15 L60 18 L70 5 L80 10 L90 2 L100 8",
    },
    {
      title: "Funding Flux",
      value: "$12.8M",
      color: "#745c00",
      bg: "bg-yellow-500/10",
      path: "M0 20 L15 25 L30 15 L45 20 L60 5 L75 10 L100 2",
    },
    {
      title: "Peer Review Density",
      value: "High",
      color: "#b21f2d",
      bg: "bg-red-500/10",
      path: "M0 10 L20 5 L40 15 L60 8 L80 20 L100 12",
    },
  ]);

  const [curatedLeads, setCuratedLeads] = useState<CuratedLead[]>([
    {
      id: "bci-sleep",
      categoryTag: "Bio-Neural Sync",
      title: "The Ethics of BCI in Sleep",
      description:
        "Investigating the regulatory vacuum in consumer-grade brain-computer interfaces during non-rapid eye movement sleep cycles.",
      tags: ["Policy", "Biology"],
      imageSrc:
        "https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=600&q=80",
      impactScore: 94,
      bgClass: "bg-primary-blue",
    },
    {
      id: "mycelium-data",
      categoryTag: "Synthetic Ag",
      title: "Mycelium as Data Storage",
      description:
        "A comparative analysis of fungal networks versus traditional server-based architectures for cold data storage.",
      tags: ["CS", "Nature"],
      imageSrc:
        "https://images.unsplash.com/photo-1518152006812-edab29b069ac?auto=format&fit=crop&w=600&q=80",
      impactScore: 88,
      bgClass: "bg-secondary-yellow",
    },
    {
      id: "boredom-economy",
      categoryTag: "Kinetic Cities",
      title: "The 'Boredom' Economy",
      description:
        "How urban architecture can be optimized to trigger 'productive daydreaming' phases in hybrid remote workers.",
      tags: ["Psych", "Urban"],
      imageSrc:
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80",
      impactScore: 91,
      bgClass: "bg-tertiary-red",
    },
  ]);

  const [nodes, setNodes] = useState<InterestNode[]>([
    { id: "1", label: "Neural Interfaces", colorClass: "bg-primary-blue text-white", density: "High", category: "Bioethics", citations: "14.2k" },
    { id: "2", label: "Bioethics", colorClass: "bg-secondary-yellow text-charcoal", density: "High", category: "Policy", citations: "9.8k" },
    { id: "3", label: "Signal Processing", colorClass: "bg-tertiary-red text-white", density: "Emerging", category: "CS", citations: "6.1k" },
    { id: "4", label: "Cognitive Load", colorClass: "bg-blue-600 text-white", density: "Medium", category: "Psych", citations: "11.4k" },
    { id: "5", label: "LLM Training", colorClass: "bg-amber-400 text-charcoal", density: "High", category: "CS", citations: "28.5k" },
    { id: "6", label: "Quantum Bio-Sensors", colorClass: "bg-purple-600 text-white", density: "Emerging", category: "Physics", citations: "3.4k" },
  ]);

  const [newTopicInput, setNewTopicInput] = useState("");

  const sampleImages = [
    "https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1518152006812-edab29b069ac?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80",
  ];

  const handleFetchTopics = async (topicToScan: string) => {
    if (!topicToScan.trim()) return;
    setIsScanning(true);
    if (onTopicChange) onTopicChange(topicToScan);

    try {
      const res = await fetch("/api/analyze-topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topicToScan, activeNodes }),
      });

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.curatedLeads) && data.curatedLeads.length > 0) {
          const formattedLeads: CuratedLead[] = data.curatedLeads.map((lead: any, idx: number) => ({
            id: lead.id || `lead-${idx}`,
            categoryTag: lead.categoryTag || "Research Frontier",
            title: lead.title,
            description: lead.description,
            tags: Array.isArray(lead.tags) ? lead.tags : ["Research", "Empirical"],
            imageSrc: sampleImages[idx % sampleImages.length],
            impactScore: lead.impactScore || 90,
            bgClass: idx % 3 === 0 ? "bg-primary-blue" : idx % 3 === 1 ? "bg-secondary-yellow" : "bg-tertiary-red",
          }));
          setCuratedLeads(formattedLeads);
        }

        if (Array.isArray(data.interestNodes) && data.interestNodes.length > 0) {
          const formattedNodes: InterestNode[] = data.interestNodes.map((node: any, idx: number) => ({
            id: node.id || String(idx),
            label: node.label,
            colorClass: idx % 2 === 0 ? "bg-primary-blue text-white" : "bg-secondary-yellow text-charcoal",
            density: node.density || "High",
            category: node.category || "Core",
            citations: node.citations || "10.0k",
          }));
          setNodes(formattedNodes);
          setActiveNodes(formattedNodes.map((n) => n.label));
        }

        if (data.trends) {
          setSparklines([
            {
              title: "Citation Velocity",
              value: data.trends.citationVelocity || "+18.4%",
              color: "#0058bd",
              bg: "bg-blue-500/10",
              path: "M0 35 L10 25 L20 28 L30 15 L40 20 L50 10 L60 14 L70 4 L80 8 L90 2 L100 5",
            },
            {
              title: "Funding Flux",
              value: data.trends.fundingFlux || "$14.2M",
              color: "#745c00",
              bg: "bg-yellow-500/10",
              path: "M0 25 L15 20 L30 12 L45 18 L60 4 L75 8 L100 2",
            },
            {
              title: "Peer Review Density",
              value: data.trends.peerReviewDensity || "High",
              color: "#b21f2d",
              bg: "bg-red-500/10",
              path: "M0 15 L20 8 L40 12 L60 5 L80 15 L100 8",
            },
          ]);
        }
      }
    } catch (err) {
      console.error("Topic generator search error:", err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleSubmitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchPrompt) {
      handleFetchTopics(searchPrompt);
    }
  };

  const handleAddNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicInput.trim()) return;
    const label = newTopicInput.trim();
    if (!nodes.some((n) => n.label.toLowerCase() === label.toLowerCase())) {
      const updatedNodes = [
        ...nodes,
        {
          id: String(Date.now()),
          label,
          colorClass: "bg-primary-blue text-white",
          density: "High" as const,
          category: "Custom",
          citations: "New",
        },
      ];
      setNodes(updatedNodes);
      setActiveNodes((prev) => [...prev, label]);
      handleFetchTopics(`${searchPrompt || selectedTopicArea} + ${label}`);
    }
    setNewTopicInput("");
  };

  return (
    <div className="space-y-8 font-sans text-charcoal pb-12">
      {/* Top Banner Hero */}
      <div className="relative bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[8px_8px_0px_0px_var(--charcoal)] overflow-hidden">
        <div className="absolute top-0 right-0 p-8 hidden lg:block opacity-10 pointer-events-none">
          <span className="material-symbols-outlined text-[160px]">biotech</span>
        </div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-yellow-200 border-2 border-charcoal px-3.5 py-1 rounded-full font-mono text-xs font-black uppercase mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="material-symbols-outlined text-sm font-bold animate-spin-slow">auto_awesome</span>
            Neural Lab Topic Engine
          </div>

          <h2 className="font-display font-black text-3xl md:text-4xl text-charcoal tracking-tight mb-3">
            What's your spark today?
          </h2>

          <p className="font-sans text-sm md:text-base text-gray-600 font-semibold mb-6">
            Ollie is scanning <span className="text-primary-blue font-bold">32.4M papers</span> across PubMed and Scopus to map your next big discovery.
          </p>

          <form onSubmit={handleSubmitSearch} className="relative">
            <input
              type="text"
              value={searchPrompt}
              onChange={(e) => setSearchPrompt(e.target.value)}
              placeholder="Enter keywords or interest area (e.g., Quantum AI, Microplastics, VR Therapy...)"
              className="w-full pl-5 pr-32 py-4 bg-white border-4 border-charcoal rounded-2xl text-base font-semibold focus:outline-none focus:ring-2 focus:ring-primary-blue shadow-[4px_4px_0px_0px_var(--charcoal)]"
            />
            <button
              type="submit"
              disabled={isScanning}
              className="absolute right-2.5 top-2.5 bottom-2.5 px-4 bg-primary-blue hover:bg-blue-600 text-white font-display text-xs font-black uppercase border-2 border-charcoal rounded-xl flex items-center gap-1.5 justify-center cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 disabled:opacity-50"
            >
              {isScanning ? (
                <>
                  <span className="material-symbols-outlined text-sm font-bold animate-spin">refresh</span>
                  <span>Scanning...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm font-bold">search</span>
                  <span>Generate</span>
                </>
              )}
            </button>
          </form>

          {/* Preset Interest Chips */}
          <div className="flex flex-wrap gap-2 mt-4 items-center">
            <span className="font-mono text-[10px] font-black uppercase text-gray-500">Popular Sparks:</span>
            {[
              "Artificial Intelligence in Healthcare",
              "Neuroplasticity & BCI",
              "Renewable Energy Storage",
              "Quantum Cryptography",
              "Climate Resilience",
            ].map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  setSearchPrompt(preset);
                  handleFetchTopics(preset);
                }}
                className="px-2.5 py-1 bg-slate-100 hover:bg-yellow-200 border border-charcoal rounded-lg font-mono text-[10px] font-bold text-charcoal cursor-pointer transition-colors"
              >
                + {preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid: Interactive Nodes & Impact Trends */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Interactive Data Nodes */}
        <div className="md:col-span-2 bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display font-black text-xl text-charcoal uppercase flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-blue font-bold">hub</span>
                Interest Nodes ({nodes.length})
              </h3>
              <span className="px-3 py-1 bg-yellow-100 border-2 border-charcoal rounded-full font-mono text-xs font-black uppercase shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                Active Topic Cluster
              </span>
            </div>

            {/* Node Cloud Area */}
            <div className="relative min-h-[280px] bg-slate-50 rounded-2xl border-3 border-dashed border-charcoal p-6 flex flex-wrap gap-3 items-center justify-center overflow-hidden">
              {nodes.map((node) => {
                const isActive = activeNodes.includes(node.label);
                return (
                  <button
                    type="button"
                    key={node.id}
                    onClick={() => {
                      let nextActive: string[];
                      if (isActive) {
                        nextActive = activeNodes.filter((n) => n !== node.label);
                      } else {
                        nextActive = [...activeNodes, node.label];
                      }
                      setActiveNodes(nextActive);
                      handleFetchTopics(nextActive.join(", ") || searchPrompt);
                    }}
                    className={`px-4 py-2.5 rounded-xl border-3 border-charcoal font-display font-black text-xs uppercase transition-all cursor-pointer shadow-[3px_3px_0px_0px_var(--charcoal)] hover:-translate-y-0.5 flex items-center gap-2 ${
                      isActive
                        ? "bg-secondary-yellow text-charcoal ring-2 ring-amber-500"
                        : "bg-white text-charcoal hover:bg-slate-100"
                    }`}
                  >
                    <span
                      className={`w-3 h-3 rounded-full border border-charcoal ${
                        isActive ? "bg-amber-800" : "bg-primary-blue"
                      }`}
                    />
                    {node.label}
                    <span className="font-mono text-[9px] text-gray-500 bg-slate-200 px-1.5 py-0.5 rounded border border-charcoal ml-1">
                      {node.citations}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add custom node form */}
          <form onSubmit={handleAddNode} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newTopicInput}
              onChange={(e) => setNewTopicInput(e.target.value)}
              placeholder="Add custom interest keyword..."
              className="flex-grow px-4 py-2 bg-white border-2 border-charcoal rounded-xl text-xs font-semibold focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-primary-blue hover:bg-blue-600 text-white font-display text-xs font-black uppercase border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer"
            >
              + Add Node
            </button>
          </form>
        </div>

        {/* Right: Impact Trends & Sparklines */}
        <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col justify-between">
          <div>
            <h3 className="font-display font-black text-xl text-charcoal uppercase mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-blue font-bold">trending_up</span>
              Impact Trends
            </h3>

            <div className="space-y-5">
              {sparklines.map((spark) => (
                <div key={spark.title} className="space-y-1.5">
                  <div className="flex justify-between items-end font-mono text-xs font-bold uppercase">
                    <span className="text-gray-600">{spark.title}</span>
                    <span className="text-primary-blue font-black text-sm">{spark.value}</span>
                  </div>

                  <div className={`h-10 w-full border-2 border-charcoal rounded-xl overflow-hidden relative ${spark.bg}`}>
                    <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 40">
                      <path
                        d={spark.path}
                        fill="none"
                        stroke={spark.color}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (onTopicChange && searchPrompt) onTopicChange(searchPrompt);
              onNavigate("topic-analysis");
            }}
            className="mt-6 w-full py-3 bg-charcoal hover:bg-slate-800 text-white font-display text-xs font-black uppercase tracking-wider border-2 border-charcoal rounded-xl flex items-center justify-center gap-2 shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">rocket_launch</span>
            Deploy Quest Analysis
          </button>
        </div>
      </div>

      {/* Ollie's Curated Leads */}
      <div className="space-y-4 pt-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="font-display font-black text-2xl uppercase tracking-tight text-charcoal flex items-center gap-2">
              <span className="material-symbols-outlined p-2 bg-secondary-yellow text-charcoal border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                lightbulb
              </span>
              Ollie's Curated Leads
            </h2>
            <p className="font-mono text-xs text-gray-500 uppercase font-bold mt-1">
              Active Focus Area: <span className="text-primary-blue font-black">{searchPrompt || selectedTopicArea}</span>
            </p>
          </div>
          <button
            onClick={() => onNavigate("title-analyzer")}
            className="font-mono text-xs font-black uppercase text-primary-blue hover:underline cursor-pointer flex items-center gap-1"
          >
            Optimize in Title Analyzer →
          </button>
        </div>

        {isScanning ? (
          <div className="bg-white border-4 border-charcoal rounded-3xl p-12 text-center space-y-4 shadow-[6px_6px_0px_0px_var(--charcoal)]">
            <span className="material-symbols-outlined text-5xl font-black text-primary-blue animate-spin">
              auto_awesome
            </span>
            <h3 className="font-display font-black text-xl text-charcoal uppercase">
              Scanning PubMed & Scopus for "{searchPrompt}"...
            </h3>
            <p className="font-mono text-xs font-bold text-gray-500">
              Generating high-impact title leads and citation metrics...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {curatedLeads.map((lead) => (
              <div
                key={lead.id}
                onClick={() => {
                  if (onTopicChange) onTopicChange(lead.title);
                  onNavigate("title-analyzer");
                }}
                className="bg-white border-4 border-charcoal rounded-3xl overflow-hidden shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="h-36 relative overflow-hidden border-b-4 border-charcoal">
                    <img src={lead.imageSrc} alt={lead.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <span className="absolute top-3 left-3 bg-white text-charcoal font-display text-xs font-black uppercase px-3 py-1 border-2 border-charcoal rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      {lead.categoryTag}
                    </span>
                    <span className="absolute top-3 right-3 bg-secondary-yellow text-charcoal font-mono text-xs font-black uppercase px-2.5 py-1 border-2 border-charcoal rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      {lead.impactScore} PTS
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <h4 className="font-display font-black text-lg text-charcoal leading-snug group-hover:text-primary-blue transition-colors">
                      {lead.title}
                    </h4>
                    <p className="font-sans text-xs text-gray-600 line-clamp-3 leading-relaxed font-medium">
                      {lead.description}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-0 border-t-2 border-gray-100 flex justify-between items-center mt-3">
                  <div className="flex gap-1.5 flex-wrap">
                    {lead.tags.map((t) => (
                      <span key={t} className="px-2 py-0.5 bg-slate-100 border border-charcoal rounded font-mono text-[9px] font-bold uppercase">
                        #{t}
                      </span>
                    ))}
                  </div>
                  <span className="material-symbols-outlined text-primary-blue font-bold group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Real-Time Sync Status Footer */}
      <div className="bg-white border-3 border-charcoal rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-[3px_3px_0px_0px_var(--charcoal)] text-xs font-mono font-bold uppercase text-gray-600">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-green-600 text-sm font-bold animate-pulse">
            sync
          </span>
          <span>Real-time Neural Engine Sync:</span>
        </div>

        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-1.5 bg-slate-100 border border-charcoal px-2.5 py-1 rounded-md">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            <span>PubMed</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-100 border border-charcoal px-2.5 py-1 rounded-md">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            <span>SCOPUS</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-100 border border-charcoal px-2.5 py-1 rounded-md">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            <span>arXiv</span>
          </div>
          <span className="text-primary-blue font-black">Active Query: {searchPrompt || selectedTopicArea}</span>
        </div>
      </div>
    </div>
  );
}
