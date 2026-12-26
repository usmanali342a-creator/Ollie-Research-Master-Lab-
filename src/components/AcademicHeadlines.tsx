import React, { useState, useEffect } from "react";
import { Article } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Newspaper, 
  Search, 
  ExternalLink, 
  RefreshCw, 
  Sparkles, 
  Tag, 
  BookOpenCheck, 
  Globe2, 
  Copy, 
  Check, 
  MessageSquarePlus,
  Plus
} from "lucide-react";

interface AcademicHeadlinesProps {
  articles: Article[];
  recentSearches?: string[];
  onAskOllie?: (query: string) => void;
  setActiveTab?: (tab: string) => void;
}

interface HeadlineItem {
  title: string;
  journal: string;
  snippet: string;
  date: string;
  url: string;
  tag: string;
  authors?: string;
}

interface GroundingSource {
  title: string;
  uri: string;
}

export default function AcademicHeadlines({
  articles,
  recentSearches = [],
  onAskOllie,
  setActiveTab
}: AcademicHeadlinesProps) {
  // Extract unique saved tags from library articles and recent searches
  const savedTags = Array.from(
    new Set([
      ...articles.flatMap((a) => a.tags || []),
      ...recentSearches.filter((s) => s.trim().length > 0 && s.length < 25),
      "Quantum",
      "Neuroscience",
      "AI & LLMs",
      "Biology"
    ])
  ).filter(Boolean);

  const [activeTag, setActiveTag] = useState<string>("All Saved Tags");
  const [customTagInput, setCustomTagInput] = useState<string>("");
  const [showCustomInput, setShowCustomInput] = useState<boolean>(false);
  const [headlines, setHeadlines] = useState<HeadlineItem[]>([]);
  const [groundingSources, setGroundingSources] = useState<GroundingSource[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isGroundingActive, setIsGroundingActive] = useState<boolean>(true);

  const fetchHeadlines = async (tagToUse: string) => {
    setIsLoading(true);
    try {
      const selectedTagParam = tagToUse === "All Saved Tags" ? savedTags[0] : tagToUse;
      const res = await fetch("/api/academic-headlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tags: savedTags,
          activeTag: selectedTagParam,
        }),
      });

      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();

      if (data.headlines && Array.isArray(data.headlines)) {
        setHeadlines(data.headlines);
      }
      if (data.groundingSources && Array.isArray(data.groundingSources)) {
        setGroundingSources(data.groundingSources);
      }
    } catch (err) {
      console.error("Error fetching journal headlines:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHeadlines(activeTag);
  }, [activeTag]);

  const handleAddCustomTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTagInput.trim()) return;
    const cleanTag = customTagInput.trim();
    setActiveTag(cleanTag);
    setCustomTagInput("");
    setShowCustomInput(false);
  };

  const handleCopyCitation = (item: HeadlineItem, index: number) => {
    const citation = `${item.authors || "Researchers"}. "${item.title}." ${item.journal} (${item.date}). ${item.url}`;
    navigator.clipboard.writeText(citation);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getJournalBadgeColor = (journal: string) => {
    const j = journal.toLowerCase();
    if (j.includes("nature")) return "bg-blue-600 text-white border-blue-800";
    if (j.includes("science")) return "bg-red-600 text-white border-red-800";
    if (j.includes("ieee")) return "bg-amber-400 text-charcoal border-charcoal";
    if (j.includes("cell")) return "bg-emerald-600 text-white border-emerald-800";
    if (j.includes("arxiv")) return "bg-purple-600 text-white border-purple-800";
    return "bg-charcoal text-white border-charcoal";
  };

  return (
    <div className="bg-white border-4 border-charcoal rounded-3xl neo-shadow-lg overflow-hidden my-8 transition-all">
      {/* Header Bar */}
      <div className="bg-emerald-300 border-b-4 border-charcoal p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-white border-3 border-charcoal rounded-2xl shadow-[3px_3px_0px_0px_var(--charcoal)] text-charcoal">
            <Newspaper className="w-7 h-7 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-black text-2xl text-charcoal tracking-tight">
                Academic Journal Live Headlines
              </h3>
              <span className="inline-flex items-center gap-1.5 bg-primary-blue text-white text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full border-2 border-charcoal shadow-[1.5px_1.5px_0px_0px_var(--charcoal)]">
                <Globe2 className="w-3.5 h-3.5 animate-spin-slow" />
                Google Search Grounding
              </span>
            </div>
            <p className="font-sans text-xs text-charcoal/80 font-bold mt-0.5">
              Live 3-5 publication headlines aggregated directly from peer-reviewed research databases based on your saved tags.
            </p>
          </div>
        </div>

        {/* Refresh Button */}
        <button
          onClick={() => fetchHeadlines(activeTag)}
          disabled={isLoading}
          className="self-start sm:self-auto px-4 py-2 bg-white hover:bg-slate-50 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase transition-all shadow-[2.5px_2.5px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer flex items-center gap-2 shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Saved Research Tags Toolbar */}
      <div className="p-5 border-b-2 border-charcoal bg-slate-50/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-primary-blue stroke-[2.5]" />
            <span className="font-display text-xs font-black uppercase tracking-wider text-charcoal">
              Filter by Saved Research Tags
            </span>
          </div>
          
          <span className="font-mono text-[11px] font-bold text-gray-500">
            Active Tag: <strong className="text-charcoal bg-yellow-200 px-2 py-0.5 rounded border border-charcoal">{activeTag}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTag("All Saved Tags")}
            className={`px-3 py-1.5 border-2 border-charcoal rounded-xl font-display text-xs font-extrabold uppercase transition-all cursor-pointer ${
              activeTag === "All Saved Tags"
                ? "bg-secondary-yellow text-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)]"
                : "bg-white text-gray-600 hover:bg-slate-100"
            }`}
          >
            All Saved Tags
          </button>

          {savedTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={`px-3 py-1.5 border-2 border-charcoal rounded-xl font-display text-xs font-extrabold transition-all cursor-pointer ${
                activeTag === tag
                  ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_var(--charcoal)]"
                  : "bg-white text-charcoal hover:bg-yellow-50"
              }`}
            >
              #{tag}
            </button>
          ))}

          {/* Add custom tag button */}
          {!showCustomInput ? (
            <button
              onClick={() => setShowCustomInput(true)}
              className="px-3 py-1.5 border-2 border-dashed border-charcoal rounded-xl font-display text-xs font-black uppercase text-gray-600 hover:bg-emerald-50 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Custom Tag
            </button>
          ) : (
            <form onSubmit={handleAddCustomTag} className="flex items-center gap-1.5">
              <input
                type="text"
                placeholder="e.g. Robotics..."
                value={customTagInput}
                onChange={(e) => setCustomTagInput(e.target.value)}
                autoFocus
                className="px-3 py-1 border-2 border-charcoal rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary-blue bg-white"
              />
              <button
                type="submit"
                className="px-2.5 py-1 bg-emerald-400 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase text-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)] cursor-pointer"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowCustomInput(false)}
                className="px-2 py-1 text-xs font-bold text-gray-500 hover:text-charcoal cursor-pointer"
              >
                ✕
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Headlines List Container */}
      <div className="p-6">
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-secondary-yellow border-3 border-charcoal flex items-center justify-center shadow-[4px_4px_0px_0px_var(--charcoal)] animate-bounce">
                <Search className="w-8 h-8 text-charcoal" />
              </div>
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-tertiary-red rounded-full border-2 border-charcoal animate-ping" />
            </div>
            <div>
              <h4 className="font-display font-black text-lg text-charcoal uppercase">
                Fetching Latest Academic Headlines...
              </h4>
              <p className="font-mono text-xs text-gray-500 mt-1 max-w-md">
                Searching Google Search Grounding for live peer-reviewed publications matching <span className="font-bold text-primary-blue">"{activeTag}"</span>...
              </p>
            </div>
          </div>
        ) : headlines.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 border-2 border-dashed border-gray-300 rounded-2xl">
            <p className="font-display font-bold text-gray-500 uppercase">
              No recent headlines found for tag "{activeTag}".
            </p>
            <button
              onClick={() => setActiveTag("All Saved Tags")}
              className="mt-3 px-4 py-2 bg-primary-blue text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_var(--charcoal)] cursor-pointer"
            >
              Reset to All Tags
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {headlines.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.08 }}
                className="bg-white border-3 border-charcoal rounded-2xl p-5 shadow-[4px_4px_0px_0px_var(--charcoal)] hover:shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 transition-all flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Top Badge & Date */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`px-2.5 py-0.5 rounded-lg font-mono text-[10px] font-black uppercase border-2 shadow-[1px_1px_0px_0px_var(--charcoal)] ${getJournalBadgeColor(item.journal)}`}>
                      {item.journal}
                    </span>
                    
                    <span className="font-mono text-[10px] font-bold text-gray-400 bg-slate-100 px-2 py-0.5 rounded border border-gray-200">
                      {item.date}
                    </span>
                  </div>

                  {/* Title */}
                  <h4 className="font-display font-extrabold text-base md:text-lg text-charcoal group-hover:text-primary-blue transition-colors leading-snug mb-2">
                    {item.title}
                  </h4>

                  {/* Authors if present */}
                  {item.authors && (
                    <p className="font-sans text-[11px] font-bold text-gray-500 mb-2 italic">
                      By {item.authors}
                    </p>
                  )}

                  {/* Snippet */}
                  <p className="font-sans text-xs text-gray-600 font-medium leading-relaxed mb-4 line-clamp-3">
                    {item.snippet}
                  </p>
                </div>

                {/* Bottom Action Footer */}
                <div className="pt-3 border-t-2 border-dashed border-gray-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-black text-gray-400 uppercase">
                      Tag:
                    </span>
                    <span className="bg-yellow-100 text-charcoal border border-charcoal font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                      #{item.tag}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Copy Citation */}
                    <button
                      onClick={() => handleCopyCitation(item, idx)}
                      title="Copy APA style citation"
                      className="p-1.5 bg-slate-100 hover:bg-slate-200 border-2 border-charcoal rounded-lg text-charcoal active:translate-y-0.5 cursor-pointer transition-all"
                    >
                      {copiedIndex === idx ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 stroke-[2.5]" />
                      )}
                    </button>

                    {/* Ask Ollie */}
                    {onAskOllie && (
                      <button
                        onClick={() => onAskOllie(`Tell me more about the breakthrough paper: "${item.title}" published in ${item.journal}.`)}
                        title="Discuss this paper with Ollie"
                        className="px-2.5 py-1 bg-secondary-yellow hover:bg-yellow-300 text-charcoal border-2 border-charcoal rounded-lg font-display text-[10px] font-black uppercase flex items-center gap-1 active:translate-y-0.5 shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] cursor-pointer"
                      >
                        <MessageSquarePlus className="w-3 h-3" /> Ask Ollie
                      </button>
                    )}

                    {/* Source Link */}
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        referrerPolicy="no-referrer"
                        className="px-2.5 py-1 bg-primary-blue hover:bg-blue-600 text-white border-2 border-charcoal rounded-lg font-display text-[10px] font-black uppercase flex items-center gap-1 active:translate-y-0.5 shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] cursor-pointer"
                      >
                        <span>Source</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Grounding Sources Disclaimer & Verified Web Links */}
        {!isLoading && groundingSources.length > 0 && (
          <div className="mt-8 p-4 bg-slate-50 border-2 border-charcoal rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <BookOpenCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-display text-xs font-black uppercase text-charcoal">
                  Verified Grounding Citations
                </p>
                <p className="font-sans text-[11px] text-gray-500 font-medium">
                  Web sources validated during real-time Google Search retrieval.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {groundingSources.slice(0, 4).map((src, i) => (
                <a
                  key={i}
                  href={src.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  className="px-2.5 py-1 bg-white hover:bg-emerald-50 text-charcoal border border-charcoal rounded-lg font-mono text-[10px] font-bold flex items-center gap-1 shadow-[1px_1px_0px_0px_var(--charcoal)] transition-colors truncate max-w-[200px]"
                >
                  <Globe2 className="w-3 h-3 text-primary-blue shrink-0" />
                  <span className="truncate">{src.title}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
