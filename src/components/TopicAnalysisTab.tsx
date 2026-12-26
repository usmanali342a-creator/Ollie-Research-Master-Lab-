import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import OllieLogo from "./OllieLogo";

interface TopicAnalysisTabProps {
  onNavigate: (tabId: string) => void;
  onAddXp: (amount: number) => void;
  selectedTopicArea?: string;
  onTopicChange?: (topic: string) => void;
}

interface QuestTopic {
  id: string;
  questNumber: string;
  title: string;
  description: string;
  powerLevel: number;
  difficulty: "EPIC" | "RARE" | "LEGENDARY" | "NORMAL";
  stars: number;
  predictedXp: number;
}

export default function TopicAnalysisTab({
  onNavigate,
  onAddXp,
  selectedTopicArea = "Quantum-Neural Interface Ethics",
  onTopicChange,
}: TopicAnalysisTabProps) {
  const [currentTopic, setCurrentTopic] = useState(selectedTopicArea || "Quantum-Neural Interface Ethics");
  const [topicInput, setTopicInput] = useState(selectedTopicArea || "");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasDeployed, setHasDeployed] = useState(false);
  const [showDeployToast, setShowDeployToast] = useState(false);

  const [quests, setQuests] = useState<QuestTopic[]>([
    {
      id: "q1",
      questNumber: "01",
      title: "Quantum-Neural Interface Ethics",
      description: "Exploring the moral boundaries of direct machine-to-brain cognitive enhancement in the next decade.",
      powerLevel: 95,
      difficulty: "EPIC",
      stars: 3,
      predictedXp: 800,
    },
    {
      id: "q2",
      questNumber: "02",
      title: "Synthetic Bio-Architecture",
      description: "The integration of living organisms into urban structural design for carbon-negative cities.",
      powerLevel: 72,
      difficulty: "NORMAL",
      stars: 2,
      predictedXp: 325,
    },
  ]);

  const fetchTopicQuests = async (targetTopic: string) => {
    if (!targetTopic.trim()) return;
    setIsAnalyzing(true);
    setHasDeployed(false);
    if (onTopicChange) onTopicChange(targetTopic);

    try {
      const res = await fetch("/api/analyze-topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: targetTopic }),
      });

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.quests) && data.quests.length > 0) {
          const formattedQuests: QuestTopic[] = data.quests.map((q: any, idx: number) => ({
            id: q.id || `q-${idx}`,
            questNumber: q.questNumber || `0${idx + 1}`,
            title: q.title || `Research Target ${idx + 1}`,
            description: q.description || `Empirical evaluation and experimental framework for ${targetTopic}.`,
            powerLevel: q.powerLevel || (90 - idx * 12),
            difficulty: (q.difficulty as any) || (idx === 0 ? "EPIC" : "RARE"),
            stars: q.stars || (3 - idx),
            predictedXp: q.predictedXp || (800 - idx * 250),
          }));
          setQuests(formattedQuests);
        } else {
          // Dynamic fallback based on target topic
          setQuests([
            {
              id: "q1",
              questNumber: "01",
              title: `Empirical Horizons in ${targetTopic}`,
              description: `Investigating foundational principles and performance metrics for scalable ${targetTopic}.`,
              powerLevel: 94,
              difficulty: "EPIC",
              stars: 3,
              predictedXp: 750,
            },
            {
              id: "q2",
              questNumber: "02",
              title: `Regulatory & Policy Dynamics of ${targetTopic}`,
              description: `Addressing societal deployment risks and governance vacuums in ${targetTopic}.`,
              powerLevel: 78,
              difficulty: "RARE",
              stars: 2,
              predictedXp: 375,
            },
          ]);
        }
      }
    } catch (err) {
      console.error("Topic analysis fetch error:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (selectedTopicArea && selectedTopicArea.trim()) {
      setCurrentTopic(selectedTopicArea);
      setTopicInput(selectedTopicArea);
      fetchTopicQuests(selectedTopicArea);
    }
  }, [selectedTopicArea]);

  const handleRunAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    if (topicInput.trim()) {
      setCurrentTopic(topicInput.trim());
      fetchTopicQuests(topicInput.trim());
    }
  };

  const totalLootXp = quests.reduce((acc, q) => acc + q.predictedXp, 0);

  const handleDeploy = () => {
    if (hasDeployed) return;
    onAddXp(totalLootXp);
    setHasDeployed(true);
    setShowDeployToast(true);
    setTimeout(() => setShowDeployToast(false), 4000);
  };

  return (
    <div className="space-y-8 font-sans text-charcoal pb-12">
      {/* Search & Topic Analysis Switcher Bar */}
      <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col md:flex-row items-center gap-4">
        <div className="flex items-center gap-2 text-primary-blue font-display font-black text-sm uppercase shrink-0">
          <span className="material-symbols-outlined font-bold text-2xl">radar</span>
          <span>Target Topic:</span>
        </div>

        <form onSubmit={handleRunAnalysis} className="flex-1 w-full flex gap-2">
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="Type any research topic or title (e.g., Quantum Computing, AI Ethics...)"
            className="flex-1 px-4 py-3 bg-slate-50 border-3 border-charcoal rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-blue"
          />
          <button
            type="submit"
            disabled={isAnalyzing}
            className="px-5 py-3 bg-primary-blue hover:bg-blue-600 text-white font-display text-xs font-black uppercase border-3 border-charcoal rounded-2xl shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer shrink-0 flex items-center gap-1.5 disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <span className="material-symbols-outlined text-sm font-bold animate-spin">refresh</span>
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm font-bold">search</span>
                <span>Analyze Topic</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Hero Section with Ollie */}
      <div className="bg-primary-blue border-4 border-charcoal p-8 rounded-3xl shadow-[8px_8px_0px_0px_var(--charcoal)] text-white relative overflow-hidden flex flex-col md:flex-row items-center gap-6">
        <div className="w-28 h-28 shrink-0 bg-white border-4 border-charcoal rounded-full p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
          <OllieLogo size={90} className="rotate-[-2deg]" />
        </div>

        <div className="flex-1 space-y-2 z-10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-secondary-yellow text-charcoal font-mono text-xs font-black uppercase px-3 py-1 rounded-full border-2 border-charcoal inline-block shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              Impact Radar Active
            </span>
            <span className="bg-white text-charcoal font-mono text-xs font-black uppercase px-3 py-1 rounded-full border-2 border-charcoal inline-block shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] truncate max-w-md">
              🎯 {currentTopic}
            </span>
          </div>

          <h2 className="font-display font-black text-2xl md:text-3xl uppercase tracking-tight">
            High Impact detected! Ready for deployment?
          </h2>
          <p className="font-sans text-xs md:text-sm font-bold opacity-90 max-w-2xl leading-relaxed">
            I've scanned the landscape for <span className="underline decoration-secondary-yellow decoration-2">{currentTopic}</span>. These quest targets represent high-value research opportunities for your next publication.
          </p>
        </div>
      </div>

      {/* Bento Grid: Active Quest Topics & Loot Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Primary Quest Cards */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-black text-xl uppercase text-charcoal flex items-center gap-2">
              <span className="material-symbols-outlined text-tertiary-red font-bold">explore</span>
              Active Quest Topics ({quests.length})
            </h3>
            <span className="font-mono text-xs font-bold text-gray-500 uppercase">
              Topic: <span className="text-primary-blue font-black">{currentTopic}</span>
            </span>
          </div>

          {isAnalyzing ? (
            <div className="bg-white border-4 border-charcoal rounded-3xl p-12 text-center space-y-4 shadow-[6px_6px_0px_0px_var(--charcoal)]">
              <span className="material-symbols-outlined text-5xl font-black text-primary-blue animate-spin">
                auto_awesome
              </span>
              <h3 className="font-display font-black text-xl text-charcoal uppercase">
                Generating Neural Quests for "{currentTopic}"...
              </h3>
              <p className="font-mono text-xs font-bold text-gray-500">
                Evaluating power levels, difficulty tiers, and XP loot rewards...
              </p>
            </div>
          ) : (
            quests.map((quest, idx) => (
              <div
                key={quest.id}
                className="bg-white border-4 border-charcoal rounded-3xl overflow-hidden shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-0.5 transition-all"
              >
                <div className={`p-4 border-b-4 border-charcoal flex justify-between items-center ${idx === 0 ? "bg-blue-100" : "bg-yellow-100"}`}>
                  <span className="font-mono text-xs font-black bg-charcoal text-white px-3 py-1 rounded-full border border-charcoal">
                    QUEST #{quest.questNumber}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        if (onTopicChange) onTopicChange(quest.title);
                        onNavigate("title-analyzer");
                      }}
                      className="font-mono text-[10px] font-black uppercase text-primary-blue hover:underline bg-white px-2.5 py-1 rounded border border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                    >
                      Optimize Title →
                    </button>

                    <div className="flex gap-1 text-amber-500">
                      {Array.from({ length: quest.stars }).map((_, i) => (
                        <span key={i} className="material-symbols-outlined font-bold text-lg">star</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  <div>
                    <h4 className="font-display font-black text-xl text-primary-blue uppercase mb-2">
                      {quest.title}
                    </h4>
                    <p className="font-sans text-sm font-bold text-gray-700 leading-relaxed">
                      {quest.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3.5 border-2 border-charcoal rounded-2xl bg-slate-50 space-y-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      <div className="flex justify-between items-center font-mono text-xs font-black uppercase text-charcoal">
                        <span>Power Level</span>
                        <span className="text-primary-blue">LVL {quest.powerLevel}</span>
                      </div>
                      <div className="w-full bg-slate-200 border-2 border-charcoal rounded-full h-4 overflow-hidden p-0.5">
                        <div
                          className="bg-primary-blue h-full rounded-full transition-all duration-500"
                          style={{ width: `${quest.powerLevel}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-3.5 border-2 border-charcoal rounded-2xl bg-slate-50 space-y-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      <div className="flex justify-between items-center font-mono text-xs font-black uppercase text-charcoal">
                        <span>Quest Difficulty</span>
                        <span className={quest.difficulty === "EPIC" ? "text-tertiary-red" : "text-amber-800"}>
                          {quest.difficulty}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 border-2 border-charcoal rounded-full h-4 overflow-hidden p-0.5">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            quest.difficulty === "EPIC" ? "bg-tertiary-red" : "bg-amber-500"
                          }`}
                          style={{ width: quest.difficulty === "EPIC" ? "90%" : "60%" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Column: Loot & Rewards */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[8px_8px_0px_0px_var(--charcoal)] space-y-6">
            <div className="flex items-center gap-3 border-b-2 border-slate-100 pb-4">
              <span className="material-symbols-outlined text-secondary-yellow text-4xl font-bold">
                inventory_2
              </span>
              <div>
                <h3 className="font-display font-black text-xl uppercase text-charcoal">
                  Loot Box Summary
                </h3>
                <p className="font-mono text-[10px] text-gray-500 font-bold uppercase truncate max-w-[200px]">
                  Target: {currentTopic}
                </p>
              </div>
            </div>

            <div className="space-y-3 font-mono text-xs font-bold text-charcoal">
              <div className="p-3.5 bg-slate-50 border-2 border-charcoal rounded-2xl flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary-blue text-sm font-bold">
                    military_tech
                  </span>
                  Base XP Reward
                </span>
                <span className="font-display font-black text-sm text-primary-blue">+500</span>
              </div>

              <div className="p-3.5 bg-slate-50 border-2 border-charcoal rounded-2xl flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-amber-600 text-sm font-bold">
                    bolt
                  </span>
                  Impact Multiplier
                </span>
                <span className="font-display font-black text-sm text-amber-700">+{totalLootXp - 500}</span>
              </div>

              <div className="p-3.5 bg-slate-50 border-2 border-charcoal rounded-2xl flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary-red text-sm font-bold">
                    auto_awesome
                  </span>
                  Rarity Multiplier
                </span>
                <span className="font-display font-black text-sm text-tertiary-red">x1.5</span>
              </div>

              <div className="p-5 bg-secondary-yellow border-4 border-charcoal rounded-2xl text-center space-y-1 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <span className="font-mono text-[10px] font-black uppercase text-charcoal">
                  Total Predicted Loot
                </span>
                <p className="font-display font-black text-3xl text-charcoal">{totalLootXp.toLocaleString()} XP</p>
              </div>

              <button
                type="button"
                onClick={handleDeploy}
                disabled={hasDeployed || isAnalyzing}
                className={`w-full py-4 border-4 border-charcoal rounded-2xl font-display text-base font-black uppercase tracking-wider transition-all cursor-pointer shadow-[4px_4px_0px_0px_var(--charcoal)] active:translate-y-1 flex items-center justify-center gap-2 ${
                  hasDeployed
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed shadow-none"
                    : "bg-primary-blue hover:bg-blue-600 text-white"
                }`}
              >
                {hasDeployed ? "Quest Deployed ✓" : "Deploy Quest"}
                <span className="material-symbols-outlined font-bold text-lg">rocket_launch</span>
              </button>
            </div>
          </div>

          {/* Decorative Burst Banner */}
          <div className="bg-tertiary-red border-4 border-charcoal rounded-3xl p-6 text-white text-center shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-2">
            <span className="material-symbols-outlined text-4xl font-bold">grade</span>
            <h4 className="font-display font-black text-xl uppercase tracking-wider">
              CHALLENGE AWAITS!
            </h4>
            <p className="font-sans text-xs font-semibold opacity-90">
              Complete these quest targets in "{currentTopic}" to earn high-tier badges and exclusive Ollie skins.
            </p>
          </div>
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      <AnimatePresence>
        {showDeployToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 bg-secondary-yellow text-charcoal border-4 border-charcoal p-4 rounded-2xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex items-center gap-3 max-w-sm"
          >
            <span className="material-symbols-outlined text-3xl font-black text-amber-900">
              rocket_launch
            </span>
            <div>
              <h4 className="font-display font-black text-sm uppercase">Quest Deployed!</h4>
              <p className="font-sans text-xs font-bold text-amber-950">
                +{totalLootXp.toLocaleString()} XP added to your Research Quest rank for "{currentTopic}"!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
