import React, { useState } from "react";
import { Search, Filter, Download, BookOpen, CheckCircle, ExternalLink, Bookmark, Plus, Award, Eye, FileText } from "lucide-react";

interface ArticleItem {
  id: string;
  title: string;
  authors: string;
  year: number;
  doi: string;
  journal?: string;
  verified?: boolean;
  highlyCited?: boolean;
  abstract?: string;
  saved?: boolean;
}

interface MasterBibliographyTabProps {
  onNavigate?: (tab: string) => void;
  onAddXp?: (amount: number) => void;
}

export default function MasterBibliographyTab({ onNavigate, onAddXp }: MasterBibliographyTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [quickViewArticle, setQuickViewArticle] = useState<ArticleItem | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  // New paper form state
  const [newTitle, setNewTitle] = useState("");
  const [newAuthors, setNewAuthors] = useState("");
  const [newDoi, setNewDoi] = useState("");

  const [articles, setArticles] = useState<ArticleItem[]>([
    {
      id: "a1",
      title: "The Impact of Neural Networks on Avian Behavioral Patterns: A Multi-Year Longitudinal Study",
      authors: "Dr. Aris Thorne et al.",
      year: 2024,
      doi: "10.1038/s41586-024",
      journal: "Oxford Bio-Robotics Institute",
      verified: true,
      highlyCited: true,
      abstract: "This groundbreaking research explores the intersection of artificial intelligence and natural ecosystems, detailing how synthetic cognitive models can predict migration shifts in migratory songbirds with 98% accuracy.",
      saved: true,
    },
    {
      id: "a2",
      title: "Quantum Entanglement in Biological Photosynthesis: A Review",
      authors: "L. Vance, M. Sterling",
      year: 2023,
      doi: "10.1103/QEB.23",
      saved: false,
    },
    {
      id: "a3",
      title: "Ethical Implications of AI-Generated Medical Diagnosis in Rural Areas",
      authors: "Dr. Sofia Chen",
      year: 2022,
      doi: "10.1016/j.ethics.2022",
      saved: true,
    },
    {
      id: "a4",
      title: "The Gut-Brain Axis: New Insights into Neurodegenerative Resistance",
      authors: "Prof. Harold Fincher",
      year: 2024,
      doi: "10.1002/glia.2024",
      saved: false,
    },
  ]);

  const filteredArticles = articles.filter(
    (a) =>
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.authors.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.doi.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleSave = (id: string) => {
    setArticles(articles.map((a) => (a.id === id ? { ...a, saved: !a.saved } : a)));
  };

  const handleExportRis = () => {
    setExportMessage("Generating .RIS Citation File...");
    setTimeout(() => {
      const risContent = articles
        .map(
          (a) =>
            `TY  - JOUR\nTI  - ${a.title}\nAU  - ${a.authors}\nPY  - ${a.year}\nDO  - ${a.doi}\nER  -`
        )
        .join("\n\n");

      const blob = new Blob([risContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Ollie_Master_Bibliography_${new Date().toISOString().slice(0, 10)}.ris`;
      link.click();

      setExportMessage("Exported .RIS file! +40 XP awarded.");
      if (onAddXp) onAddXp(40);
      setTimeout(() => setExportMessage(null), 3000);
    }, 1000);
  };

  const handleSubmitScroll = () => {
    if (!newTitle || !newAuthors) return;
    const newArt: ArticleItem = {
      id: `a_${Date.now()}`,
      title: newTitle,
      authors: newAuthors,
      year: new Date().getFullYear(),
      doi: newDoi || "10.1000/scroll." + Math.floor(Math.random() * 1000),
      verified: true,
      saved: true,
    };
    setArticles([newArt, ...articles]);
    setNewTitle("");
    setNewAuthors("");
    setNewDoi("");
    setShowSubmitModal(false);
    if (onAddXp) onAddXp(120);
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)]">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-secondary-yellow text-charcoal border-2 border-charcoal px-3 py-1 font-mono font-black text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <BookOpen className="w-4 h-4" />
            ENCYCLOPEDIA ARCANUM
          </div>
          <h1 className="font-display font-black text-3xl md:text-5xl text-charcoal">Master Bibliography</h1>
          <p className="font-sans text-sm md:text-base font-semibold text-gray-600">
            Access the sacred scrolls of scientific knowledge. All citations have been verified by the High Council of Research.
          </p>
        </div>

        {/* Search Input & Actions */}
        <div className="flex flex-col gap-3 w-full md:w-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Search Scrolls (Title, DOI...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-80 h-12 pl-10 pr-4 bg-slate-50 border-3 border-charcoal rounded-2xl font-mono text-xs font-bold focus:outline-none focus:border-primary-blue shadow-[2px_2px_0px_0px_var(--charcoal)]"
            />
            <Search className="w-4 h-4 absolute left-3.5 top-4 text-gray-500" />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setSearchQuery("")}
              className="flex-1 md:flex-none bg-slate-100 border-2 border-charcoal px-4 py-2 font-mono font-black text-xs uppercase rounded-xl flex items-center justify-center gap-2 hover:bg-slate-200 cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5" /> Filter
            </button>
            <button
              onClick={handleExportRis}
              className="flex-1 md:flex-none bg-primary-blue text-white border-2 border-charcoal px-4 py-2 font-mono font-black text-xs uppercase rounded-xl flex items-center justify-center gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)] hover:bg-blue-600 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export RIS
            </button>
          </div>
        </div>
      </div>

      {exportMessage && (
        <div className="bg-blue-100 border-3 border-charcoal p-4 rounded-2xl font-mono text-xs font-bold text-primary-blue shadow-[3px_3px_0px_0px_var(--charcoal)] flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{exportMessage}</span>
        </div>
      )}

      {/* Bento Grid Article List */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Featured Article Card */}
        {articles[0] && (
          <div className="md:col-span-8 bg-white border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden flex flex-col justify-between">
            <div className="p-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-tertiary-red text-white border-2 border-charcoal px-2.5 py-0.5 font-mono text-[10px] font-black uppercase flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                  <CheckCircle className="w-3 h-3" /> VERIFIED
                </span>
                <span className="bg-secondary-yellow text-charcoal border-2 border-charcoal px-2.5 py-0.5 font-mono text-[10px] font-black uppercase shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                  HIGHLY CITED
                </span>
                <span className="font-mono text-xs text-gray-500 ml-auto">
                  {articles[0].year} • DOI: {articles[0].doi}
                </span>
              </div>

              <h3 className="font-display font-black text-2xl text-charcoal leading-tight">
                {articles[0].title}
              </h3>

              <p className="font-sans text-xs font-semibold text-gray-600 leading-relaxed">
                {articles[0].abstract}
              </p>

              <div className="pt-2">
                <p className="font-mono font-bold text-xs text-charcoal">{articles[0].authors}</p>
                <p className="font-sans text-xs text-gray-500">{articles[0].journal}</p>
              </div>
            </div>

            <div className="bg-slate-100 p-4 border-t-3 border-charcoal flex flex-wrap gap-3 items-center justify-between">
              <div className="flex gap-2">
                <button
                  onClick={() => setQuickViewArticle(articles[0])}
                  className="bg-primary-blue text-white px-4 py-2 border-2 border-charcoal font-mono font-black text-xs uppercase rounded-xl flex items-center gap-1.5 shadow-[2px_2px_0px_0px_var(--charcoal)] cursor-pointer"
                >
                  <Eye className="w-4 h-4" /> Quick View
                </button>
                <a
                  href={`https://doi.org/${articles[0].doi}`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-white text-charcoal px-4 py-2 border-2 border-charcoal font-mono font-black text-xs uppercase rounded-xl flex items-center gap-1.5 hover:bg-slate-50"
                >
                  <ExternalLink className="w-4 h-4" /> Full Paper
                </a>
              </div>

              <div className="flex items-center gap-4 font-mono font-bold text-xs text-gray-600">
                <a href="https://scholar.google.com" target="_blank" rel="noreferrer" className="hover:text-primary-blue">
                  Scholar
                </a>
                <a href="https://pubmed.ncbi.nlm.nih.gov" target="_blank" rel="noreferrer" className="hover:text-tertiary-red">
                  PubMed
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Stats Card (XP Gained) */}
        <div className="md:col-span-4 bg-primary-blue text-white border-4 border-charcoal rounded-3xl p-8 shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col justify-center items-center text-center space-y-3">
          <div className="w-16 h-16 bg-white border-3 border-charcoal rounded-full flex items-center justify-center text-primary-blue shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            <Award className="w-8 h-8" />
          </div>
          <h4 className="font-display font-black text-xl uppercase">XP Gained</h4>
          <div className="text-5xl font-display font-black text-secondary-yellow">+1,240</div>
          <p className="font-mono text-xs font-bold uppercase opacity-90">Research Progress</p>
          <div className="w-full h-5 bg-white border-2 border-charcoal rounded-full p-0.5 mt-2">
            <div className="h-full bg-secondary-yellow rounded-full w-3/4" />
          </div>
          <p className="font-mono text-[11px] font-bold">Level 14 - Master Librarian</p>
        </div>

        {/* Standard Paper Cards */}
        {filteredArticles.slice(1).map((art) => (
          <div
            key={art.id}
            className="md:col-span-4 bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] hover:-translate-y-1 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="flex justify-between items-start">
              <span className="bg-slate-100 border-2 border-charcoal px-2.5 py-0.5 font-mono text-[10px] font-black rounded-lg">
                {art.year}
              </span>
              <button
                onClick={() => toggleSave(art.id)}
                className="text-gray-400 hover:text-secondary-yellow cursor-pointer"
              >
                <Bookmark className={`w-5 h-5 ${art.saved ? "fill-secondary-yellow text-charcoal" : ""}`} />
              </button>
            </div>

            <h3 className="font-display font-black text-lg text-charcoal leading-snug line-clamp-2">{art.title}</h3>

            <p className="font-sans text-xs italic text-gray-500 font-semibold">{art.authors}</p>

            <div className="border-t-2 border-charcoal pt-3 flex items-center justify-between font-mono text-[10px] font-bold text-gray-500">
              <span>DOI: {art.doi}</span>
              <button
                onClick={() => setQuickViewArticle(art)}
                className="p-1.5 bg-secondary-yellow text-charcoal border-2 border-charcoal rounded-lg shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:bg-yellow-300 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {/* Contribute Banner */}
        <div className="md:col-span-12 bg-charcoal text-white border-4 border-charcoal p-8 md:p-10 rounded-3xl shadow-[8px_8px_0px_0px_var(--charcoal)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="font-display font-black text-2xl md:text-3xl">Contribute to the Archive?</h3>
            <p className="font-sans text-xs md:text-sm font-semibold opacity-85">
              Every verified entry strengthens the library. Submit your own scrolls for peer-review by the Ollie Guardians.
            </p>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="bg-primary-blue text-white font-display font-black text-base px-8 py-4 border-3 border-white rounded-2xl shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] hover:bg-blue-600 active:translate-y-0.5 cursor-pointer flex items-center gap-3 shrink-0 uppercase"
          >
            <Plus className="w-5 h-5" /> SUBMIT SCROLL
          </button>
        </div>
      </div>

      {/* Quick View Modal */}
      {quickViewArticle && (
        <div className="fixed inset-0 bg-charcoal/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl max-w-lg w-full shadow-[8px_8px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex justify-between items-center border-b-2 border-charcoal pb-3">
              <h3 className="font-display font-black text-xl text-charcoal">{quickViewArticle.title}</h3>
              <button
                onClick={() => setQuickViewArticle(null)}
                className="p-1 border-2 border-charcoal rounded-xl font-mono font-black text-xs hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 font-mono text-xs">
              <p><strong>Authors:</strong> {quickViewArticle.authors}</p>
              <p><strong>Year:</strong> {quickViewArticle.year}</p>
              <p><strong>DOI:</strong> {quickViewArticle.doi}</p>
              {quickViewArticle.abstract && (
                <div className="p-3 bg-slate-100 border-2 border-charcoal rounded-xl font-sans text-xs text-gray-700">
                  {quickViewArticle.abstract}
                </div>
              )}
            </div>
            <button
              onClick={() => setQuickViewArticle(null)}
              className="w-full bg-primary-blue text-white font-mono font-black uppercase text-xs p-3 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)]"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Submit Scroll Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-charcoal/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl max-w-md w-full shadow-[8px_8px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex justify-between items-center border-b-2 border-charcoal pb-3">
              <h3 className="font-display font-black text-xl text-charcoal">Submit Paper Scroll</h3>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="p-1 border-2 border-charcoal rounded-xl font-mono font-black text-xs hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-gray-500 uppercase font-bold mb-1">Paper Title</label>
                <input
                  type="text"
                  placeholder="Title of paper..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border-2 border-charcoal rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-gray-500 uppercase font-bold mb-1">Authors</label>
                <input
                  type="text"
                  placeholder="Authors e.g. Dr. A. Smith"
                  value={newAuthors}
                  onChange={(e) => setNewAuthors(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border-2 border-charcoal rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-gray-500 uppercase font-bold mb-1">DOI (Optional)</label>
                <input
                  type="text"
                  placeholder="10.1000/xyz..."
                  value={newDoi}
                  onChange={(e) => setNewDoi(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border-2 border-charcoal rounded-xl font-mono"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 bg-white border-2 border-charcoal py-3 font-mono font-black uppercase text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitScroll}
                className="flex-1 bg-primary-blue text-white border-2 border-charcoal py-3 font-mono font-black uppercase text-xs rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] cursor-pointer"
              >
                Submit (+120 XP)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
