import React, { useState, useEffect } from "react";
import {
  Copy,
  Download,
  Sparkles,
  BookOpen,
  Layers,
  Check,
  Stethoscope,
  Cpu,
  Bookmark,
  FileText,
  Sliders,
  Hash,
  Info,
  CheckCircle2,
} from "lucide-react";
import { Article } from "../types";
import CitationGraph from "./CitationGraph";

export type CitationStyle = "APA" | "MLA" | "CHICAGO" | "VANCOUVER" | "IEEE" | "BIBTEX";

interface StyleDefinition {
  id: CitationStyle;
  label: string;
  shortCode: string;
  discipline: string;
  badge: string;
  description: string;
  inTextExample: string;
  isNumeric: boolean;
  icon: React.ElementType;
}

const STYLE_DEFINITIONS: StyleDefinition[] = [
  {
    id: "APA",
    label: "APA (7th Ed.)",
    shortCode: "APA",
    discipline: "Social Sciences & Psychology",
    badge: "Author-Date",
    description:
      "American Psychological Association format emphasizing author-date citations. Standard in psychology, education, and social sciences.",
    inTextExample: "(Smith, 2023)",
    isNumeric: false,
    icon: BookOpen,
  },
  {
    id: "MLA",
    label: "MLA (9th Ed.)",
    shortCode: "MLA",
    discipline: "Humanities & Literature",
    badge: "Author-Page",
    description:
      "Modern Language Association format emphasizing authorship and precise source accountability. Standard across humanities and arts.",
    inTextExample: "(Smith 42)",
    isNumeric: false,
    icon: FileText,
  },
  {
    id: "CHICAGO",
    label: "Chicago (17th Ed.)",
    shortCode: "Chicago",
    discipline: "History & General Publishing",
    badge: "Author-Date / Notes",
    description:
      "Chicago Manual of Style author-date convention used widely across historical studies, social sciences, and book publishing.",
    inTextExample: "(Smith 2023)",
    isNumeric: false,
    icon: Bookmark,
  },
  {
    id: "VANCOUVER",
    label: "Vancouver",
    shortCode: "Vancouver",
    discipline: "Medical & Biomedical Sciences",
    badge: "Numeric Bracketed [1]",
    description:
      "Used in medical, nursing, and biomedical sciences. It relies on a numeric system using superscript or bracketed numbers corresponding to the bibliography.",
    inTextExample: "[1] or ¹",
    isNumeric: true,
    icon: Stethoscope,
  },
  {
    id: "IEEE",
    label: "IEEE",
    shortCode: "IEEE",
    discipline: "Engineering & Computer Science",
    badge: "Numeric Order [1]",
    description:
      "Institute of Electrical and Electronics Engineers format using bracketed numbers corresponding to order of citation in engineering and computer science papers.",
    inTextExample: "[1]",
    isNumeric: true,
    icon: Cpu,
  },
  {
    id: "BIBTEX",
    label: "BibTeX",
    shortCode: "BibTeX",
    discipline: "LaTeX & Computational Science",
    badge: "LaTeX Reference",
    description:
      "Machine-readable reference format designed for LaTeX document authoring, Overleaf sync, and automated bibliography compilation.",
    inTextExample: "\\cite{smith2023}",
    isNumeric: false,
    icon: Hash,
  },
];

interface Citation {
  id: string;
  type: "BOOK" | "PAPER" | "WEBSITE";
  title: string;
  author: string;
  publisher: string;
  year: number;
  doi?: string;
  url?: string;
  verified: boolean;
}

