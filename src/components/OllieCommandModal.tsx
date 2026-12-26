import React, { useState, useEffect, useRef } from "react";
import VoiceWaveformVisualizer from "./VoiceWaveformVisualizer";
import {
  Mic,
  MicOff,
  Search,
  X,
  Sparkles,
  Compass,
  CheckCircle2,
  Volume2,
  Command,
  ArrowRight,
  Zap,
  BookOpen,
  LayoutDashboard,
  FileText,
  BarChart3,
  Layers,
  Database,
  ShieldAlert,
  Award,
  Palette,
  Sliders,
  HelpCircle
} from "lucide-react";
import OllieLogo from "./OllieLogo";

export interface CommandItem {
  id: string;
  name: string;
  category: "Navigation" | "Analysis" | "Publishing" | "Gamification" | "System";
  description: string;
  phrases: string[];
  tabId?: string;
  action?: string;
  icon: React.ReactNode;
}

interface OllieCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteCommand: (tabId?: string, action?: string) => void;
  onAddXp?: (amount: number) => void;
}

export default function OllieCommandModal({
  isOpen,
  onClose,
  onExecuteCommand,
  onAddXp,
}: OllieCommandModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [isListening, setIsListening] = useState(false);
  const [lastDetectedPhrase, setLastDetectedPhrase] = useState<string | null>(null);
  const [matchedCommandId, setMatchedCommandId] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  const commandsList: CommandItem[] = [
    // Navigation
    {
      id: "cmd-dashboard",
      name: "Dashboard Overview",
      category: "Navigation",
      description: "View stats, scholar levels, current quests, and activity logs.",
      phrases: ["go to dashboard", "dashboard", "open home", "show stats"],
      tabId: "dashboard",
      icon: <LayoutDashboard className="w-5 h-5 text-blue-600" />,
    },
    {
      id: "cmd-scan-paper",
      name: "Scan Paper (PDF Upload)",
      category: "Navigation",
      description: "Upload and scan an academic paper PDF to auto-extract metadata & abstracts.",
      phrases: ["scan paper", "scan pdf", "upload paper", "pdf scan"],
      tabId: "library",
      action: "scan",
      icon: <FileText className="w-5 h-5 text-blue-600" />,
    },
    {
      id: "cmd-library",
      name: "Academic Vault (Library)",
      category: "Navigation",
      description: "Access your stored research papers, starred documents, and notes.",
      phrases: ["open library", "library", "show saved vault", "open papers"],
      tabId: "library",
      icon: <BookOpen className="w-5 h-5 text-amber-600" />,
    },
    {
      id: "cmd-chat",
      name: "Ask Ollie AI Chat",
      category: "Navigation",
      description: "Ask questions, synthesize findings, or converse with Ollie AI.",
      phrases: ["open chat", "ask ollie", "ollie chat", "ai helper"],
      tabId: "chat",
      icon: <Sparkles className="w-5 h-5 text-emerald-600" />,
    },
    {
      id: "cmd-search",
      name: "Academic Search Engine",
      category: "Navigation",
      description: "Query millions of academic journals and peer-reviewed articles.",
      phrases: ["open search", "find papers", "search engine", "academic search"],
      tabId: "search",
      icon: <Search className="w-5 h-5 text-purple-600" />,
    },

    // Analysis
    {
      id: "cmd-topics",
      name: "Topic Generator (Neural Synth)",
      category: "Analysis",
      description: "Explore spark topics, node cloud clusters, and research leads.",
      phrases: ["open topic generator", "open topics", "neural synth", "topic leads"],
      tabId: "topics",
      icon: <Zap className="w-5 h-5 text-yellow-600" />,
    },
    {
      id: "cmd-title-analyzer",
      name: "Title Analyzer (Optimization & Forge)",
      category: "Analysis",
      description: "Score, sharpen, and evaluate paper titles with title rating algorithms.",
      phrases: ["open title analyzer", "forge title", "rate title", "title analyzer"],
      tabId: "title-analyzer",
      icon: <FileText className="w-5 h-5 text-rose-600" />,
    },
    {
      id: "cmd-matrix",
      name: "Variable Matrix (Excel Data)",
      category: "Analysis",
      description: "Review and sync extracted data variables before exporting to Excel.",
      phrases: ["open variable matrix", "open matrix", "excel data", "variable extraction"],
      tabId: "matrix",
      icon: <Layers className="w-5 h-5 text-teal-600" />,
    },
    {
      id: "cmd-correlations",
      name: "Data Correlations & Topic Drift",
      category: "Analysis",
      description: "Inspect scatter plots, dataset legends, and keyword topic drift line graphs.",
      phrases: ["open correlations", "data correlations", "topic drift", "scatter plot"],
      tabId: "correlations",
      icon: <BarChart3 className="w-5 h-5 text-indigo-600" />,
    },
    {
      id: "cmd-infographic",
      name: "Infographic Summary",
      category: "Analysis",
      description: "Visual distillation of literature with saturation gauges and ethics benchmarks.",
      phrases: ["open infographic", "visual summary", "ethics report", "infographic summary"],
      tabId: "infographic",
      icon: <Compass className="w-5 h-5 text-cyan-600" />,
    },
    {
      id: "cmd-vault",
      name: "Deep Learning Vault",
      category: "Analysis",
      description: "Consensus badges, contradiction logs, and structured key notes.",
      phrases: ["open deep learning vault", "insights notes", "consensus vault", "deep vault"],
      tabId: "vault",
      icon: <Database className="w-5 h-5 text-orange-600" />,
    },
    {
      id: "cmd-synthesis",
      name: "Master Synthesis Hub",
      category: "Analysis",
      description: "AI-generated core hypotheses, velocity metrics, and key takeaways.",
      phrases: ["open master synthesis", "synthesis hub", "core hypothesis"],
      tabId: "synthesis",
      icon: <Sparkles className="w-5 h-5 text-purple-600" />,
    },

    // Publishing
    {
      id: "cmd-export",
      name: "Publication & Export Hub",
      category: "Publishing",
      description: "Export PDF, Word, PowerPoint slides, high-DPI images, and ZIP archives.",
      phrases: ["open export hub", "export hub", "download pdf", "export slides"],
      tabId: "export-hub",
      icon: <FileText className="w-5 h-5 text-blue-700" />,
    },
    {
      id: "cmd-bibliography",
      name: "Master Bibliography (Arcanum Archives)",
      category: "Publishing",
      description: "Search verified scrolls, view featured articles, and export RIS citations.",
      phrases: ["open bibliography", "master bibliography", "arcanum archives", "citations list"],
      tabId: "bibliography",
      icon: <BookOpen className="w-5 h-5 text-amber-700" />,
    },
    {
      id: "cmd-cite",
      name: "Cite with Ollie",
      category: "Publishing",
      description: "Format APA/MLA/Chicago citations and export directly to BibTeX.",
      phrases: ["cite with ollie", "generate citations", "open cite", "apa citations"],
      tabId: "cite",
      icon: <FileText className="w-5 h-5 text-emerald-700" />,
    },
    {
      id: "cmd-images",
      name: "Image Studio Generator",
      category: "Publishing",
      description: "Generate custom vector illustrations, diagrams, and figures.",
      phrases: ["open image studio", "generate diagrams", "vector studio", "image lab"],
      tabId: "images",
      icon: <Palette className="w-5 h-5 text-pink-600" />,
    },
    {
      id: "cmd-engines",
      name: "Connected Databases Hub",
      category: "Publishing",
      description: "Manage database engines, view SQL schema logs, and configure APIs.",
      phrases: ["open connected engines", "sql database", "database hub", "engines hub"],
      tabId: "engines",
      icon: <Database className="w-5 h-5 text-slate-700" />,
    },

    // Gamification
    {
      id: "cmd-roadmap",
      name: "Research Roadmap (Scholar Path)",
      category: "Gamification",
      description: "Interactive node map tracking Define Topic, Lit Review, Methodology & Analysis.",
      phrases: ["open roadmap", "scholar path", "research roadmap", "progress map"],
      tabId: "roadmap",
      icon: <Compass className="w-5 h-5 text-green-600" />,
    },
    {
      id: "cmd-quests",
      name: "Objectives & Quests",
      category: "Gamification",
      description: "Complete academic quests, track achievements, and earn XP.",
      phrases: ["open quests", "view objectives", "academic quests", "daily missions"],
      tabId: "quests",
      icon: <Award className="w-5 h-5 text-yellow-600" />,
    },
    {
      id: "cmd-rewards",
      name: "Quest Rewards & Skins",
      category: "Gamification",
      description: "Unlock badges, claim rewards, and collect animated Ollie skins.",
      phrases: ["open rewards", "ollie skins", "claim rewards", "badges collection"],
      tabId: "rewards",
      icon: <Award className="w-5 h-5 text-orange-600" />,
    },
    {
      id: "cmd-customizer",
      name: "Ollie Customizer (Chassis Lab)",
      category: "Gamification",
      description: "Configure Scholar Bot chassis, haptic feedback modules, and equip skins.",
      phrases: ["open customizer", "chassis lab", "customizer", "equip skin"],
      tabId: "customizer",
      icon: <Sliders className="w-5 h-5 text-blue-600" />,
    },
    {
      id: "cmd-profile",
      name: "Scholar Evolution Profile",
      category: "Gamification",
      description: "Manage your scholar profile, configure UI themes, and view stats.",
      phrases: ["open profile", "scholar profile", "settings", "user stats"],
      tabId: "profile",
      icon: <Sliders className="w-5 h-5 text-purple-600" />,
    },

    // System
    {
      id: "cmd-show-commands",
      name: "Open Voice Cheat Sheet",
      category: "System",
      description: "Show this Ollie Command modal with all available voice navigation paths.",
      phrases: ["show commands", "ollie commands", "voice cheat sheet", "help commands", "voice directory"],
      action: "show-commands",
      icon: <Command className="w-5 h-5 text-rose-600" />,
    },
    {
      id: "cmd-focus",
      name: "Toggle Focus Mode",
      category: "System",
      description: "Toggle zero-distraction view and hide/show navigation sidebar.",
      phrases: ["toggle focus mode", "focus mode", "zen view", "toggle sidebar"],
      action: "toggle-focus",
      icon: <ShieldAlert className="w-5 h-5 text-charcoal" />,
    },
    {
      id: "cmd-theme",
      name: "Toggle UI Theme",
      category: "System",
      description: "Toggle between Classic Light and Midnight Dark visual modes.",
      phrases: ["toggle theme", "midnight mode", "light mode", "dark mode"],
      action: "toggle-theme",
      icon: <Palette className="w-5 h-5 text-amber-500" />,
    },
    {
      id: "cmd-clear",
      name: "Clear Search Query",
      category: "System",
      description: "Clear the current active query string in the global search bar.",
      phrases: ["clear search", "clear query", "reset search"],
      action: "clear-search",
      icon: <X className="w-5 h-5 text-red-500" />,
    },
  ];

  const categories = ["All", "Navigation", "Analysis", "Publishing", "Gamification", "System"];

  const filteredCommands = commandsList.filter((cmd) => {
    const matchesCategory = selectedCategory === "All" || cmd.category === selectedCategory;
    const matchesSearch =
      cmd.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cmd.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cmd.phrases.some((p) => p.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleTestCommand = (cmd: CommandItem) => {
    setMatchedCommandId(cmd.id);
    if (onAddXp) onAddXp(15);
    setTimeout(() => {
      onExecuteCommand(cmd.tabId, cmd.action);
      onClose();
    }, 400);
  };

  // Web Speech API for live modal voice testing
  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setVoiceError("Web Speech API is not supported in this browser.");
      return;
    }

    try {
      setVoiceError(null);
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }

        const lower = transcript.toLowerCase().trim();
        setLastDetectedPhrase(lower);

        // Check against commands
        const found = commandsList.find((cmd) =>
          cmd.phrases.some((p) => lower.includes(p.toLowerCase()))
        );

        if (found) {
          setMatchedCommandId(found.id);
          if (recognitionRef.current) {
            try {
              recognitionRef.current.stop();
            } catch (e) {}
          }
          setIsListening(false);
          if (onAddXp) onAddXp(25);
          setTimeout(() => {
            onExecuteCommand(found.tabId, found.action);
            onClose();
          }, 600);
        }
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error !== "no-speech") {
          setVoiceError(`Mic error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      setIsListening(false);
      setVoiceError("Failed to access microphone.");
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-charcoal/70 backdrop-blur-md z-[200] flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-white border-4 border-charcoal rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        {/* Modal Header */}
        <div className="bg-primary-blue p-5 border-b-4 border-charcoal flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white border-3 border-charcoal rounded-2xl flex items-center justify-center rotate-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] shrink-0">
              <OllieLogo size={32} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-black text-xl sm:text-2xl uppercase tracking-wide">
                  Ollie Voice Command Directory
                </h2>
                <span className="bg-yellow-300 text-charcoal font-mono text-[10px] font-black px-2 py-0.5 rounded border border-charcoal uppercase">
                  Live Voice Navigation
                </span>
              </div>
              <p className="font-mono text-xs text-blue-100 font-semibold mt-0.5">
                Speak any phrase below to instantly navigate or trigger app actions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {/* Live Mic Test Button */}
            <button
              onClick={toggleListening}
              className={`px-3.5 py-2 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase flex items-center gap-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer ${
                isListening
                  ? "bg-red-500 text-white animate-pulse"
                  : "bg-emerald-300 text-charcoal hover:bg-emerald-400"
              }`}
              title="Test microphone voice recognition live"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-charcoal" />}
              <span>{isListening ? "Listening..." : "Live Voice Test"}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 bg-white/20 hover:bg-white/30 border-2 border-white rounded-xl text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Voice Feedback Banner */}
        {isListening && (
          <div className="bg-emerald-100 border-b-3 border-charcoal p-3 px-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-3 h-3 bg-emerald-600 rounded-full animate-ping shrink-0" />
              <span className="font-mono text-xs font-black text-emerald-950 uppercase shrink-0">
                Ollie is listening for your command:
              </span>
              <span className="font-sans text-xs font-bold text-emerald-800 italic truncate">
                "{lastDetectedPhrase || "Say e.g. 'Go to Dashboard' or 'Open Matrix'..."}"
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <VoiceWaveformVisualizer isListening={isListening} barCount={16} showDetails={true} />
            </div>
          </div>
        )}

        {voiceError && (
          <div className="bg-red-100 border-b-3 border-charcoal p-3 px-6 text-red-900 font-mono text-xs font-bold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-600" />
            <span>{voiceError}</span>
          </div>
        )}

        {/* Filter Toolbar & Search */}
        <div className="p-4 bg-slate-50 border-b-3 border-charcoal space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Bar */}
            <div className="relative flex-grow max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search commands (e.g. 'Matrix', 'PDF', 'Focus')..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border-2 border-charcoal rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-primary-blue shadow-[1px_1px_0px_0px_var(--charcoal)]"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-charcoal"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Trigger Hint */}
            <div className="p-2 px-3 bg-yellow-100 border-2 border-charcoal rounded-xl flex items-center gap-1.5 shrink-0">
              <Command className="w-3.5 h-3.5 text-amber-800" />
              <span className="font-mono text-[10px] font-black text-amber-950 uppercase">
                Trigger Phrase: "Ollie Commands" or "Show Commands"
              </span>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_var(--charcoal)]"
                      : "bg-white hover:bg-slate-200 text-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cheat Sheet Grid */}
        <div className="flex-grow overflow-y-auto p-4 sm:p-6 bg-bg-paper grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCommands.length === 0 ? (
            <div className="col-span-full py-12 text-center space-y-3">
              <HelpCircle className="w-10 h-10 text-gray-400 mx-auto" />
              <p className="font-display font-bold text-sm text-gray-600 uppercase">
                No matching voice commands found
              </p>
              <p className="font-sans text-xs text-gray-400">
                Try searching for a different keyword or select another category above.
              </p>
            </div>
          ) : (
            filteredCommands.map((cmd) => {
              const isMatched = matchedCommandId === cmd.id;
              return (
                <div
                  key={cmd.id}
                  className={`border-3 border-charcoal rounded-2xl p-4 flex flex-col justify-between transition-all ${
                    isMatched
                      ? "bg-emerald-100 shadow-[4px_4px_0px_0px_var(--charcoal)] ring-4 ring-emerald-500 scale-[1.02]"
                      : "bg-white hover:bg-slate-50 shadow-[3px_3px_0px_0px_var(--charcoal)]"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-slate-100 border-2 border-charcoal rounded-xl shadow-[1px_1px_0px_0px_var(--charcoal)]">
                          {cmd.icon}
                        </div>
                        <div>
                          <h4 className="font-display font-black text-sm text-charcoal leading-tight">
                            {cmd.name}
                          </h4>
                          <span className="font-mono text-[9px] font-black uppercase text-gray-500">
                            {cmd.category}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleTestCommand(cmd)}
                        className="px-2.5 py-1 bg-amber-300 hover:bg-amber-400 text-charcoal border-2 border-charcoal rounded-lg font-display text-[10px] font-black uppercase shadow-[1px_1px_0px_0px_var(--charcoal)] flex items-center gap-1 cursor-pointer active:translate-y-0.5 transition-all shrink-0"
                      >
                        <span>Test</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="font-sans text-xs text-gray-600 font-medium leading-relaxed">
                      {cmd.description}
                    </p>
                  </div>

                  {/* Voice Triggers List */}
                  <div className="mt-3 pt-3 border-t-2 border-slate-100 space-y-1.5">
                    <span className="font-mono text-[9px] font-black text-gray-400 uppercase tracking-wider block">
                      Recognized Voice Triggers:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {cmd.phrases.map((phrase, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-slate-100 hover:bg-yellow-200 border border-charcoal rounded-md font-mono text-[10px] font-bold text-charcoal cursor-pointer transition-colors"
                          onClick={() => handleTestCommand(cmd)}
                          title="Click to trigger this command"
                        >
                          "{phrase}"
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t-4 border-charcoal flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-gray-600">
            <Volume2 className="w-4 h-4 text-primary-blue shrink-0" />
            <span>Say any phrase aloud anywhere in the app to activate hands-free navigation.</span>
          </div>

          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-charcoal text-white font-display text-xs font-black uppercase rounded-xl border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-slate-800 cursor-pointer active:translate-y-0.5 transition-all"
          >
            Close Cheat Sheet
          </button>
        </div>
      </div>
    </div>
  );
}
