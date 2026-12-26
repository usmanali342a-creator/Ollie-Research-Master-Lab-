import React, { useState } from "react";
import { motion } from "motion/react";
import OllieLogo from "./OllieLogo";

interface RoadmapTabProps {
  onNavigate: (tabId: string) => void;
  onAddXp?: (amount: number) => void;
  xp?: number;
}

export default function RoadmapTab({ onNavigate, onAddXp, xp = 1240 }: RoadmapTabProps) {
  const [completedNodes, setCompletedNodes] = useState<number[]>([1]);
  const [activeNode, setActiveNode] = useState<number>(2);
  const [isJumping, setIsJumping] = useState(false);

  const nodes = [
    {
      id: 1,
      title: "Define Topic",
      status: "completed",
      targetTab: "topics",
      description: "Scope research topic and initial keywords.",
    },
    {
      id: 2,
      title: "Lit Review",
      status: "active",
      targetTab: "library",
      description: "Gather, annotate, and synthesize 10 core papers.",
    },
    {
      id: 3,
      title: "Methodology",
      status: "locked",
      targetTab: "engines",
      description: "Design empirical study framework and data hub.",
    },
    {
      id: 4,
      title: "Analysis",
      status: "locked",
      targetTab: "cite",
      description: "Run statistical modeling and generate citations.",
    },
  ];

  const handleOllieClick = () => {
    setIsJumping(true);
    setTimeout(() => setIsJumping(false), 800);
  };

  const handleAdvanceNode = (nodeId: number) => {
    if (!completedNodes.includes(nodeId)) {
      setCompletedNodes((prev) => [...prev, nodeId]);
      if (nodeId + 1 <= 4) {
        setActiveNode(nodeId + 1);
      }
      if (onAddXp) onAddXp(250);
    }
  };

  const currentProgressPercent = Math.round((completedNodes.length / 4) * 100);

  return (
    <div className="space-y-8 font-sans text-charcoal pb-12">
      {/* Header Bar */}
      <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-yellow-100 border-2 border-charcoal px-3 py-1 rounded-full font-mono text-xs font-black uppercase mb-1">
            <span className="material-symbols-outlined text-sm font-bold">map</span>
            Scholar Path Engine
          </div>
          <h2 className="font-display font-black text-2xl md:text-3xl text-charcoal uppercase">
            Research Roadmap
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-secondary-yellow border-3 border-charcoal font-display font-black text-xs uppercase rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            ⭐ {xp} XP
          </div>
          <button
            type="button"
            onClick={() => onNavigate("topic-analysis")}
            className="px-4 py-2 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal font-display text-xs font-black uppercase tracking-wider rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] cursor-pointer active:translate-y-0.5"
          >
            Deploy Analysis →
          </button>
        </div>
      </div>

      {/* Ollie Speech Bubble Header Section */}
      <div className="flex items-end gap-6 bg-yellow-100 border-4 border-charcoal p-6 rounded-3xl shadow-[8px_8px_0px_0px_var(--charcoal)]">
        <div
          onClick={handleOllieClick}
          className={`w-24 h-24 md:w-32 md:h-32 shrink-0 cursor-pointer transition-transform ${
            isJumping ? "-translate-y-6 scale-110" : ""
          }`}
        >
          <OllieLogo size={110} className="filter drop-shadow-[4px_4px_0px_rgba(0,0,0,1)]" />
        </div>

        <div className="flex-1 bg-white border-4 border-charcoal p-5 rounded-2xl relative shadow-[4px_4px_0px_0px_var(--charcoal)]">
          <span className="bg-secondary-yellow text-charcoal font-mono text-[10px] font-black uppercase px-2.5 py-0.5 rounded border border-charcoal mb-1 inline-block">
            Mascot Encouragement
          </span>
          <h3 className="font-display font-black text-xl md:text-2xl text-charcoal uppercase leading-tight">
            You're crushing it!
          </h3>
          <p className="font-sans text-xs md:text-sm font-bold text-gray-700 mt-1">
            Next stop: <span className="text-primary-blue underline">Literature Review!</span> Complete annotations to level up your scholar rank.
          </p>
        </div>
      </div>

      {/* Sync Status Cards (Bento Style) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border-4 border-charcoal p-5 rounded-2xl flex items-center justify-between shadow-[4px_4px_0px_0px_var(--charcoal)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 border-2 border-charcoal rounded-full flex items-center justify-center text-primary-blue">
              <span className="material-symbols-outlined font-bold">school</span>
            </div>
            <div>
              <h4 className="font-display font-black text-base text-charcoal">Google Scholar</h4>
              <p className="font-mono text-xs text-gray-500 font-bold">Last synced 2m ago</p>
            </div>
          </div>
          <span className="bg-green-100 text-green-900 border-2 border-charcoal px-3 py-1 rounded-full font-mono text-[10px] font-black uppercase flex items-center gap-1.5 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Synced
          </span>
        </div>

        <div className="bg-white border-4 border-charcoal p-5 rounded-2xl flex items-center justify-between shadow-[4px_4px_0px_0px_var(--charcoal)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 border-2 border-charcoal rounded-full flex items-center justify-center text-amber-900">
              <span className="material-symbols-outlined font-bold">menu_book</span>
            </div>
            <div>
              <h4 className="font-display font-black text-base text-charcoal">Springer Link</h4>
              <p className="font-mono text-xs text-gray-500 font-bold">Syncing database...</p>
            </div>
          </div>
          <span className="bg-amber-100 text-amber-950 border-2 border-charcoal px-3 py-1 rounded-full font-mono text-[10px] font-black uppercase flex items-center gap-1.5 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
            <span className="material-symbols-outlined text-xs font-bold animate-spin">sync</span>
            Active
          </span>
        </div>
      </div>

      {/* Game Map Canvas */}
      <div className="bg-slate-50 border-4 border-charcoal rounded-3xl p-8 md:p-12 relative overflow-hidden shadow-[10px_10px_0px_0px_var(--charcoal)] space-y-8">
        <div className="flex justify-between items-center border-b-2 border-charcoal/20 pb-4">
          <h3 className="font-display font-black text-xl uppercase text-charcoal">
            Research Quest Map
          </h3>
          <span className="font-mono text-xs font-black uppercase bg-white border-2 border-charcoal px-3 py-1 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            Phase {activeNode} / 4 Active
          </span>
        </div>

        {/* Game Map Path Nodes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
          {nodes.map((node) => {
            const isDone = completedNodes.includes(node.id);
            const isActive = activeNode === node.id && !isDone;

            return (
              <div
                key={node.id}
                className={`bg-white border-4 border-charcoal rounded-2xl p-5 flex flex-col justify-between space-y-4 transition-all shadow-[6px_6px_0px_0px_var(--charcoal)] ${
                  isDone
                    ? "bg-green-50 ring-2 ring-green-500"
                    : isActive
                    ? "bg-yellow-50 ring-4 ring-primary-blue/40"
                    : "opacity-75 bg-gray-50"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span
                      className={`w-9 h-9 rounded-full border-2 border-charcoal flex items-center justify-center font-display font-black text-sm shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] ${
                        isDone
                          ? "bg-green-400 text-charcoal"
                          : isActive
                          ? "bg-secondary-yellow text-charcoal"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {node.id}
                    </span>

                    <span className="material-symbols-outlined text-2xl font-bold">
                      {isDone ? "check_circle" : isActive ? "flag" : "lock"}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-display font-black text-lg uppercase text-charcoal">
                      {node.title}
                    </h4>
                    <p className="font-sans text-xs text-gray-600 font-semibold mt-1">
                      {node.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  {isDone ? (
                    <button
                      type="button"
                      onClick={() => onNavigate(node.targetTab)}
                      className="w-full py-2 bg-green-200 hover:bg-green-300 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                    >
                      Review Stage ✓
                    </button>
                  ) : isActive ? (
                    <button
                      type="button"
                      onClick={() => {
                        handleAdvanceNode(node.id);
                        onNavigate(node.targetTab);
                      }}
                      className="w-full py-2 bg-primary-blue hover:bg-blue-600 text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer active:translate-y-0.5"
                    >
                      Complete Quest Stage
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="w-full py-2 bg-gray-200 text-gray-500 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider opacity-60 cursor-not-allowed"
                    >
                      Stage Locked
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress Bar At Bottom of Map */}
        <div className="pt-4 border-t-2 border-charcoal/20 space-y-2">
          <div className="flex justify-between items-center font-display font-black text-sm uppercase text-charcoal">
            <span>Overall Roadmap Progress</span>
            <span className="text-primary-blue text-base">{currentProgressPercent}% Complete</span>
          </div>
          <div className="w-full bg-white border-3 border-charcoal rounded-full h-6 overflow-hidden p-0.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]">
            <div
              className="bg-green-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${currentProgressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