const initialCitations: Citation[] = [
  {
    id: "cit-1",
    type: "BOOK",
    title: "The Quantum Narrative: AI in Modern Lit",
    author: "Smith, J.",
    publisher: "Oxford University Press",
    year: 2023,
    doi: "10.1038/s41586-023-05700",
    verified: true,
  },
  {
    id: "cit-2",
    type: "PAPER",
    title: "Neural Networks and the Future of Logic",
    author: "Chen, L., et al.",
    publisher: "Journal of AI Research, 12(4), 45-67",
    year: 2024,
    verified: false,
  },
  {
    id: "cit-3",
    type: "WEBSITE",
    title: "Ethical AI Frameworks 2024",
    author: "Global Tech Ethics",
    publisher: "Retrieved from https://tech-ethics.org/frameworks",
    year: 2024,
    url: "https://tech-ethics.org/frameworks",
    verified: true,
  },
];

interface CiteTabProps {
  articles: Article[];
  onUpdateArticle: (id: string, updatedFields: Partial<Article>) => void;
  onAddArticle: (article: Article) => void;
}

export default function CiteTab({
  articles = [],
  onUpdateArticle = () => {},
  onAddArticle = () => {},
}: CiteTabProps) {
  const [style, setStyle] = useState<CitationStyle>(() => {
    const saved = localStorage.getItem("ollie-citation-style");
    if (
      saved &&
      ["APA", "MLA", "CHICAGO", "VANCOUVER", "IEEE", "BIBTEX"].includes(saved)
    ) {
      return saved as CitationStyle;
    }
    return "APA";
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [autoCiteText, setAutoCiteText] = useState("");
  const [autoCiteSuccess, setAutoCiteSuccess] = useState("");

  // Persist citation style preference
  useEffect(() => {
    localStorage.setItem("ollie-citation-style", style);
  }, [style]);

  const activeStyleDef =
    STYLE_DEFINITIONS.find((s) => s.id === style) || STYLE_DEFINITIONS[0];

  // Map user-authored library articles to the formatting engine
  const dynamicCitations: Citation[] = [
    ...articles.map((art) => {
      let type: "BOOK" | "PAPER" | "WEBSITE" = "PAPER";
      if (art.type === "WEB ARCHIVE") type = "WEBSITE";
      if (art.type === "TEXT NOTE") type = "BOOK";

      const pub = art.publisher || art.source || "Ollie Press Library";

      // Parse a plausible year
      let yearNum = 2026;
      const yrMatch = (art.pubDate || art.source || "").match(/\d{4}/);
      if (yrMatch) {
        yearNum = parseInt(yrMatch[0]);
      }

      // Format clean author name
      let author = "Ollie Research Companion";
      if (
        art.publisher &&
        !art.publisher.toLowerCase().includes("university") &&
        !art.publisher.toLowerCase().includes("press") &&
        !art.publisher.toLowerCase().includes("society") &&
        !art.publisher.toLowerCase().includes("arxiv")
      ) {
        author = art.publisher;
      } else if (art.source && art.source.includes(",")) {
        const parts = art.source.split(",");
        if (parts[0].length < 30) author = parts[0].trim();
      }

      return {
        id: art.id,
        type,
        title: art.title,
        author,
        publisher: pub,
        year: yearNum,
        doi: art.doi !== "N/A (Draft Note)" ? art.doi : undefined,
        verified: art.starred,
      } as Citation;
    }),
    ...initialCitations,
  ];

  const formatAuthorForVancouver = (authorStr: string): string => {
    if (!authorStr) return "Ollie Research Companion";
    // Vancouver style: Surname followed by initials without punctuation, e.g. "Smith J", "Chen L, Kumar R"
    return authorStr
      .replace(/\./g, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  const formatAuthorForIEEE = (authorStr: string): string => {
    if (!authorStr) return "Ollie Research Companion";
    // IEEE style: First initials followed by surname, e.g. "J. Smith", "L. Chen et al."
    if (authorStr.includes(",")) {
      const parts = authorStr.split(",");
      const lastName = parts[0].trim();
      const initials = parts[1] ? parts[1].trim() : "";
      const etAl = authorStr.toLowerCase().includes("et al") ? " et al." : "";
      if (initials) {
        const cleanInitials = initials.replace(/et\s*al\.?/gi, "").trim();
        return `${cleanInitials} ${lastName}${etAl}`;
      }
    }
    return authorStr;
  };

  const formatBibTex = (cit: Citation) => {
    const key =
      (cit.author ? cit.author.split(",")[0].replace(/\s+/g, "").toLowerCase() : "ref") +
      cit.year;
    return `@${cit.type.toLowerCase()}{${key},\n  author = {${cit.author}},\n  title = {${cit.title}},\n  year = {${cit.year}},\n  publisher = {${cit.publisher}}\n}`;
  };

  const formatCitation = (cit: Citation, index: number = 0) => {
    const num = index + 1;
    switch (style) {
      case "APA":
        return `${cit.author} (${cit.year}). ${cit.title}. ${cit.publisher}.${
          cit.doi ? ` https://doi.org/${cit.doi}` : ""
        }`;
      case "MLA":
        return `${cit.author}. *${cit.title}*. ${cit.publisher}, ${cit.year}.${
          cit.url ? ` ${cit.url}` : ""
        }`;
      case "CHICAGO":
        return `${cit.author}. ${cit.year}. "${cit.title}." ${cit.publisher}.${
          cit.doi ? ` doi:${cit.doi}` : ""
        }`;
      case "VANCOUVER": {
        const vancAuthor = formatAuthorForVancouver(cit.author);
        return `[${num}] ${vancAuthor}. ${cit.title}. ${cit.publisher}; ${cit.year}.${
          cit.doi ? ` doi: ${cit.doi}.` : cit.url ? ` Available from: ${cit.url}` : ""
        }`;
      }
      case "IEEE": {
        const ieeeAuthor = formatAuthorForIEEE(cit.author);
        return `[${num}] ${ieeeAuthor}, "${cit.title}," ${cit.publisher}, ${cit.year}.${
          cit.doi ? ` doi: ${cit.doi}.` : ""
        }`;
      }
      case "BIBTEX":
        return formatBibTex(cit);
    }
  };

  const getInTextCitation = (cit: Citation, index: number = 0) => {
    const num = index + 1;
    const surname = cit.author
      ? cit.author.split(",")[0].replace(/\s+et\s+al.*/i, "").trim()
      : "Scholar";

    switch (style) {
      case "APA":
        return `(${surname}, ${cit.year})`;
      case "MLA":
        return `(${surname})`;
      case "CHICAGO":
        return `(${surname} ${cit.year})`;
      case "VANCOUVER":
        return `[${num}]`;
      case "IEEE":
        return `[${num}]`;
      case "BIBTEX": {
        const key =
          (cit.author ? cit.author.split(",")[0].replace(/\s+/g, "").toLowerCase() : "ref") +
          cit.year;
        return `\\cite{${key}}`;
      }
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  // Triggers Auto-Citation creation
  const handleAutoCite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!autoCiteText.trim()) return;

    const title = autoCiteText.trim();
    const id = `art-cite-${Date.now()}`;

    let tags = ["Research", "Theory"];
    let folder = "Thesis";
    let type: "PDF DOCUMENT" | "WEB ARCHIVE" | "TEXT NOTE" = "PDF DOCUMENT";

    const titleLower = title.toLowerCase();
    if (
      titleLower.includes("neuro") ||
      titleLower.includes("brain") ||
      titleLower.includes("cognit") ||
      titleLower.includes("dissonance")
    ) {
      tags = ["Neuroscience", "Theory"];
      folder = "Thesis";
    } else if (
      titleLower.includes("ai") ||
      titleLower.includes("learn") ||
      titleLower.includes("network") ||
      titleLower.includes("language") ||
      titleLower.includes("transformer")
    ) {
      tags = ["AI", "LLM"];
      folder = "AI & Ethics";
    }

    const newArt: Article = {
      id,
      title,
      source: "Ollie Auto-Cite Engine, 2026",
      type,
      starred: true,
      tags,
      lastRead: "Just now",
      pubDate: "July 2026",
      publisher: "International Journal of Scholar Systems",
      doi: `10.5555/cite.${Math.floor(Math.random() * 90000) + 10000}`,
      dateAdded: new Date().toISOString(),
      folder,
      // Provide standard references to seed connectivity
      references: [
        {
          id: "ref-sutton",
          title: "Reinforcement Learning: An Introduction",
          author: "Sutton, R. S. & Barto, A. G.",
          year: 2018,
        },
        {
          id: "ref-vaswani",
          title: "Attention Is All You Need",
          author: "Vaswani, A., et al.",
          year: 2017,
        },
      ],
    };

    onAddArticle(newArt);
    setAutoCiteText("");
    setAutoCiteSuccess(`Successfully cited "${title}"!`);

    setTimeout(() => {
      setAutoCiteSuccess("");
    }, 4000);
  };

  // Download all bibliography entries in a file
  const handleExportBibliography = () => {
    const formattedList = dynamicCitations
      .map((c, idx) => formatCitation(c, idx))
      .join("\n\n");
    const header = `# Ollie Research Lab Bibliography Export\n# Citation Style: ${activeStyleDef.label} (${activeStyleDef.discipline})\n# Total Citations: ${dynamicCitations.length}\n# Generated: ${new Date().toLocaleString()}\n\n`;
    const fullContent = header + formattedList;

    const blob = new Blob([fullContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Ollie_Bibliography_${style}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10 max-w-5xl mx-auto font-sans text-charcoal pb-12">
      {/* Hero Header */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="bg-tertiary-red p-2.5 border-3 border-charcoal shadow-[3px_3px_0px_0px_var(--charcoal)] rounded-xl">
            <span className="material-symbols-outlined text-white text-3xl font-bold">
              auto_awesome
            </span>
          </div>
          <div>
            <h2 className="font-display text-4xl md:text-5xl font-black uppercase italic tracking-tight text-charcoal">
              Cite with Ollie
            </h2>
            <p className="font-sans text-xs text-gray-600 font-bold uppercase tracking-wider mt-0.5">
              Automated Reference Engine & Cross-Discipline Formatter
            </p>
          </div>
        </div>

        <form onSubmit={handleAutoCite} className="relative group">
          <input
            className="w-full h-16 pl-6 pr-36 font-display font-bold text-md md:text-lg border-4 border-charcoal rounded-2xl bg-white focus:ring-0 focus:outline-none focus:border-primary-blue transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] group-hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] placeholder:text-gray-400"
            placeholder="Paste URL, DOI, or Search by Paper Title..."
            type="text"
            value={autoCiteText}
            onChange={(e) => setAutoCiteText(e.target.value)}
          />
          <button
            type="submit"
            className="absolute right-3 top-3 h-10 px-6 bg-primary-blue text-white border-3 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center gap-1.5 hover:bg-blue-600"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Auto-Cite
          </button>
        </form>

        {autoCiteSuccess && (
          <div className="p-3.5 bg-emerald-50 border-3 border-emerald-500 text-emerald-950 text-xs font-sans rounded-2xl flex items-center gap-2.5 shadow-[2px_2px_0px_0px_#059669] animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <strong>{autoCiteSuccess}</strong> This item is now indexed in your Research Library and connected to the Citation Graph below.
            </div>
          </div>
        )}
      </section>

      {/* D3 FORCE-DIRECTED CITATION GRAPH */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Layers className="w-6 h-6 text-primary-blue" />
          <h3 className="font-display text-2xl font-black text-charcoal uppercase">
            Library Citation Graph
          </h3>
        </div>

        <CitationGraph
          articles={articles}
          onUpdateArticle={onUpdateArticle}
        />
      </section>

      {/* CITATION STYLE SETTING & OUTPUT SELECTOR */}
      <section className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-charcoal pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-secondary-yellow border-2 border-charcoal rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_var(--charcoal)]">
              <Sliders className="w-5 h-5 text-charcoal" />
            </div>
            <div>
              <h3 className="font-display text-xl font-black uppercase text-charcoal">
                Citation Format Settings
              </h3>
              <p className="font-sans text-xs text-gray-500 font-semibold">
                Toggle between academic output standards (APA, MLA, Chicago, Vancouver, IEEE, BibTeX)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] bg-slate-100 border border-charcoal px-2.5 py-1 rounded-lg text-charcoal font-bold uppercase tracking-wider">
              Selected: <strong className="text-primary-blue">{style}</strong>
            </span>
          </div>
        </div>

        {/* Style Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {STYLE_DEFINITIONS.map((def) => {
            const isSelected = style === def.id;
            const Icon = def.icon;
            return (
              <button
                key={def.id}
                onClick={() => setStyle(def.id)}
                className={`p-3 rounded-2xl border-3 text-left transition-all duration-150 cursor-pointer flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? "bg-primary-blue text-white border-charcoal shadow-[4px_4px_0px_0px_var(--charcoal)] -translate-y-0.5"
                    : "bg-slate-50 text-charcoal border-charcoal hover:bg-slate-100 shadow-[2px_2px_0px_0px_var(--charcoal)]"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div
                    className={`w-7 h-7 rounded-lg border-2 border-charcoal flex items-center justify-center ${
                      isSelected
                        ? "bg-secondary-yellow text-charcoal"
                        : "bg-white text-charcoal"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-secondary-yellow ring-2 ring-white" />
                  )}
                </div>

                <div>
                  <h4 className="font-display font-black text-xs uppercase tracking-tight leading-tight">
                    {def.shortCode}
                  </h4>
                  <p
                    className={`font-mono text-[9px] uppercase font-bold truncate mt-0.5 ${
                      isSelected ? "text-blue-100" : "text-gray-500"
                    }`}
                  >
                    {def.badge}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Style Context & Specification Card */}
        <div className="bg-slate-50 border-3 border-charcoal rounded-2xl p-4 md:p-5 shadow-[3px_3px_0px_0px_var(--charcoal)] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="font-display font-black text-sm uppercase text-primary-blue">
                {activeStyleDef.label} Standard
              </span>
              <span className="bg-secondary-yellow text-charcoal font-display text-[9px] font-black uppercase px-2 py-0.5 border border-charcoal rounded shadow-[1px_1px_0px_0px_var(--charcoal)]">
                {activeStyleDef.discipline}
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-gray-600">
              <span className="font-bold text-charcoal">In-Text Citation:</span>
              <code className="bg-white px-2 py-0.5 border border-charcoal rounded text-primary-blue font-bold">
                {activeStyleDef.inTextExample}
              </code>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-gray-700 font-medium leading-relaxed">
            <Info className="w-4 h-4 text-primary-blue shrink-0 mt-0.5" />
            <p>
              <strong>Description:</strong> {activeStyleDef.description}
            </p>
          </div>
        </div>
      </section>

      {/* Bibliography Output List */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-charcoal pb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-2xl font-black text-charcoal uppercase">
              Formatted Bibliography
            </h3>
            <span className="bg-secondary-yellow text-charcoal font-mono text-xs font-black px-2.5 py-0.5 border-2 border-charcoal rounded-lg shadow-[2px_2px_0px_0px_var(--charcoal)]">
              {dynamicCitations.length} Entries
            </span>
          </div>

          <span className="font-mono text-xs text-gray-500 font-bold uppercase">
            Active Format: <strong className="text-primary-blue">{activeStyleDef.label}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dynamicCitations.map((cit, idx) => {
            const formatted = formatCitation(cit, idx);
            const inText = getInTextCitation(cit, idx);
            const isCopiedCit = copiedId === cit.id + "-citation";
            const isCopiedInText = copiedId === cit.id + "-intext";
            const isCopiedBibtex = copiedId === cit.id + "-bibtex";

            return (
              <div
                key={cit.id}
                className="bg-white border-4 border-charcoal rounded-3xl overflow-hidden shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between"
              >
                <div>
                  {/* Card Header */}
                  <div className="p-4 border-b-2 border-charcoal flex justify-between items-start bg-slate-50">
                    <div className="flex gap-3">
                      <div className="w-10 h-10 bg-white border-2 border-charcoal rounded-xl flex items-center justify-center text-charcoal text-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold shrink-0">
                        {cit.type === "BOOK"
                          ? "📖"
                          : cit.type === "PAPER"
                          ? "📄"
                          : "🌐"}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-[9px] font-black bg-slate-200 px-2 py-0.5 rounded border border-charcoal uppercase text-charcoal">
                            {cit.type}
                          </span>
                          {activeStyleDef.isNumeric && (
                            <span className="font-mono text-[9px] font-black bg-blue-100 text-primary-blue px-2 py-0.5 rounded border border-blue-400 uppercase">
                              Index [{idx + 1}]
                            </span>
                          )}
                          {cit.verified && (
                            <div className="flex items-center gap-0.5 bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-500 text-[9px] font-black uppercase">
                              ✓ Verified
                            </div>
                          )}
                        </div>
                        <h4 className="font-display font-black text-sm leading-snug mt-1 text-charcoal">
                          {cit.title}
                        </h4>
                      </div>
                    </div>
                  </div>

                  {/* Formatted Citation Display */}
                  <div className="p-4 bg-white space-y-3">
                    <div className="p-3 bg-slate-50 border-2 border-dashed border-gray-300 rounded-xl">
                      <p className="font-sans text-xs text-gray-800 leading-relaxed font-medium">
                        {formatted}
                      </p>
                    </div>

                    {/* In-Text Citation Pill */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-mono text-[10px] text-gray-500 font-bold uppercase">
                        In-Text Citation:
                      </span>
                      <button
                        onClick={() =>
                          copyToClipboard(cit.id + "-intext", inText)
                        }
                        className={`px-2.5 py-1 rounded-lg border-2 border-charcoal font-mono text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                          isCopiedInText
                            ? "bg-emerald-100 text-emerald-900 border-emerald-600"
                            : "bg-yellow-100 hover:bg-yellow-200 text-charcoal"
                        }`}
                        title="Click to copy in-text citation marker"
                      >
                        {isCopiedInText ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-700" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <span>{inText}</span>
                            <Copy className="w-3 h-3 text-gray-600" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-3 bg-slate-50 border-t-2 border-charcoal flex justify-end gap-2 flex-wrap">
                  <button
                    onClick={() =>
                      copyToClipboard(cit.id + "-citation", formatted)
                    }
                    className={`flex items-center gap-1.5 px-3 py-1.5 border-2 border-charcoal rounded-xl font-display text-[10px] font-black uppercase transition-all cursor-pointer shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 ${
                      isCopiedCit
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-white hover:bg-slate-100 text-charcoal"
                    }`}
                  >
                    {isCopiedCit ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-800" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-charcoal" />
                        <span>Copy Citation</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() =>
                      copyToClipboard(cit.id + "-bibtex", formatBibTex(cit))
                    }
                    className={`flex items-center gap-1.5 px-3 py-1.5 border-2 border-charcoal rounded-xl font-display text-[10px] font-black uppercase transition-all cursor-pointer shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 ${
                      isCopiedBibtex
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-white hover:bg-slate-100 text-charcoal"
                    }`}
                  >
                    {isCopiedBibtex ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-800" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-3 h-3 text-charcoal" />
                        <span>BibTeX</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Export Section */}
      <section className="pt-2">
        <button
          onClick={handleExportBibliography}
          className="w-full py-5 bg-secondary-yellow text-charcoal border-4 border-charcoal rounded-3xl font-display text-lg uppercase font-black tracking-wide shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-3 group cursor-pointer hover:bg-yellow-400"
        >
          <span>Export Bibliography in {activeStyleDef.shortCode} Format (.TXT)</span>
          <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
        </button>
      </section>
    </div>
  );
}
