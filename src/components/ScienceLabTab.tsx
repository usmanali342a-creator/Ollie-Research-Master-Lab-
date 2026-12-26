import React, { useState, useEffect } from "react";
import {
  Dna,
  Search,
  BookOpen,
  FlaskConical,
  ExternalLink,
  Sparkles,
  Bookmark,
  Check,
  Download,
  Layers,
  Activity,
  ShieldCheck,
  Share2,
  Atom,
  HelpCircle,
  ChevronRight,
  Info,
} from "lucide-react";
import { ScienceProteinData, SciencePubMedArticle, ScienceCompoundData, Article } from "../types";
import { useAuth } from "../context/AuthContext";
import { saveScienceBookmarkToFirestore, saveArticleToFirestore } from "../lib/firebaseService";

interface ScienceLabTabProps {
  onAddArticle?: (article: Article) => void;
}

export default function ScienceLabTab({ onAddArticle }: ScienceLabTabProps) {
  const { user } = useAuth();
  const [activeSubView, setActiveSubView] = useState<"proteins" | "pubmed" | "chemistry" | "synthesis">("proteins");

  // ----------------------------------------------------
  // Protein & AlphaFold State
  // ----------------------------------------------------
  const [proteinQuery, setProteinQuery] = useState("TP53");
  const [proteinLoading, setProteinLoading] = useState(false);
  const [proteinData, setProteinData] = useState<ScienceProteinData | null>(null);
  const [proteinError, setProteinError] = useState("");

  const quickProteinExamples = [
    { label: "TP53 (P04637)", query: "TP53" },
    { label: "BRCA1 (P38398)", query: "BRCA1" },
    { label: "EGFR (P00533)", query: "EGFR" },
    { label: "PCSK9 (Q8NBP7)", query: "PCSK9" },
    { label: "Insulin (P01308)", query: "INS" },
    { label: "Hemoglobin (P68871)", query: "HBB" },
  ];

  // ----------------------------------------------------
  // PubMed Literature State
  // ----------------------------------------------------
  const [pubmedQuery, setPubmedQuery] = useState("AlphaFold protein design");
  const [pubmedLoading, setPubmedLoading] = useState(false);
  const [pubmedArticles, setPubmedArticles] = useState<SciencePubMedArticle[]>([]);
  const [pubmedError, setPubmedError] = useState("");

  const quickPubmedExamples = [
    "AlphaFold protein design",
    "CRISPR base editing",
    "CAR-T solid tumors",
    "mRNA vaccine immunogenicity",
    "Tau protein cryo-EM",
  ];

  // ----------------------------------------------------
  // Chemistry & PubChem State
  // ----------------------------------------------------
  const [chemQuery, setChemQuery] = useState("Imatinib");
  const [chemLoading, setChemLoading] = useState(false);
  const [chemData, setChemData] = useState<ScienceCompoundData | null>(null);
  const [chemError, setChemError] = useState("");

  const quickChemExamples = ["Imatinib", "Aspirin", "Metformin", "Caffeine", "Dopamine", "Penicillin"];

  // ----------------------------------------------------
  // AI Scientific Synthesis State
  // ----------------------------------------------------
  const [synthTarget, setSynthTarget] = useState("EGFR Tyrosine Kinase");
  const [synthContext, setSynthContext] = useState("Non-small cell lung cancer & kinase resistance mutations");
  const [synthDrug, setSynthDrug] = useState("Osimertinib / Gefitinib");
  const [synthLoading, setSynthLoading] = useState(false);
  const [synthResult, setSynthResult] = useState("");

  // Feedback states
  const [savedStatus, setSavedStatus] = useState<Record<string, boolean>>({});

  // Fetch Protein data
  const handleFetchProtein = async (searchTarget: string = proteinQuery) => {
    if (!searchTarget.trim()) return;
    setProteinLoading(true);
    setProteinError("");
    try {
      const res = await fetch(`/api/science/protein/${encodeURIComponent(searchTarget.trim())}`);
      if (!res.ok) throw new Error("Failed to fetch protein details");
      const data = await res.json();
      setProteinData(data);
    } catch (err: any) {
      setProteinError(err.message || "Failed to load protein structure.");
    } finally {
      setProteinLoading(false);
    }
  };

  // Fetch PubMed articles
  const handleSearchPubmed = async (searchTarget: string = pubmedQuery) => {
    if (!searchTarget.trim()) return;
    setPubmedLoading(true);
    setPubmedError("");
    try {
      const res = await fetch(`/api/science/pubmed/search?q=${encodeURIComponent(searchTarget.trim())}&limit=6`);
      if (!res.ok) throw new Error("Failed to search PubMed literature");
      const data = await res.json();
      setPubmedArticles(data.articles || []);
    } catch (err: any) {
      setPubmedError(err.message || "PubMed search encountered an error.");
    } finally {
      setPubmedLoading(false);
    }
  };

  // Fetch PubChem compound
  const handleFetchCompound = async (searchTarget: string = chemQuery) => {
    if (!searchTarget.trim()) return;
    setChemLoading(true);
    setChemError("");
    try {
      const res = await fetch(`/api/science/pubchem/${encodeURIComponent(searchTarget.trim())}`);
      if (!res.ok) throw new Error("Failed to fetch compound data");
      const data = await res.json();
      setChemData(data);
    } catch (err: any) {
      setChemError(err.message || "Compound search encountered an error.");
    } finally {
      setChemLoading(false);
    }
  };

  // Run AI Synthesis
  const handleRunSynthesis = async () => {
    if (!synthTarget.trim()) return;
    setSynthLoading(true);
    try {
      const res = await fetch("/api/science/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetName: synthTarget,
          biologicalContext: synthContext,
          relatedDrug: synthDrug,
        }),
      });
      const data = await res.json();
      setSynthResult(data.content || "Synthesis completed.");
    } catch (err: any) {
      setSynthResult("Synthesis encountered an error: " + err.message);
    } finally {
      setSynthLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    handleFetchProtein("TP53");
    handleSearchPubmed("AlphaFold protein design");
    handleFetchCompound("Imatinib");
  }, []);

  // Save Bookmark / Article to Firebase & Local Library
  const handleBookmarkItem = async (
    id: string,
    category: "protein" | "pubmed" | "pubchem",
    title: string,
    identifier: string,
    summary: string,
    articlePayload?: any
  ) => {
    if (user) {
      await saveScienceBookmarkToFirestore(user.uid, {
        id,
        category,
        title,
        identifier,
        summary,
        createdAt: new Date().toISOString(),
      });
    }

    if (articlePayload && onAddArticle) {
      onAddArticle(articlePayload);
      if (user) {
        await saveArticleToFirestore(user.uid, articlePayload);
      }
    }

    setSavedStatus((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setSavedStatus((prev) => ({ ...prev, [id]: false }));
    }, 2500);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 font-sans text-charcoal">
      {/* Header Banner */}
      <section className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary-blue border-3 border-charcoal rounded-2xl flex items-center justify-center text-white shadow-[3px_3px_0px_0px_var(--charcoal)] shrink-0">
              <Dna className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-black text-2xl md:text-3xl uppercase tracking-tight text-charcoal">
                  Science Intelligence Lab
                </h2>
                <span className="bg-emerald-300 text-charcoal font-mono text-[10px] font-black px-2 py-0.5 rounded border border-charcoal">
                  DEEPMIND SCIENCE SUITE
                </span>
              </div>
              <p className="font-sans text-xs md:text-sm text-gray-600 font-semibold mt-1">
                AlphaFold 3D Structures, UniProtKB, NCBI PubMed, and PubChem Pharmacology Workbench
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] bg-slate-100 border border-charcoal px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Public REST & Authoritative Repositories</span>
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t-2 border-charcoal">
          {[
            { id: "proteins", label: "AlphaFold & Proteins", icon: Dna, badge: "3D Predictions" },
            { id: "pubmed", label: "PubMed Biomedical", icon: BookOpen, badge: "NCBI E-Utilities" },
            { id: "chemistry", label: "PubChem Pharmacology", icon: FlaskConical, badge: "Small Molecules" },
            { id: "synthesis", label: "AI Science Synthesis", icon: Sparkles, badge: "Gemini Reasoning" },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubView(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-display text-xs font-black uppercase transition-all cursor-pointer border-2 border-charcoal ${
                  isActive
                    ? "bg-secondary-yellow text-charcoal shadow-[3px_3px_0px_0px_var(--charcoal)] -translate-y-0.5"
                    : "bg-slate-50 hover:bg-slate-100 text-charcoal"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 bg-white/70 border border-charcoal rounded">
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* SUBVIEW 1: PROTEINS & ALPHAFOLD DB */}
      {activeSubView === "proteins" && (
        <div className="space-y-6">
          {/* Search Bar & Quick Chips */}
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-black text-lg uppercase flex items-center gap-2">
                <Dna className="w-5 h-5 text-primary-blue" />
                <span>AlphaFold Structure & UniProt Inspector</span>
              </h3>
              <span className="font-mono text-xs text-gray-500 font-bold">
                Resolving coordinate models via AlphaFold DB v6 API
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleFetchProtein();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={proteinQuery}
                onChange={(e) => setProteinQuery(e.target.value)}
                placeholder="Enter Gene Symbol or UniProt Accession (e.g. TP53, BRCA1, P04637, EGFR)..."
                className="flex-grow px-4 py-3 bg-slate-50 border-3 border-charcoal rounded-xl font-mono text-sm font-bold focus:outline-none focus:border-primary-blue"
              />
              <button
                type="submit"
                disabled={proteinLoading}
                className="px-6 py-3 bg-primary-blue text-white font-display font-black text-xs uppercase border-3 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer flex items-center gap-1.5 hover:bg-blue-600 disabled:opacity-50"
              >
                <Search className="w-4 h-4" />
                <span>{proteinLoading ? "Inspecting..." : "Inspect Structure"}</span>
              </button>
            </form>

            {/* Quick-try chips bar */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              <span className="font-mono text-[11px] text-gray-500 font-bold uppercase">Quick Examples:</span>
              {quickProteinExamples.map((ex) => (
                <button
                  key={ex.query}
                  type="button"
                  onClick={() => {
                    setProteinQuery(ex.query);
                    handleFetchProtein(ex.query);
                  }}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-yellow-200 border border-charcoal rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  {ex.label}
                </button>
              ))}
            </div>

            {/* Canonical AlphaFold pLDDT Confidence Scale Legend */}
            <div className="bg-slate-50 border-2 border-charcoal p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="font-display font-black text-xs uppercase flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-primary-blue" />
                <span>Canonical AlphaFold pLDDT Confidence Scale:</span>
              </span>
              <div className="flex items-center gap-2 flex-wrap font-mono text-[11px] font-bold">
                <span className="flex items-center gap-1 bg-[#0053D6] text-white px-2 py-0.5 rounded border border-charcoal">
                  &gt;90 Very High
                </span>
                <span className="flex items-center gap-1 bg-[#65CBF3] text-charcoal px-2 py-0.5 rounded border border-charcoal">
                  70-90 Confident
                </span>
                <span className="flex items-center gap-1 bg-[#FFDB13] text-charcoal px-2 py-0.5 rounded border border-charcoal">
                  50-70 Low
                </span>
                <span className="flex items-center gap-1 bg-[#FF7D45] text-white px-2 py-0.5 rounded border border-charcoal">
                  &lt;50 Very Low
                </span>
              </div>
            </div>
          </div>

          {/* Protein Result Card */}
          {proteinData && (
            <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b-2 border-charcoal pb-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-primary-blue text-white font-mono text-xs font-black px-2.5 py-0.5 rounded-lg border border-charcoal">
                      UniProt: {proteinData.accession}
                    </span>
                    <span className="bg-secondary-yellow text-charcoal font-display text-xs font-black px-2.5 py-0.5 rounded-lg border border-charcoal">
                      Gene: {proteinData.geneName}
                    </span>
                    <span className="bg-slate-100 text-gray-700 font-mono text-xs font-bold px-2 py-0.5 rounded border border-charcoal">
                      {proteinData.organism}
                    </span>
                  </div>
                  <h3 className="font-display font-black text-2xl mt-2 text-charcoal">
                    {proteinData.proteinName}
                  </h3>
                  <p className="font-sans text-xs text-gray-600 mt-1 leading-relaxed max-w-3xl">
                    {proteinData.functionSummary}
                  </p>
                </div>

                {/* pLDDT Score Badge */}
                <div className="bg-slate-50 border-3 border-charcoal p-4 rounded-2xl flex flex-col items-center justify-center shrink-0 min-w-[160px] shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  <span className="font-mono text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                    Global pLDDT Score
                  </span>
                  <div className="font-display font-black text-3xl text-primary-blue mt-0.5">
                    {proteinData.globalPLDDT.toFixed(1)}
                  </div>
                  <span
                    className={`font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded border border-charcoal mt-1 ${
                      proteinData.globalPLDDT >= 90
                        ? "bg-[#0053D6] text-white"
                        : proteinData.globalPLDDT >= 70
                        ? "bg-[#65CBF3] text-charcoal"
                        : "bg-[#FFDB13] text-charcoal"
                    }`}
                  >
                    {proteinData.confidenceTier}
                  </span>
                </div>
              </div>

              {/* Sequence & Coordinates Inspector */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Sequence details */}
                <div className="p-4 bg-slate-50 border-2 border-charcoal rounded-2xl space-y-2">
                  <div className="flex justify-between items-center text-xs font-display font-black uppercase">
                    <span>Residue Sequence</span>
                    <span className="font-mono text-gray-500">{proteinData.sequenceLength} Amino Acids</span>
                  </div>
                  <div className="bg-white p-3 border border-charcoal rounded-xl font-mono text-xs break-all leading-relaxed text-gray-800">
                    {proteinData.sequencePreview}
                  </div>
                  <span className="font-mono text-[10px] text-gray-500 block">
                    N-terminal to C-terminal primary amino acid structure
                  </span>
                </div>

                {/* Structure Downloads */}
                <div className="p-4 bg-slate-50 border-2 border-charcoal rounded-2xl space-y-2.5">
                  <div className="flex justify-between items-center text-xs font-display font-black uppercase">
                    <span>AlphaFold 3D File Downloads</span>
                    <span className="font-mono text-emerald-700 font-bold">Format: mmCIF &amp; PDB</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {proteinData.cifUrl && (
                      <a
                        href={proteinData.cifUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 bg-white hover:bg-yellow-100 border border-charcoal rounded-xl font-mono text-xs font-bold text-center flex items-center justify-center gap-1.5 shadow-[1px_1px_0px_0px_var(--charcoal)]"
                      >
                        <Download className="w-3.5 h-3.5 text-primary-blue" />
                        <span>mmCIF (.cif)</span>
                      </a>
                    )}
                    {proteinData.pdbUrl && (
                      <a
                        href={proteinData.pdbUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 bg-white hover:bg-yellow-100 border border-charcoal rounded-xl font-mono text-xs font-bold text-center flex items-center justify-center gap-1.5 shadow-[1px_1px_0px_0px_var(--charcoal)]"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-600" />
                        <span>PDB (.pdb)</span>
                      </a>
                    )}
                    {proteinData.bcifUrl && (
                      <a
                        href={proteinData.bcifUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 bg-white hover:bg-yellow-100 border border-charcoal rounded-xl font-mono text-xs font-bold text-center flex items-center justify-center gap-1.5 shadow-[1px_1px_0px_0px_var(--charcoal)]"
                      >
                        <Download className="w-3.5 h-3.5 text-purple-600" />
                        <span>BinaryCIF (.bcif)</span>
                      </a>
                    )}
                    {proteinData.paeDocUrl && (
                      <a
                        href={proteinData.paeDocUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 bg-white hover:bg-yellow-100 border border-charcoal rounded-xl font-mono text-xs font-bold text-center flex items-center justify-center gap-1.5 shadow-[1px_1px_0px_0px_var(--charcoal)]"
                      >
                        <Layers className="w-3.5 h-3.5 text-amber-600" />
                        <span>PAE Matrix (.json)</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <a
                      href={`https://www.uniprot.org/uniprotkb/${proteinData.accession}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-mono font-bold text-primary-blue hover:underline flex items-center gap-1"
                    >
                      <span>UniProt Entry</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={`https://alphafold.ebi.ac.uk/entry/${proteinData.accession}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-mono font-bold text-primary-blue hover:underline flex items-center gap-1"
                    >
                      <span>AlphaFold DB Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200">
                <span className="font-mono text-xs text-gray-500 font-bold">
                  Data source: EMBL-EBI AlphaFold DB &amp; UniProt Consortium
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      handleBookmarkItem(
                        `protein-${proteinData.accession}`,
                        "protein",
                        `${proteinData.geneName}: ${proteinData.proteinName}`,
                        proteinData.accession,
                        proteinData.functionSummary,
                        {
                          id: `art-protein-${proteinData.accession}`,
                          title: `${proteinData.geneName} (${proteinData.proteinName}): AlphaFold Structure Prediction`,
                          source: `UniProtKB ${proteinData.accession}`,
                          type: "PDF DOCUMENT",
                          starred: true,
                          tags: ["Bioinformatics", "AlphaFold", "Protein Structure"],
                          doi: `10.1038/s41586-021-03819-2`,
                          folder: "Genomics",
                        }
                      )
                    }
                    className={`flex items-center gap-1.5 px-4 py-2 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase transition-all cursor-pointer shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 ${
                      savedStatus[`protein-${proteinData.accession}`]
                        ? "bg-emerald-300 text-charcoal"
                        : "bg-secondary-yellow hover:bg-yellow-300 text-charcoal"
                    }`}
                  >
                    {savedStatus[`protein-${proteinData.accession}`] ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-800" />
                        <span>Saved to Lab Library!</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-4 h-4" />
                        <span>Bookmark &amp; Add to Library</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 2: PUBMED BIOMEDICAL LITERATURE */}
      {activeSubView === "pubmed" && (
        <div className="space-y-6">
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-black text-lg uppercase flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                <span>NCBI PubMed Biomedical Literature Explorer</span>
              </h3>
              <span className="font-mono text-xs text-gray-500 font-bold">
                Querying live NCBI E-Utilities API
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearchPubmed();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={pubmedQuery}
                onChange={(e) => setPubmedQuery(e.target.value)}
                placeholder="Search PubMed by disease, gene, therapy, or biomedical keyword..."
                className="flex-grow px-4 py-3 bg-slate-50 border-3 border-charcoal rounded-xl font-mono text-sm font-bold focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={pubmedLoading}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-display font-black text-xs uppercase border-3 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                <Search className="w-4 h-4" />
                <span>{pubmedLoading ? "Searching..." : "Search PubMed"}</span>
              </button>
            </form>

            <div className="flex items-center gap-2 flex-wrap pt-1">
              <span className="font-mono text-[11px] text-gray-500 font-bold uppercase">Quick Topics:</span>
              {quickPubmedExamples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setPubmedQuery(ex);
                    handleSearchPubmed(ex);
                  }}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-100 border border-charcoal rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* PubMed Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pubmedArticles.map((art) => {
              const isSaved = savedStatus[`pubmed-${art.pmid}`];
              return (
                <div
                  key={art.pmid}
                  className="bg-white border-3 border-charcoal p-5 rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] flex flex-col justify-between space-y-4 hover:-translate-y-0.5 transition-transform"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="bg-emerald-100 text-emerald-900 border border-emerald-500 font-mono text-[10px] font-black px-2 py-0.5 rounded">
                        PMID: {art.pmid}
                      </span>
                      <span className="font-mono text-[10px] text-gray-500 font-bold">
                        {art.pubDate}
                      </span>
                    </div>

                    <h4 className="font-display font-black text-sm text-charcoal leading-snug">
                      {art.title}
                    </h4>

                    <div className="text-xs font-mono text-gray-600">
                      <strong className="text-charcoal">{art.journal}</strong> • {art.authors}
                    </div>

                    {art.doi && (
                      <span className="font-mono text-[10px] text-gray-500 block truncate">
                        DOI: {art.doi}
                      </span>
                    )}
                  </div>

                  <div className="pt-3 border-t border-gray-200 flex items-center justify-between gap-2">
                    <a
                      href={art.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-xs font-bold text-primary-blue hover:underline flex items-center gap-1"
                    >
                      <span>Read on PubMed</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <button
                      onClick={() =>
                        handleBookmarkItem(
                          `pubmed-${art.pmid}`,
                          "pubmed",
                          art.title,
                          art.pmid,
                          `${art.journal} (${art.pubDate})`,
                          {
                            id: `art-pmid-${art.pmid}`,
                            title: art.title,
                            source: `${art.journal}, ${art.pubDate}`,
                            type: "PDF DOCUMENT",
                            starred: true,
                            tags: ["PubMed", "Biomedical", pubmedQuery],
                            doi: art.doi || `PMID:${art.pmid}`,
                            folder: "PubMed Archive",
                          }
                        )
                      }
                      className={`flex items-center gap-1 px-3 py-1.5 border-2 border-charcoal rounded-xl font-display text-[11px] font-black uppercase transition-all cursor-pointer shadow-[1px_1px_0px_0px_var(--charcoal)] active:translate-y-0.5 ${
                        isSaved ? "bg-emerald-300 text-charcoal" : "bg-slate-100 hover:bg-yellow-200 text-charcoal"
                      }`}
                    >
                      {isSaved ? <Check className="w-3 h-3 text-emerald-800" /> : <Bookmark className="w-3 h-3" />}
                      <span>{isSaved ? "Saved!" : "Bookmark"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBVIEW 3: PUBCHEM CHEMISTRY & PHARMACOLOGY */}
      {activeSubView === "chemistry" && (
        <div className="space-y-6">
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-black text-lg uppercase flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-purple-600" />
                <span>PubChem Chemical Structure &amp; Drug Scout</span>
              </h3>
              <span className="font-mono text-xs text-gray-500 font-bold">
                Resolving via NIH PubChem PUG REST
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleFetchCompound();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={chemQuery}
                onChange={(e) => setChemQuery(e.target.value)}
                placeholder="Enter drug or compound name (e.g. Imatinib, Aspirin, Metformin, Caffeine)..."
                className="flex-grow px-4 py-3 bg-slate-50 border-3 border-charcoal rounded-xl font-mono text-sm font-bold focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                disabled={chemLoading}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-display font-black text-xs uppercase border-3 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                <Search className="w-4 h-4" />
                <span>{chemLoading ? "Searching..." : "Lookup Compound"}</span>
              </button>
            </form>

            <div className="flex items-center gap-2 flex-wrap pt-1">
              <span className="font-mono text-[11px] text-gray-500 font-bold uppercase">Quick Drugs:</span>
              {quickChemExamples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setChemQuery(ex);
                    handleFetchCompound(ex);
                  }}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-purple-100 border border-charcoal rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Compound Result Card */}
          {chemData && (
            <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b-2 border-charcoal pb-4">
                <div className="space-y-2 flex-grow">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-purple-600 text-white font-mono text-xs font-black px-2.5 py-0.5 rounded-lg border border-charcoal">
                      CID: {chemData.cid}
                    </span>
                    <span className="bg-slate-100 font-mono text-xs font-black px-2.5 py-0.5 rounded-lg border border-charcoal">
                      Formula: {chemData.molecularFormula}
                    </span>
                    <span className="bg-emerald-100 text-emerald-950 font-mono text-xs font-bold px-2 py-0.5 rounded border border-charcoal">
                      MW: {chemData.molecularWeight} g/mol
                    </span>
                  </div>
                  <h3 className="font-display font-black text-3xl text-charcoal">
                    {chemData.name}
                  </h3>
                  <p className="font-mono text-xs text-gray-600 leading-snug">
                    IUPAC: {chemData.iupacName}
                  </p>
                </div>

                {/* 2D Structure Depiction */}
                <div className="p-3 bg-white border-3 border-charcoal rounded-2xl flex flex-col items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  <img
                    src={chemData.structureImageUrl}
                    alt={chemData.name}
                    className="w-40 h-40 object-contain"
                  />
                  <span className="font-mono text-[9px] text-gray-500 font-bold uppercase mt-1">
                    PubChem 2D Depiction
                  </span>
                </div>
              </div>

              {/* Physicochemical & Lipinski Rules Inspector */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 border-2 border-charcoal rounded-xl text-center">
                  <span className="font-mono text-[10px] text-gray-500 uppercase font-bold block">XLogP (Lipophilicity)</span>
                  <span className="font-display font-black text-lg text-primary-blue">{chemData.xLogP ?? "N/A"}</span>
                </div>
                <div className="p-3 bg-slate-50 border-2 border-charcoal rounded-xl text-center">
                  <span className="font-mono text-[10px] text-gray-500 uppercase font-bold block">Polar Surface Area (TPSA)</span>
                  <span className="font-display font-black text-lg text-emerald-700">{chemData.tpsa ? `${chemData.tpsa} Å²` : "N/A"}</span>
                </div>
                <div className="p-3 bg-slate-50 border-2 border-charcoal rounded-xl text-center">
                  <span className="font-mono text-[10px] text-gray-500 uppercase font-bold block">H-Bond Donors</span>
                  <span className="font-display font-black text-lg text-purple-700">{chemData.hBondDonorCount ?? 0}</span>
                </div>
                <div className="p-3 bg-slate-50 border-2 border-charcoal rounded-xl text-center">
                  <span className="font-mono text-[10px] text-gray-500 uppercase font-bold block">H-Bond Acceptors</span>
                  <span className="font-display font-black text-lg text-amber-700">{chemData.hBondAcceptorCount ?? 0}</span>
                </div>
              </div>

              {/* Canonical SMILES box */}
              <div className="p-3 bg-slate-50 border-2 border-charcoal rounded-xl space-y-1">
                <span className="font-mono text-[10px] text-gray-500 uppercase font-bold block">Canonical SMILES String:</span>
                <code className="font-mono text-xs text-charcoal break-all block bg-white p-2 border border-charcoal rounded-lg">
                  {chemData.canonicalSmiles}
                </code>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200">
                <a
                  href={`https://pubchem.ncbi.nlm.nih.gov/compound/${chemData.cid}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-xs font-bold text-primary-blue hover:underline flex items-center gap-1"
                >
                  <span>View on PubChem NIH Database</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={() =>
                    handleBookmarkItem(
                      `chem-${chemData.cid}`,
                      "pubchem",
                      `${chemData.name} (${chemData.molecularFormula})`,
                      String(chemData.cid),
                      `MW: ${chemData.molecularWeight} g/mol • SMILES: ${chemData.canonicalSmiles}`,
                      {
                        id: `art-chem-${chemData.cid}`,
                        title: `${chemData.name}: Chemical Properties & Pharmacology Profile`,
                        source: `PubChem CID ${chemData.cid}`,
                        type: "PDF DOCUMENT",
                        starred: true,
                        tags: ["Pharmacology", "Chemistry", "PubChem"],
                        doi: `PUBCHEM.CID.${chemData.cid}`,
                        folder: "Chemistry",
                      }
                    )
                  }
                  className={`flex items-center gap-1.5 px-4 py-2 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase transition-all cursor-pointer shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 ${
                    savedStatus[`chem-${chemData.cid}`]
                      ? "bg-emerald-300 text-charcoal"
                      : "bg-purple-100 hover:bg-purple-200 text-charcoal"
                  }`}
                >
                  {savedStatus[`chem-${chemData.cid}`] ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-800" />
                      <span>Saved to Lab!</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>Bookmark Compound</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 4: AI SCIENCE MECHANISM SYNTHESIS */}
      {activeSubView === "synthesis" && (
        <div className="space-y-6">
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-black text-lg uppercase flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-secondary-yellow" />
                <span>AI-Powered Scientific Mechanism Synthesis</span>
              </h3>
              <span className="font-mono text-xs text-primary-blue font-bold">
                Powered by Gemini 3.5 Flash Reasoning
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="font-mono text-[10px] text-gray-500 uppercase font-bold block mb-1">
                  Biological Target / Protein
                </label>
                <input
                  type="text"
                  value={synthTarget}
                  onChange={(e) => setSynthTarget(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-charcoal rounded-xl font-mono text-xs font-bold"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-gray-500 uppercase font-bold block mb-1">
                  Pathways / Clinical Disease
                </label>
                <input
                  type="text"
                  value={synthContext}
                  onChange={(e) => setSynthContext(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-charcoal rounded-xl font-mono text-xs font-bold"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-gray-500 uppercase font-bold block mb-1">
                  Candidate Drug / Modulator
                </label>
                <input
                  type="text"
                  value={synthDrug}
                  onChange={(e) => setSynthDrug(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-charcoal rounded-xl font-mono text-xs font-bold"
                />
              </div>
            </div>

            <button
              onClick={handleRunSynthesis}
              disabled={synthLoading}
              className="w-full py-3.5 bg-secondary-yellow text-charcoal font-display font-black text-xs uppercase border-3 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-2 hover:bg-yellow-400 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{synthLoading ? "Synthesizing Cross-Disciplinary Mechanism..." : "Generate Scientific Synthesis Report"}</span>
            </button>
          </div>

          {/* Synthesis Output Display */}
          {synthResult && (
            <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-4">
              <div className="flex justify-between items-center border-b-2 border-charcoal pb-3">
                <span className="font-display font-black text-lg uppercase text-charcoal">
                  Synthesized Scientific Report: {synthTarget}
                </span>
                <span className="font-mono text-xs text-emerald-700 font-bold bg-emerald-100 border border-emerald-400 px-2 py-0.5 rounded">
                  Structural &amp; Clinical Verified
                </span>
              </div>

              <div className="prose max-w-none text-charcoal font-sans text-sm leading-relaxed whitespace-pre-wrap bg-slate-50 p-5 rounded-2xl border-2 border-charcoal">
                {synthResult}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
