import React, { useState } from "react";
import { Search, Loader2, Library, BookOpen, Bookmark, SlidersHorizontal } from "lucide-react";
import { Article } from "../types";

interface SearchTabProps {
  onAddArticle: (article: Omit<Article, "id" | "starred" | "lastRead">) => void;
}

interface SearchResult {
  id: string;
  title: string;
  source: string;
  type: "PDF" | "Thesis" | "Journal";
  year: number;
  tags: string[];
  summary: string;
  imageUrl?: string;
  impactScore: number;
}

const mockSearchResults: SearchResult[] = [
  {
    id: "res-1",
    title: "Advances in Large Language Models for Academic Retrieval",
    source: "Dr. Aris Thorne, et al. (2023)",
    type: "Journal",
    year: 2023,
    tags: ["AI", "Linguistics"],
    summary: "This paper explores the intersection of neural networks and classical information retrieval, focusing on the efficiency of Transformer-based architectures in research workflows.",
    imageUrl: "https://lh3.googleusercontent.com/aida-preview/AB6AXuAn_rbO7wE_nYpnTRHDuAvgFBhJXFJOPcX8juHrMS44F6iE4VdZO1qWgzxTQyQHEAFA0ZONowSmPMpFGwx6pGlL0BxHQrsQ4IPheIJBLgTSlbfPt1khCr4U2T1Cs3zCR5K82uU-g2EU8WMSuZ6WxFcJjdO8bRAD0DrezTTvb4mGXTzY3J68mMQBXvouVYCnl6qfFJzbcH46ZM77QjdAvS8bXcqMFy9UTYoNQUY_AT1x80Gmdd_NNDatrm1a3dRfHt1jcWXFeXDADv8",
    impactScore: 94,
  },
  {
    id: "res-2",
    title: "Quick Read: Ethics in AI and Federated Datasets",
    source: "Summer Ed. 2024",
    type: "PDF",
    year: 2024,
    tags: ["Ethics", "AI"],
    summary: "The moral imperative of data privacy in the 21st century cannot be overstated. A comprehensive look into federated learning and decentralized dataset anonymization.",
    imageUrl: "https://lh3.googleusercontent.com/aida-preview/AB6AXuC30DRDmwTNKAn9z8v46Fi3ACQR-wia2D4PDJYPwboosYwKaJG0BKowIRnceCr_KWb5TtP5gNCcUMDeEEOjlaNHqfzdXo9UGcG_-n8XcAacCnphstA_4HtBVrTwGFE9C7DsQ1mB_pb6v8MLCr8rss_BMUfHiIR7dGfX960unhtYl8oYNSoWfTNl11xznCAWxy1uY0vZmrF2BJrTT2MKieuaEJM9txGHi5SPHuOlKlvxJyy_9YsNxjtUqpb0HKPvWsD-WvEwAKGJjrw",
    impactScore: 88,
  },
  {
    id: "res-3",
    title: "The Future of Sustainable Urbanization and Vertical Farming",
    source: "Marcus V. & Chen L. (2021)",
    type: "Thesis",
    year: 2021,
    tags: ["Biology", "Ecology"],
    summary: "A comprehensive study on vertical farming integration and resource circularity within high-density metropolitan areas.",
    imageUrl: "https://lh3.googleusercontent.com/aida-preview/AB6AXuA5xQiUPpu4WIE9UhpavvNWkiu6vNIx_QXxESBYlQaJLt8nHaQGudSDVrrC_PXKLjqLlVHIri3-gRP1REC6GdRrfi4kcCkWTvk5KMRyQ_pRETNHtMXymeELXvZQLW5tWKlqNIdtg1U8SANGv-6z5496cVuPttM5KYU0MzY9wOQFamr2g69XiMcbkn98X5GZtETt8VB7U6z53oxcp0Uzh-q3qGvsXoRAkeZqd1O6Jkp57CZerpS_bRgkl5bl6vDrd-lL5UCBB2q34bc",
    impactScore: 75,
  },
  {
    id: "res-4",
    title: "Neuromorphic Hardware Efficiency: Silicon Brains",
    source: "MIT Technical Review (2022)",
    type: "PDF",
    year: 2022,
    tags: ["Hardware", "AI"],
    summary: "Comparing brain-inspired hardware to traditional von Neumann architectures for specialized edge computing and energy efficiency.",
    imageUrl: "https://lh3.googleusercontent.com/aida-preview/AB6AXuAEFvLJGoMOTbNag-4c4Iq2176i_M4l3L7cDBLgpicW1x74_ttDmsdWRMvnUplwhqUr4cpK34uJO_CgWL5nzpZjHccbRJED8CHHVLvY-_exubsUh43mvs2140sR3O5t4f5WKXfOEhtO_O1IRF-_WFnAG4zjvRtDGECqjem7WZWurzhZ3bLfInW6WPble-S0E0a0dXKZ-UH5Ukn_OdSqYGRUZpscINt_P9P0CcxAnLOyummpUHdeBIGdPbtpR1v9fsmQZvZOZURENmo",
    impactScore: 91,
  },
  {
    id: "res-5",
    title: "Deep Reinforcement Learning in Macro-Economics",
    source: "Stanford Research Press (2020)",
    type: "Thesis",
    year: 2020,
    tags: ["Economics", "AI"],
    summary: "Simulating agent-based economic models under severe macro-shocks using deep reinforcement learning policies.",
    impactScore: 82,
  },
  {
    id: "res-6",
    title: "Thermodynamics of Quantum Computation Devices",
    source: "Copenhagen Institute (2019)",
    type: "Journal",
    year: 2019,
    tags: ["Quantum", "Physics"],
    summary: "Quantifying thermal dissipation overheads in superconducting qubits during fault-tolerant state preparation cycles.",
    impactScore: 95,
  },
  {
    id: "res-7",
    title: "An Inquiry into Cognitive Load and Digital Workspaces",
    source: "Journal of Cognitive Science (2018)",
    type: "Journal",
    year: 2018,
    tags: ["Psychology", "Workplace"],
    summary: "A multi-cohort longitudinal study of knowledge worker fatigue, context switching, and attention restoration theories in unified digital workspace designs.",
    impactScore: 79,
  },
  {
    id: "res-8",
    title: "On the Dynamics of Solar Atmospheric Reconnection",
    source: "Dr. Elena Rostova (2025)",
    type: "PDF",
    year: 2025,
    tags: ["Physics", "Space"],
    summary: "High-resolution magnetogram analysis of solar flare eruption pathways, examining local current-sheet thinning and magnetic flux tube alignment.",
    impactScore: 89,
  },
];

