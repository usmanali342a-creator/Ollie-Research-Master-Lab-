import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, ChatSession } from "../types";
import { Send, Sparkles, Loader2, BookOpen, Globe, Cpu, FileText, Type, Star, BookMarked, X, ExternalLink, CheckCircle2 } from "lucide-react";

interface ChatTabProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onSendMessage: (
    text: string,
    options?: {
      useSearchGrounding?: boolean;
      modelMode?: "flash" | "pro" | "lite";
      role?: "mentor" | "science" | "methodologist" | "editor" | "synthesizer";
    }
  ) => Promise<void>;
  loading: boolean;
}

export default function ChatTab({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onSendMessage,
  loading,
}: ChatTabProps) {
  const [input, setInput] = useState("");
  const [isHistoryOpen, setIsHistoryOpen] = useState(true);
  const [useSearchGrounding, setUseSearchGrounding] = useState(true);
  const [modelMode, setModelMode] = useState<"flash" | "pro" | "lite">("flash");
  const [role, setRole] = useState<"mentor" | "science" | "methodologist" | "editor" | "synthesizer">("mentor");

  // Modal tools state
  const [activeToolModal, setActiveToolModal] = useState<
    "none" | "summary" | "title-gen" | "title-rate" | "lit-review"
  >("none");

  // Tool Form inputs & results
  const [toolLoading, setToolLoading] = useState(false);

  // Summary Tool
  const [summaryTitle, setSummaryTitle] = useState("");
  const [summaryText, setSummaryText] = useState("");
  const [summaryResult, setSummaryResult] = useState("");

  // Title Generator Tool
  const [titleTopic, setTitleTopic] = useState("");
  const [titleKeywords, setTitleKeywords] = useState("");
  const [generatedTitles, setGeneratedTitles] = useState<
    Array<{ title: string; style: string; predictedImpactScore: number; rationale: string }>
  >([]);

  // Title Rating Tool
  const [rateTitleInput, setRateTitleInput] = useState("");
  const [rateResult, setRateResult] = useState<any>(null);

  // Literature Review Tool
  const [litTopic, setLitTopic] = useState("");
  const [litQuestions, setLitQuestions] = useState("");
  const [litReviewResult, setLitReviewResult] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const chatHistory = activeSession ? activeSession.messages : [];

  const quickPrompts = [
    "Summarize current thesis ideas",
    "Verify academic citation styles",
    "How does recursive logic optimize neural networks?",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendMessage(input.trim(), { useSearchGrounding, modelMode, role });
    setInput("");
  };

  const handleQuickPromptClick = (promptText: string) => {
    if (loading) return;
    onSendMessage(promptText, { useSearchGrounding, modelMode, role });
  };

  // Tool Handler: Summary
  const handleRunSummary = async () => {
    if (!summaryTitle.trim()) return;
    setToolLoading(true);
    try {
      const res = await fetch("/api/quick-summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: summaryTitle, textContent: summaryText }),
      });
      const data = await res.json();
      setSummaryResult(data.summary || "No summary returned.");
    } catch (e: any) {
      setSummaryResult("Failed to generate summary: " + e.message);
    } finally {
      setToolLoading(false);
    }
  };

  // Tool Handler: Title Generator
  const handleRunTitleGenerator = async () => {
    if (!titleTopic.trim()) return;
    setToolLoading(true);
    try {
      const res = await fetch("/api/generate-titles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: titleTopic, keywords: titleKeywords }),
      });
      const data = await res.json();
      setGeneratedTitles(data.titles || []);
    } catch (e: any) {
      console.error(e);
    } finally {
      setToolLoading(false);
    }
  };

  // Tool Handler: Title Rating
  const handleRunTitleRating = async () => {
    if (!rateTitleInput.trim()) return;
    setToolLoading(true);
    try {
      const res = await fetch("/api/rate-title", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: rateTitleInput }),
      });
      const data = await res.json();
      setRateResult(data);
    } catch (e: any) {
      console.error(e);
    } finally {
      setToolLoading(false);
    }
  };

  // Tool Handler: Literature Review
  const handleRunLitReview = async () => {
    if (!litTopic.trim()) return;
    setToolLoading(true);
    try {
      const res = await fetch("/api/literature-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: litTopic, researchQuestions: litQuestions }),
      });
      const data = await res.json();
      setLitReviewResult(data.content || "Failed to generate review.");
    } catch (e: any) {
      setLitReviewResult("Error: " + e.message);
    } finally {
      setToolLoading(false);
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, loading]);

  useEffect(() => {
    if (window.innerWidth < 768) {
      setIsHistoryOpen(false);
    }
  }, []);

  return (
    <div className="flex flex-col h-[720px] bg-white chunky-stroke-4 rounded-2xl overflow-hidden neo-shadow-lg relative">
      {/* Thread Header */}
      <div className="bg-primary-blue p-4 sm:p-5 border-b-4 border-charcoal flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white chunky-stroke-2 rounded-xl flex items-center justify-center rotate-3 relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] select-none shrink-0">
            <span className="material-symbols-outlined text-charcoal text-2xl font-bold">psychology</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-black text-xl text-white uppercase tracking-wide leading-none">
                Ollie Research Companion
              </h3>
              <span className="bg-yellow-300 text-charcoal font-mono text-[9px] font-black px-1.5 py-0.5 rounded border border-charcoal">
                v3.6 AI
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase text-blue-200 font-bold tracking-widest mt-1 block">
              {loading ? "Ollie is typing..." : "SEARCH GROUNDED & GEMINI POWERED"}
            </span>
          </div>
        </div>

        {/* Toolbar: Grounding, Model, History */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Google Search Grounding Toggle */}
          <button
            type="button"
            onClick={() => setUseSearchGrounding(!useSearchGrounding)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 border-2 border-charcoal rounded-xl text-xs font-mono font-bold transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
              useSearchGrounding
                ? "bg-emerald-300 text-charcoal font-black"
                : "bg-slate-100 text-gray-500 hover:bg-slate-200"
            }`}
            title="Toggle Google Search Grounding for live web information"
          >
            <Globe className={`w-3.5 h-3.5 ${useSearchGrounding ? "text-emerald-950 animate-pulse" : "text-gray-400"}`} />
            <span>Search Data: {useSearchGrounding ? "ON" : "OFF"}</span>
          </button>

          {/* Model Selector */}
          <div className="flex items-center bg-white/20 border-2 border-charcoal p-0.5 rounded-xl">
            {(
              [
                { id: "flash", label: "⚡ Flash", title: "gemini-3.5-flash (General Tasks & Google Search Grounding)" },
                { id: "pro", label: "🧠 Pro", title: "gemini-3.1-pro-preview (Complex Tasks & Deep Research)" },
                { id: "lite", label: "🚀 Lite", title: "gemini-3.1-flash-lite (Fast Tasks & Instant Response)" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModelMode(m.id)}
                className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                  modelMode === m.id
                    ? "bg-white text-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] border border-charcoal font-black"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
                title={m.title}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* History Toggle Button */}
          <button
            onClick={() => setIsHistoryOpen(!isHistoryOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 border-2 border-charcoal rounded-xl bg-white text-charcoal font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-slate-100 cursor-pointer active:translate-y-0.5 transition-all ml-auto md:ml-0"
            title="Toggle Chat History Log"
          >
            <span className="material-symbols-outlined text-sm font-bold block">history</span>
            <span className="hidden sm:inline">History</span>
          </button>
        </div>
      </div>

      {/* Chatbot Persona & Role Selection Strip */}
      <div className="bg-slate-100 border-b-2 border-charcoal px-4 py-2 flex items-center justify-between overflow-x-auto gap-3 text-xs shrink-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="material-symbols-outlined text-primary-blue text-sm font-bold">badge</span>
          <span className="font-display font-black text-[11px] uppercase tracking-wider text-charcoal">
            Active Role:
          </span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: "mentor", label: "🎓 Research Mentor", desc: "General scholarly mentorship & thesis architecture" },
            { id: "science", label: "🧬 Science & Bioinformatics", desc: "UniProt, AlphaFold, PubMed & PubChem specialist" },
            { id: "methodologist", label: "🔬 Methodologist", desc: "Statistical rigor, hypothesis testing & controls" },
            { id: "editor", label: "✍️ Journal Editor", desc: "Manuscript review, academic tone & impact" },
            { id: "synthesizer", label: "⚡ Synthesis Scout", desc: "Rapid executive briefing & gap analysis" },
          ].map((r) => {
            const isSelected = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id as any)}
                className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold transition-all border shrink-0 cursor-pointer ${
                  isSelected
                    ? "bg-primary-blue text-white border-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)] font-black"
                    : "bg-white text-charcoal border-gray-300 hover:border-charcoal hover:bg-slate-50"
                }`}
                title={r.desc}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* AI Bot Quick Modules Bar */}
      <div className="bg-amber-100 border-b-2 border-charcoal p-2 px-4 flex items-center justify-between overflow-x-auto gap-2 shrink-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <Sparkles className="w-4 h-4 text-amber-700 font-bold" />
          <span className="font-display font-black text-xs uppercase tracking-wider text-amber-950">
            Quick AI Tools:
          </span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto py-0.5">
          <button
            type="button"
            onClick={() => setActiveToolModal("summary")}
            className="px-2.5 py-1 bg-white hover:bg-yellow-200 text-charcoal border-2 border-charcoal rounded-lg font-display text-xs font-bold uppercase shadow-[1px_1px_0px_0px_var(--charcoal)] flex items-center gap-1 shrink-0 cursor-pointer active:translate-y-0.5 transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            <span>Summary Generator</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveToolModal("title-gen")}
            className="px-2.5 py-1 bg-white hover:bg-yellow-200 text-charcoal border-2 border-charcoal rounded-lg font-display text-xs font-bold uppercase shadow-[1px_1px_0px_0px_var(--charcoal)] flex items-center gap-1 shrink-0 cursor-pointer active:translate-y-0.5 transition-all"
          >
            <Type className="w-3.5 h-3.5 text-emerald-600" />
            <span>Title Generator</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveToolModal("title-rate")}
            className="px-2.5 py-1 bg-white hover:bg-yellow-200 text-charcoal border-2 border-charcoal rounded-lg font-display text-xs font-bold uppercase shadow-[1px_1px_0px_0px_var(--charcoal)] flex items-center gap-1 shrink-0 cursor-pointer active:translate-y-0.5 transition-all"
          >
            <Star className="w-3.5 h-3.5 text-amber-600" />
            <span>Title Rating</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveToolModal("lit-review")}
            className="px-2.5 py-1 bg-white hover:bg-yellow-200 text-charcoal border-2 border-charcoal rounded-lg font-display text-xs font-bold uppercase shadow-[1px_1px_0px_0px_var(--charcoal)] flex items-center gap-1 shrink-0 cursor-pointer active:translate-y-0.5 transition-all"
          >
            <BookMarked className="w-3.5 h-3.5 text-purple-600" />
            <span>Literature Review</span>
          </button>
        </div>
      </div>

      {/* Split screen content */}
      <div className="flex flex-grow overflow-hidden relative">
        {/* Left Sidebar for History Log */}
        {isHistoryOpen && (
          <aside className="w-full md:w-72 bg-slate-50 border-r-4 border-charcoal flex flex-col justify-between shrink-0 h-full z-10 absolute md:relative inset-0 md:inset-auto">
            <div className="p-4 border-b-2 border-charcoal flex justify-between items-center bg-slate-100">
              <span className="font-display font-black text-xs text-charcoal uppercase tracking-widest flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm font-bold">chat_bubble</span>
                Past Sessions
              </span>
              <button
                onClick={() => setIsHistoryOpen(false)}
                className="md:hidden p-1 text-gray-500 hover:text-charcoal cursor-pointer flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-md font-bold">close</span>
              </button>
            </div>

            <div className="p-4 border-b-2 border-charcoal bg-white">
              <button
                onClick={() => {
                  onNewSession();
                  if (window.innerWidth < 768) {
                    setIsHistoryOpen(false);
                  }
                }}
                className="w-full py-2.5 bg-secondary-container hover:bg-secondary-yellow text-charcoal border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-display font-bold uppercase text-xs flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-0.5 transition-all"
              >
                <span className="material-symbols-outlined text-sm font-bold">add</span>
                New Research Chat
              </button>
            </div>

            {/* Past chat session items */}
            <div className="flex-grow overflow-y-auto p-3 space-y-2.5">
              {sessions.map((s) => {
                const isActive = s.id === activeSessionId;
                return (
                  <div
                    key={s.id}
                    onClick={() => {
                      onSelectSession(s.id);
                      if (window.innerWidth < 768) {
                        setIsHistoryOpen(false);
                      }
                    }}
                    className={`group p-3 border-2 rounded-xl flex items-center justify-between gap-2 cursor-pointer transition-all ${
                      isActive
                        ? "bg-primary-blue text-white border-charcoal shadow-[2px_2px_0px_0px_#1b1b1b]"
                        : "bg-white hover:bg-slate-100 text-charcoal border-charcoal shadow-[1px_1px_0px_0px_#1b1b1b]"
                    }`}
                  >
                    <div className="overflow-hidden flex-grow select-none">
                      <div className="font-display font-black text-xs truncate leading-snug">
                        {s.title}
                      </div>
                      <div className={`font-mono text-[9px] uppercase mt-1 leading-none font-bold ${isActive ? "text-blue-200" : "text-gray-400"}`}>
                        {s.timestamp} • {s.messages.length} msgs
                      </div>
                    </div>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(s.id);
                      }}
                      className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity shrink-0 hover:bg-red-50 hover:text-red-600 ${
                        isActive ? "text-white hover:bg-blue-800" : "text-gray-400"
                      }`}
                      title="Delete session"
                    >
                      <span className="material-symbols-outlined text-xs font-bold block">delete</span>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="p-3 border-t-2 border-charcoal bg-white text-center">
              <p className="font-mono text-[9px] uppercase tracking-wider text-gray-400 font-bold">
                Logged to local vault
              </p>
            </div>
          </aside>
        )}

        {/* Right Panel: Chat Thread */}
        <div className="flex-grow flex flex-col justify-between h-full bg-bg-paper relative overflow-hidden">
          {/* Messages Canvas */}
          <div className="flex-grow overflow-y-auto p-6 space-y-6">
            {chatHistory.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 max-w-2xl ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                >
                  {/* Avatar indicator */}
                  <div
                    className={`w-10 h-10 border-2 border-charcoal rounded-xl flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_#1b1b1b] select-none ${
                      isUser ? "bg-secondary-yellow text-charcoal" : "bg-primary-blue text-white"
                    }`}
                  >
                    <span className="material-symbols-outlined text-md font-bold">
                      {isUser ? "face_5" : "smart_toy"}
                    </span>
                  </div>

                  <div className="space-y-3 w-full">
                    <div
                      className={`border-3 border-charcoal p-4 rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-charcoal ${
                        isUser ? "bg-secondary-container" : "bg-white"
                      }`}
                    >
                      <p className="font-sans text-sm md:text-md leading-relaxed whitespace-pre-wrap">
                        {msg.text}
                      </p>

                      {/* Google Search Grounding Sources */}
                      {msg.groundingSources && msg.groundingSources.length > 0 && (
                        <div className="mt-4 pt-3 border-t-2 border-emerald-100 bg-emerald-50/80 rounded-xl p-3 space-y-2 border border-emerald-300">
                          <div className="flex items-center gap-1.5 font-display text-xs font-black uppercase text-emerald-950">
                            <Globe className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                            <span>Google Search Grounding Data Sources ({msg.groundingSources.length})</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {msg.groundingSources.map((source, idx) => (
                              <a
                                key={idx}
                                href={source.uri}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-400 rounded-lg font-sans text-xs font-bold flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(16,185,129,0.3)] transition-all"
                              >
                                <span>{source.title}</span>
                                <ExternalLink className="w-3 h-3 text-emerald-600 shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Papers attachments if model returned any */}
                      {msg.papers && (
                        <div className="mt-4 pt-4 border-t-2 border-slate-100 space-y-3">
                          <p className="font-display text-xs font-black text-gray-500 uppercase tracking-wider">
                            EXTRACTED INDEX REFERENCES
                          </p>
                          {msg.papers.map((paper, idx) => (
                            <div
                              key={idx}
                              className="bg-slate-50 border border-charcoal/20 rounded p-3 flex gap-2 items-start"
                            >
                              <BookOpen className="w-4 h-4 text-primary-blue shrink-0 mt-0.5" />
                              <div>
                                <p className="font-display font-bold text-xs text-charcoal">
                                  {paper.title}
                                </p>
                                <p className="font-sans text-[10px] text-gray-400 mt-0.5">
                                  {paper.author}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between px-2">
                      <p className="font-mono text-[9px] uppercase text-gray-400 font-bold tracking-widest">
                        {msg.timestamp}
                      </p>
                      {msg.modelUsed && (
                        <span className="font-mono text-[8px] uppercase bg-slate-100 text-gray-500 px-1.5 py-0.2 rounded border border-gray-300 font-bold">
                          {msg.modelUsed}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Loading Bubble */}
            {loading && (
              <div className="flex gap-3 max-w-xl mr-auto animate-pulse">
                <div className="w-10 h-10 bg-primary-blue border-2 border-charcoal rounded-xl flex items-center justify-center shrink-0">
                  <Loader2 className="w-5 h-5 text-white animate-spin" />
                </div>
                <div className="border-3 border-charcoal p-4 rounded-2xl bg-white flex items-center gap-2">
                  <span className="font-display text-xs font-bold uppercase tracking-widest text-primary-blue animate-bounce">
                    Ollie is researching & synthesizing...
                  </span>
                </div>
              </div>
            )}

            <div ref={scrollRef} />
          </div>

          {/* Thread Footer input block */}
          <div className="p-4 bg-white border-t-4 border-charcoal shrink-0">
            {chatHistory.length <= 1 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {quickPrompts.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleQuickPromptClick(q)}
                    disabled={loading}
                    className="bg-slate-50 hover:bg-yellow-100 border-2 border-charcoal rounded-xl px-3 py-1.5 text-xs font-bold text-charcoal transition-all cursor-pointer active:scale-95"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex gap-3">
              <input
                className="flex-grow px-5 py-3.5 border-3 border-charcoal rounded-xl font-sans text-sm focus:outline-none focus:ring-0 focus:border-primary-blue bg-slate-50"
                placeholder={`Ask Ollie anything (${useSearchGrounding ? 'Google Search Grounding Active' : 'Offline Vault Mode'})...`}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-6 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] font-display font-bold uppercase text-xs flex items-center gap-1.5 cursor-pointer active:translate-y-1 active:shadow-none transition-all disabled:opacity-50"
              >
                <Send className="w-4 h-4 block" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* QUICK TOOL MODALS */}
      {activeToolModal !== "none" && (
        <div className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[8px_8px_0px_0px_var(--charcoal)] max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b-2 border-charcoal pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h3 className="font-display font-black text-xl text-charcoal uppercase">
                  {activeToolModal === "summary" && "Summary Generator"}
                  {activeToolModal === "title-gen" && "Academic Title Generator"}
                  {activeToolModal === "title-rate" && "Title Rating & Critique"}
                  {activeToolModal === "lit-review" && "Literature Review Generator"}
                </h3>
              </div>
              <button
                onClick={() => setActiveToolModal("none")}
                className="p-1.5 hover:bg-slate-100 rounded-lg border border-charcoal cursor-pointer"
              >
                <X className="w-5 h-5 text-charcoal" />
              </button>
            </div>

            {/* 1. Summary Modal Content */}
            {activeToolModal === "summary" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-display text-xs font-bold uppercase text-charcoal mb-1">
                    Paper Title or Research Subject:
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border-2 border-charcoal rounded-xl text-sm font-sans"
                    placeholder="e.g. Deep Reinforcement Learning in Macroeconomics"
                    value={summaryTitle}
                    onChange={(e) => setSummaryTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-display text-xs font-bold uppercase text-charcoal mb-1">
                    Optional Abstract or Text Excerpt:
                  </label>
                  <textarea
                    rows={3}
                    className="w-full p-3 border-2 border-charcoal rounded-xl text-sm font-sans"
                    placeholder="Paste paper text or key findings here..."
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value)}
                  />
                </div>
                <button
                  onClick={handleRunSummary}
                  disabled={toolLoading || !summaryTitle.trim()}
                  className="px-5 py-2.5 bg-primary-blue hover:bg-blue-600 text-white font-display text-xs font-bold uppercase rounded-xl border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {toolLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                  <span>Generate AI Summary</span>
                </button>

                {summaryResult && (
                  <div className="p-4 bg-yellow-50 border-2 border-charcoal rounded-2xl space-y-2">
                    <h4 className="font-display text-xs font-black uppercase text-amber-900">Summary Result:</h4>
                    <p className="font-sans text-sm whitespace-pre-wrap">{summaryResult}</p>
                  </div>
                )}
              </div>
            )}

            {/* 2. Title Generator Modal Content */}
            {activeToolModal === "title-gen" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-display text-xs font-bold uppercase text-charcoal mb-1">
                    Research Topic or Core Concept:
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border-2 border-charcoal rounded-xl text-sm font-sans"
                    placeholder="e.g. Neural plasticity in accelerated learning"
                    value={titleTopic}
                    onChange={(e) => setTitleTopic(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-display text-xs font-bold uppercase text-charcoal mb-1">
                    Keywords / Domain Focus:
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border-2 border-charcoal rounded-xl text-sm font-sans"
                    placeholder="e.g. Synaptic agility, memory consolidation"
                    value={titleKeywords}
                    onChange={(e) => setTitleKeywords(e.target.value)}
                  />
                </div>
                <button
                  onClick={handleRunTitleGenerator}
                  disabled={toolLoading || !titleTopic.trim()}
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-display text-xs font-bold uppercase rounded-xl border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {toolLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Type className="w-4 h-4" />}
                  <span>Forge 5 Academic Titles</span>
                </button>

                {generatedTitles.length > 0 && (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {generatedTitles.map((item, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border-2 border-charcoal rounded-xl space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[9px] font-black uppercase bg-emerald-100 text-emerald-900 px-1.5 py-0.5 rounded border border-emerald-300">
                            {item.style} • Score: {item.predictedImpactScore}/100
                          </span>
                        </div>
                        <h5 className="font-display font-bold text-sm text-charcoal">{item.title}</h5>
                        <p className="font-sans text-xs text-gray-600">{item.rationale}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 3. Title Rating Modal Content */}
            {activeToolModal === "title-rate" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-display text-xs font-bold uppercase text-charcoal mb-1">
                    Enter Title to Evaluate:
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border-2 border-charcoal rounded-xl text-sm font-sans"
                    placeholder="e.g. Quantifying Neural Plasticity in Accelerated Learning Environments"
                    value={rateTitleInput}
                    onChange={(e) => setRateTitleInput(e.target.value)}
                  />
                </div>
                <button
                  onClick={handleRunTitleRating}
                  disabled={toolLoading || !rateTitleInput.trim()}
                  className="px-5 py-2.5 bg-amber-400 hover:bg-amber-500 text-charcoal font-display text-xs font-bold uppercase rounded-xl border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {toolLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Star className="w-4 h-4" />}
                  <span>Rate & Critique Title</span>
                </button>

                {rateResult && (
                  <div className="p-4 bg-slate-50 border-2 border-charcoal rounded-2xl space-y-3">
                    <div className="flex items-center justify-between border-b border-charcoal/20 pb-2">
                      <span className="font-display font-black text-sm uppercase text-charcoal">Overall Score</span>
                      <span className="font-display font-black text-2xl text-amber-600">{rateResult.overallScore}/100</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 bg-white border border-charcoal rounded-lg">
                        <div className="font-mono text-[9px] uppercase text-gray-500 font-bold">Clarity</div>
                        <div className="font-display font-bold text-sm">{rateResult.clarityScore}</div>
                      </div>
                      <div className="p-2 bg-white border border-charcoal rounded-lg">
                        <div className="font-mono text-[9px] uppercase text-gray-500 font-bold">Impact</div>
                        <div className="font-display font-bold text-sm">{rateResult.impactScore}</div>
                      </div>
                      <div className="p-2 bg-white border border-charcoal rounded-lg">
                        <div className="font-mono text-[9px] uppercase text-gray-500 font-bold">SEO/Keywords</div>
                        <div className="font-display font-bold text-sm">{rateResult.seoScore}</div>
                      </div>
                    </div>
                    <p className="font-sans text-xs text-gray-700 italic">{rateResult.critique}</p>
                    {rateResult.improvedVariations && (
                      <div className="space-y-1">
                        <div className="font-display text-xs font-black uppercase text-emerald-800">Suggested Variations:</div>
                        <ul className="list-disc list-inside text-xs font-sans text-charcoal space-y-1">
                          {rateResult.improvedVariations.map((v: string, i: number) => (
                            <li key={i}>{v}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 4. Literature Review Modal Content */}
            {activeToolModal === "lit-review" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-display text-xs font-bold uppercase text-charcoal mb-1">
                    Literature Review Topic:
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border-2 border-charcoal rounded-xl text-sm font-sans"
                    placeholder="e.g. Ethical Implications of Autonomous Decision Systems in Medicine"
                    value={litTopic}
                    onChange={(e) => setLitTopic(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-display text-xs font-bold uppercase text-charcoal mb-1">
                    Specific Research Questions or Sub-themes:
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border-2 border-charcoal rounded-xl text-sm font-sans"
                    placeholder="e.g. Transparency, accountability, patient consent"
                    value={litQuestions}
                    onChange={(e) => setLitQuestions(e.target.value)}
                  />
                </div>
                <button
                  onClick={handleRunLitReview}
                  disabled={toolLoading || !litTopic.trim()}
                  className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-display text-xs font-bold uppercase rounded-xl border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {toolLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookMarked className="w-4 h-4" />}
                  <span>Generate Complete Literature Review</span>
                </button>

                {litReviewResult && (
                  <div className="p-4 bg-purple-50 border-2 border-charcoal rounded-2xl space-y-2 max-h-72 overflow-y-auto">
                    <h4 className="font-display text-xs font-black uppercase text-purple-900">Generated Review:</h4>
                    <div className="font-sans text-xs whitespace-pre-wrap leading-relaxed text-charcoal">
                      {litReviewResult}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
