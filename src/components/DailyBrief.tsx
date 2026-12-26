import React, { useState, useMemo } from "react";
import { Article } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  RotateCw, 
  BookOpen, 
  Tag, 
  ArrowRight, 
  MessageSquare, 
  Plus, 
  Check, 
  Search,
  Zap,
  Quote
} from "lucide-react";

interface DailyBriefProps {
  articles: Article[];
  recentSearches?: string[];
  setActiveTab: (tab: string) => void;
  onAskOllie?: (query: string) => void;
}

interface ScoredArticle {
  article: Article;
  score: number;
  matchPercent: number;
  matchedTerm: string;
  executiveSummary: string;
}

export default function DailyBrief({
  articles,
  recentSearches = [],
  setActiveTab,
  onAskOllie,
}: DailyBriefProps) {
  // Extract or default search terms
  const initialTerms = useMemo(() => {
    let terms: string[] = [];
    if (recentSearches && recentSearches.length > 0) {
      terms = [...recentSearches];
    } else {
      try {
        const saved = localStorage.getItem("ollie-recent-searches");
        if (saved) {
          terms = JSON.parse(saved);
        }
      } catch (e) {
        // ignore
      }
    }
    if (terms.length === 0) {
      terms = ["Neural Networks", "Quantum", "AI Ethics", "Cognitive Science", "Machine Learning"];
    }
    return Array.from(new Set(terms));
  }, [recentSearches]);

  const [activeTerms, setActiveTerms] = useState<string[]>(initialTerms);
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");
  const [newTermInput, setNewTermInput] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleAddTerm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTermInput.trim();
    if (!trimmed) return;
    if (!activeTerms.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setActiveTerms((prev) => [trimmed, ...prev]);
    }
    setSelectedFilter(trimmed);
    setNewTermInput("");
  };

  const handleRemoveTerm = (termToRemove: string) => {
    setActiveTerms((prev) => prev.filter((t) => t !== termToRemove));
    if (selectedFilter === termToRemove) {
      setSelectedFilter("ALL");
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setRefreshKey((prev) => prev + 1);
      setIsRefreshing(false);
    }, 450);
  };

  // Calculate top 3 scored articles
  const scoredArticles: ScoredArticle[] = useMemo(() => {
    if (!articles || articles.length === 0) return [];

    const effectiveTerms =
      selectedFilter !== "ALL"
        ? [selectedFilter]
        : activeTerms.length > 0
        ? activeTerms
        : ["Research", "Paper", "Analysis"];

    const results: ScoredArticle[] = articles.map((article) => {
      let score = 0;
      let primaryMatch = effectiveTerms[0] || "Research Focus";

      const titleLower = article.title.toLowerCase();
      const tagsLower = article.tags.map((t) => t.toLowerCase());
      const sourceLower = (article.source || "").toLowerCase();

      effectiveTerms.forEach((term) => {
        const termLower = term.toLowerCase();
        let termScore = 0;
        if (titleLower.includes(termLower)) termScore += 5;
        if (tagsLower.some((t) => t.includes(termLower))) termScore += 4;
        if (sourceLower.includes(termLower)) termScore += 2;

        if (termScore > 0 && termScore > score) {
          primaryMatch = term;
        }
        score += termScore;
      });

      // Normalize match percentage between 82% and 99%
      const basePercentage = 82;
      const bonus = Math.min(17, score * 3 + (article.starred ? 3 : 0));
      const matchPercent = Math.min(99, basePercentage + bonus);

      // Generate realistic executive summary highlight
      let summary = "";
      if (article.highlights && article.highlights.length > 0) {
        summary = article.highlights[0];
      } else if (article.annotations && article.annotations.length > 0) {
        summary = article.annotations[0];
      } else {
        summary = `Key findings explore ${article.tags.join(" & ") || "advanced paradigms"} with empirical performance metrics and systemic literature reviews.`;
      }

      return {
        article,
        score,
        matchPercent,
        matchedTerm: primaryMatch,
        executiveSummary: summary,
      };
    });

    // Sort by score desc, then by starred or title length
    results.sort((a, b) => b.score - a.score || b.matchPercent - a.matchPercent);

    return results.slice(0, 3);
  }, [articles, activeTerms, selectedFilter, refreshKey]);

  return (
    <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] relative overflow-hidden transition-all duration-300">
      {/* Decorative background accent */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-yellow-100 rounded-full blur-2xl -z-10 opacity-60 pointer-events-none" />

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-4 border-charcoal pb-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-secondary-yellow border-3 border-charcoal rounded-2xl flex items-center justify-center text-charcoal shadow-[3px_3px_0px_0px_var(--charcoal)] shrink-0 -rotate-2">
            <Sparkles className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-2xl font-black uppercase text-charcoal tracking-tight">
                Daily Brief
              </h3>
              <span className="bg-primary-blue text-white font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded border border-charcoal tracking-widest shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                AI Curated
              </span>
            </div>
            <p className="font-sans text-xs text-gray-600 font-bold mt-0.5">
              Top 3 essential reads customized from your frequent search topics
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh Brief
          </button>
        </div>
      </div>

      {/* Search Interest Tags Bar */}
      <div className="mb-6 bg-slate-50 border-2 border-charcoal rounded-2xl p-3.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-primary-blue" />
            <span className="font-mono text-[10px] font-black uppercase tracking-wider text-charcoal">
              Active Search Topics ({activeTerms.length}):
            </span>
          </div>
          <span className="font-mono text-[10px] text-gray-500 font-semibold">
            Click topic to prioritize
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* ALL Filter pill */}
          <button
            type="button"
            onClick={() => setSelectedFilter("ALL")}
            className={`px-3 py-1 rounded-xl border-2 border-charcoal font-display text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
              selectedFilter === "ALL"
                ? "bg-primary-blue text-white"
                : "bg-white text-charcoal hover:bg-slate-100"
            }`}
          >
            ✨ All Topics
          </button>

          {/* Individual Search Term Pills */}
          {activeTerms.map((term) => {
            const isSelected = selectedFilter === term;
            return (
              <div
                key={term}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-xl border-2 border-charcoal font-display text-xs font-black uppercase transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                  isSelected
                    ? "bg-secondary-yellow text-charcoal"
                    : "bg-white text-charcoal hover:bg-slate-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedFilter(term)}
                  className="cursor-pointer"
                >
                  #{term}
                </button>
                {activeTerms.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveTerm(term);
                    }}
                    className="ml-1 text-gray-400 hover:text-tertiary-red text-xs font-bold"
                    title="Remove topic"
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}

          {/* Add Custom Search Term Input Form */}
          <form onSubmit={handleAddTerm} className="flex items-center gap-1 ml-auto">
            <input
              type="text"
              value={newTermInput}
              onChange={(e) => setNewTermInput(e.target.value)}
              placeholder="Add topic..."
              className="px-2.5 py-1 text-xs border-2 border-charcoal rounded-xl bg-white font-sans text-charcoal focus:outline-none focus:ring-2 focus:ring-primary-blue w-28"
            />
            <button
              type="submit"
              className="p-1 bg-secondary-yellow hover:bg-yellow-400 text-charcoal border-2 border-charcoal rounded-xl font-bold cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
              title="Add Search Focus"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          </form>
        </div>
      </div>

      {/* 3 Highlighted Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {scoredArticles.map(({ article, matchPercent, matchedTerm, executiveSummary }, index) => {
          const isTopPick = index === 0;

          return (
            <div
              key={article.id}
              className={`rounded-2xl border-4 border-charcoal p-5 flex flex-col justify-between transition-all duration-200 relative overflow-hidden ${
                isTopPick
                  ? "bg-gradient-to-b from-amber-50 to-white shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1"
                  : "bg-white shadow-[4px_4px_0px_0px_var(--charcoal)] hover:-translate-y-1"
              }`}
            >
              {/* Top Card Badge Header */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  {isTopPick ? (
                    <span className="bg-secondary-yellow text-charcoal font-display text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-950 fill-amber-950" /> #1 Top Pick
                    </span>
                  ) : (
                    <span className="bg-slate-100 text-charcoal font-mono text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border-2 border-charcoal">
                      Pick #{index + 1}
                    </span>
                  )}

                  <span className="bg-blue-50 text-primary-blue font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded-lg border border-blue-300">
                    {matchPercent}% Match
                  </span>
                </div>

                {/* Article Image & Title */}
                <div className="flex gap-3 items-start">
                  {article.imageUrl && (
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-14 h-16 object-cover rounded-xl border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] shrink-0"
                    />
                  )}
                  <div>
                    <h4 className="font-display text-base font-extrabold text-charcoal leading-snug line-clamp-2 hover:text-primary-blue cursor-pointer transition-colors"
                        onClick={() => setActiveTab("library")}>
                      {article.title}
                    </h4>
                    <p className="font-mono text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">
                      {article.source} • {article.pubDate || "2026"}
                    </p>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {article.tags.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded bg-slate-100 text-charcoal text-[9px] font-mono font-bold uppercase tracking-wider border border-gray-300"
                    >
                      #{t}
                    </span>
                  ))}
                </div>

                {/* Executive Highlight Snippet */}
                <div className="bg-amber-50/80 border-2 border-amber-300 rounded-xl p-3 text-xs text-amber-950 font-sans italic relative">
                  <Quote className="w-3.5 h-3.5 text-amber-500 absolute top-2 right-2 opacity-40" />
                  <p className="pr-4 line-clamp-3 font-medium">"{executiveSummary}"</p>
                </div>
              </div>

              {/* Bottom Card Actions */}
              <div className="pt-4 mt-4 border-t-2 border-dashed border-gray-200 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("library")}
                  className="w-full py-2.5 bg-primary-blue hover:bg-blue-600 text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Read Full Paper
                </button>

                {onAskOllie && (
                  <button
                    type="button"
                    onClick={() => onAskOllie(`Explain the key concepts of "${article.title}"`)}
                    className="w-full py-2 bg-white hover:bg-slate-50 text-charcoal border-2 border-charcoal rounded-xl font-display text-[11px] font-black uppercase tracking-wider shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-primary-blue" /> Ask Ollie Summary
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Synthesis Prompt Bar */}
      <div className="mt-6 bg-yellow-200 border-3 border-charcoal rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[4px_4px_0px_0px_var(--charcoal)]">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-charcoal text-2xl font-bold">
            psychology
          </span>
          <div>
            <h5 className="font-display font-black text-sm uppercase text-charcoal">
              Synthesize All 3 Papers
            </h5>
            <p className="font-sans text-xs text-amber-950 font-bold">
              Ask Ollie to cross-analyze these daily brief papers and identify research gaps!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (onAskOllie && scoredArticles.length >= 3) {
              const titles = scoredArticles.map((s) => `"${s.article.title}"`).join(", ");
              onAskOllie(`Can you synthesize and compare these 3 daily brief papers: ${titles}?`);
            } else {
              setActiveTab("chat");
            }
          }}
          className="px-5 py-2.5 bg-charcoal text-white hover:bg-slate-800 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer whitespace-nowrap flex items-center gap-2"
        >
          Synthesize in Chat <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