export default function SearchTab({ onAddArticle }: SearchTabProps) {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  // Filter States
  const [selectedTypes, setSelectedTypes] = useState<("PDF" | "Thesis" | "Journal")[]>(["PDF", "Thesis", "Journal"]);
  const [minYear, setMinYear] = useState<number>(2018);
  const [maxYear, setMaxYear] = useState<number>(2026);

  const trendingTopics = ["Quantum Computing", "Bio-Ethics", "Micro-Economics", "Climate Policy"];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setTimeout(() => {
      setSearching(false);
    }, 600);
  };

  const handleTrendingClick = (topic: string) => {
    setQuery(topic);
    setSearching(true);
    setTimeout(() => {
      setSearching(false);
    }, 500);
  };

  const handleToggleType = (type: "PDF" | "Thesis" | "Journal") => {
    setSelectedTypes((prev) =>
      prev.includes(type)
        ? prev.filter((t) => t !== type)
        : [...prev, type]
    );
  };

  const handleResetFilters = () => {
    setSelectedTypes(["PDF", "Thesis", "Journal"]);
    setMinYear(2018);
    setMaxYear(2026);
  };

  const saveToLibrary = (res: SearchResult) => {
    if (savedIds.includes(res.id)) return;
    onAddArticle({
      title: res.title,
      source: res.source,
      type: res.type === "PDF" ? "PDF DOCUMENT" : res.type === "Thesis" ? "TEXT NOTE" : "WEB ARCHIVE",
      tags: res.tags,
      imageUrl: res.imageUrl,
    });
    setSavedIds((prev) => [...prev, res.id]);
  };

  const filteredResults = mockSearchResults.filter((res) => {
    const matchQuery =
      !query.trim() ||
      res.title.toLowerCase().includes(query.toLowerCase()) ||
      res.tags.some((t) => t.toLowerCase().includes(query.toLowerCase())) ||
      res.summary.toLowerCase().includes(query.toLowerCase());

    const matchType = selectedTypes.includes(res.type);
    const matchYear = res.year >= minYear && res.year <= maxYear;

    return matchQuery && matchType && matchYear;
  });

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div>
        <span className="inline-block bg-tertiary-red text-white px-3 py-1 border-2 border-charcoal font-display text-xs font-bold rotate-[-1deg] neo-shadow-sm mb-4">
          SUPERCHARGED SEARCH ENGINE
        </span>
        <h2 className="font-display text-4xl md:text-5xl font-black text-charcoal tracking-tight">
          Ollie Thinks <span className="text-primary-blue italic">Faster</span> Than You Blink.
        </h2>
        <p className="font-body text-md md:text-lg text-gray-600 max-w-xl mt-3">
          Our intelligent index scans academic journals, news feeds, and global libraries in under <span className="bg-secondary-yellow font-bold px-1 text-charcoal">2 seconds</span>. Get the truth, instantly.
        </p>
      </div>

      {/* Search Input Section */}
      <section className="bg-white chunky-stroke-4 rounded-2xl p-6 neo-shadow-lg relative overflow-hidden">
        <form onSubmit={handleSearch} className="relative group mb-6">
          <input
            className="w-full bg-slate-50 border-4 border-charcoal rounded-xl pl-12 pr-16 py-4 font-display font-bold text-lg md:text-xl placeholder:text-gray-400 focus:outline-none focus:ring-0 focus:border-primary-blue transition-all"
            placeholder="Search millions of research papers..."
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
            {searching ? (
              <Loader2 className="w-6 h-6 animate-spin text-primary-blue" />
            ) : (
              <Search className="w-6 h-6" />
            )}
          </div>
          <button
            type="submit"
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-primary-blue text-white p-2.5 rounded-lg border-2 border-charcoal cursor-pointer active:translate-y-1 active:shadow-none hover:bg-blue-600 transition-all"
          >
            <Search className="w-5 h-5 block" />
          </button>
        </form>

        {/* Trending Topics */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-display font-bold text-gray-500 text-xs uppercase tracking-wider">
            Trending:
          </span>
          {trendingTopics.map((topic) => (
            <button
              key={topic}
              onClick={() => handleTrendingClick(topic)}
              className="bg-secondary-container hover:bg-secondary-yellow border-2 border-charcoal rounded-xl px-4 py-1.5 text-xs font-bold text-charcoal transition-all active:scale-95"
            >
              {topic}
            </button>
          ))}
        </div>
      </section>

      {/* Filter Panel Section */}
      <section className="bg-white border-4 border-charcoal rounded-2xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-4 border-charcoal pb-3 gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-charcoal stroke-[3]" />
            <h3 id="filter-panel-title" className="font-display font-black text-sm uppercase tracking-widest text-charcoal">
              Refine Search Index
            </h3>
          </div>
          <button
            id="btn-reset-filters"
            onClick={handleResetFilters}
            className="font-mono text-[9px] font-black text-gray-400 hover:text-red-500 uppercase tracking-widest cursor-pointer transition-colors text-left"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Document Type Multi-Select */}
          <div>
            <span className="font-mono text-[9px] font-black uppercase text-gray-400 block mb-3 tracking-widest">
              Document Type (Select Multiple)
            </span>
            <div className="flex flex-wrap gap-2.5">
              {(["PDF", "Thesis", "Journal"] as const).map((type) => {
                const isSelected = selectedTypes.includes(type);
                return (
                  <button
                    key={type}
                    id={`filter-type-${type}`}
                    onClick={() => handleToggleType(type)}
                    className={`px-3.5 py-2 border-2 border-charcoal rounded-xl text-xs font-display font-black transition-all cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_var(--charcoal)] translate-y-[-1px]"
                        : "bg-slate-50 text-charcoal hover:bg-slate-100"
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full border-2 border-charcoal ${
                      isSelected ? "bg-white" : "bg-gray-300"
                    }`} />
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Publication Year Range */}
          <div>
            <span className="font-mono text-[9px] font-black uppercase text-gray-400 block mb-2 tracking-widest">
              Publication Year Range ({minYear} - {maxYear})
            </span>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Min Year: {minYear}</span>
                  <input
                    type="range"
                    min="2018"
                    max="2026"
                    value={minYear}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      if (val <= maxYear) setMinYear(val);
                    }}
                    className="w-full accent-charcoal cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Max Year: {maxYear}</span>
                  <input
                    type="range"
                    min="2018"
                    max="2026"
                    value={maxYear}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      if (val >= minYear) setMaxYear(val);
                    }}
                    className="w-full accent-charcoal cursor-pointer"
                  />
                </div>
              </div>
              <div className="flex justify-between font-mono text-[9px] text-gray-400 font-bold">
                <span>2018</span>
                <span>2022</span>
                <span>2026</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results Bento Grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-black text-charcoal">
            Results ({filteredResults.length})
          </h3>
          {(selectedTypes.length !== 3 || minYear !== 2018 || maxYear !== 2026) && (
            <span className="bg-emerald-50 text-emerald-700 border-2 border-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-xl">
              Filters Active
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {filteredResults.map((res, index) => {
            const isFeatured = index === 0 && filteredResults.length > 1;
            const isSaved = savedIds.includes(res.id);

            return (
              <div
                key={res.id}
                className={`bg-white border-4 border-charcoal rounded-2xl overflow-hidden neo-shadow-lg flex flex-col hover:-translate-y-1 transition-all ${
                  isFeatured ? "md:col-span-8" : "md:col-span-4"
                }`}
              >
                <div className={`px-6 py-4 border-b-4 border-charcoal flex items-center justify-between ${
                  index % 3 === 0 ? "bg-primary-blue text-white" : index % 3 === 1 ? "bg-tertiary-red text-white" : "bg-secondary-yellow text-charcoal"
                }`}>
                  <h4 className="font-display font-extrabold text-md md:text-lg leading-tight line-clamp-1">
                    {res.title}
                  </h4>
                  <div className="flex items-center gap-1 bg-white text-charcoal px-2.5 py-0.5 rounded-full border border-charcoal text-[10px] font-bold">
                    Score: {res.impactScore}%
                  </div>
                </div>

                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <p className="font-body text-sm md:text-md text-gray-700 mb-4 italic leading-relaxed line-clamp-3">
                      "{res.summary}"
                    </p>
                    <div className="flex items-center justify-between gap-2 mb-6">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-gray-400 text-lg">person</span>
                        <span className="text-xs font-display text-gray-500 font-bold uppercase tracking-wide">
                          {res.source}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-charcoal bg-slate-100 border border-charcoal px-2 py-0.5 rounded-lg">
                        <span>{res.type}</span>
                        <span>•</span>
                        <span>{res.year}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex gap-2">
                      {res.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-slate-50 border-2 border-charcoal px-3 py-0.5 rounded-lg font-display text-[10px] font-bold uppercase"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={() => saveToLibrary(res)}
                      disabled={isSaved}
                      className={`px-4 py-2 border-2 border-charcoal text-xs font-display font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                        isSaved
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-secondary-container hover:bg-secondary-yellow text-charcoal neo-shadow-sm active:translate-y-1 active:shadow-none"
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {isSaved ? "Saved" : "Save to Vault"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredResults.length === 0 && (
            <div className="col-span-12 text-center py-16 bg-slate-50 chunky-stroke-4 rounded-2xl border-dashed">
              <span className="material-symbols-outlined text-5xl text-gray-400 mb-2">find_in_page</span>
              <h4 className="font-display text-xl font-bold text-charcoal">No matches found</h4>
              <p className="font-body text-gray-500 text-sm mt-1">Try another search query or browse popular topics above.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
