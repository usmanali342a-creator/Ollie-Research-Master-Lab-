import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { initialArticles, initialChat, fetchTrendingTopics } from "./data";
import { Article, ChatMessage, GeneratedImage, ChatSession, TrendingTopic } from "./types";
import DashboardTab from "./components/DashboardTab";
import TopicGeneratorTab from "./components/TopicGeneratorTab";
import TitleAnalyzerTab from "./components/TitleAnalyzerTab";
import RoadmapTab from "./components/RoadmapTab";
import TopicAnalysisTab from "./components/TopicAnalysisTab";
import VariableMatrixTab from "./components/VariableMatrixTab";
import ExportHubTab from "./components/ExportHubTab";
import InfographicSummaryTab from "./components/InfographicSummaryTab";
import DataCorrelationsTab from "./components/DataCorrelationsTab";
import DeepLearningVaultTab from "./components/DeepLearningVaultTab";
import MasterSynthesisTab from "./components/MasterSynthesisTab";
import MasterBibliographyTab from "./components/MasterBibliographyTab";
import SearchTab from "./components/SearchTab";
import LibraryTab from "./components/LibraryTab";
import ImageLabTab from "./components/ImageLabTab";
import ConnectedEnginesTab from "./components/ConnectedEnginesTab";
import CiteTab from "./components/CiteTab";
import ScienceLabTab from "./components/ScienceLabTab";
import QuestsTab from "./components/QuestsTab";
import ProfileTab from "./components/ProfileTab";
import AuthPortalModal, { AuthScreenType } from "./components/AuthPortalModal";
import { useAuth } from "./context/AuthContext";
import ChatTab from "./components/ChatTab";
import RewardsTab from "./components/RewardsTab";
import OllieCustomizerTab from "./components/OllieCustomizerTab";
import DailyStreakToast from "./components/DailyStreakToast";
import KeyboardShortcutManager from "./components/KeyboardShortcutManager";
import { Menu, X, Sun, Moon, HelpCircle, Mic, MicOff, Volume2, User, Lock, Sparkles, LogIn, Bot, CheckCircle2, Download, Dna, Keyboard } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { applyTheme } from "./themes";
import { useBroadcastSync } from "./lib/useBroadcastSync";
import CrossTabSyncBar from "./components/CrossTabSyncBar";
import OllieLogo from "./components/OllieLogo";
import OllieAssistant from "./components/OllieAssistant";
import OllieCommandModal from "./components/OllieCommandModal";
import VoiceWaveformVisualizer from "./components/VoiceWaveformVisualizer";
import { getMatchExplanation, calculateArticleRelevance } from "./lib/searchHelper";
import { getArticlePreview } from "./lib/articlePreviewHelper";
import {
  testFirestoreConnection,
  saveArticleToFirestore,
  removeArticleFromFirestore,
  subscribeToUserArticles,
  saveChatSessionToFirestore,
  removeChatSessionFromFirestore,
  subscribeToUserChatSessions,
} from "./lib/firebaseService";

const appFeatures = [
  { name: "Dashboard Overview", description: "View your stats, scholar levels, current quests, and activity logs", tabId: "dashboard", keywords: ["home", "stats", "overview", "level", "dashboard"] },
  { name: "Topic Generator (Neural Synth)", description: "Explore spark topics, node cloud clusters, and impact trends", tabId: "topics", keywords: ["topic", "generator", "synth", "spark", "nodes", "leads", "ideas"] },
  { name: "Title Analyzer (Optimization & Forge)", description: "Score, sharpen, and optimize paper titles with specimen dish & forge", tabId: "title-analyzer", keywords: ["title", "analyzer", "forge", "petri", "blade", "sharpen", "score"] },
  { name: "Research Roadmap (Scholar Path)", description: "Game map tracking Define Topic, Lit Review, Methodology & Analysis", tabId: "roadmap", keywords: ["roadmap", "path", "nodes", "map", "progress", "stages"] },
  { name: "Quest Topic Analysis", description: "Impact analysis, active quest targets, and loot box deployment", tabId: "topic-analysis", keywords: ["quest", "analysis", "loot", "deploy", "impact"] },
  { name: "Variable Matrix (Data Extraction & Excel)", description: "Review and sync extracted data points before finalizing Excel structure", tabId: "matrix", keywords: ["variable", "matrix", "excel", "data", "extraction", "csv", "xlsx"] },
  { name: "Publication & Export Hub", description: "Export PDF, Word, PowerPoint slides, high-DPI images, and ZIP archives", tabId: "export-hub", keywords: ["export", "hub", "pdf", "word", "slides", "powerpoint", "download"] },
  { name: "Infographic Summary (Global AI Ethics)", description: "Visual distillation of literature with saturation gauges, map density, and benchmarks", tabId: "infographic", keywords: ["infographic", "summary", "report", "ethics", "density", "map", "benchmarks"] },
  { name: "Data Correlations (Graphical Analysis)", description: "Interactive scatter plot distribution, paper dataset legend, and keyword frequency", tabId: "correlations", keywords: ["correlations", "scatter", "distribution", "datasets", "graphical", "chart"] },
  { name: "Deep Learning Vault (Key Notes & Insights)", description: "Consensus badges, contradictions, insight boxes, and source breakdown", tabId: "vault", keywords: ["vault", "notes", "consensus", "contradiction", "insight", "learning"] },
  { name: "Master Synthesis Hub", description: "AI-generated core hypothesis, velocity metrics, cross-references, and takeaways", tabId: "synthesis", keywords: ["synthesis", "master", "hypothesis", "takeaways", "velocity"] },
  { name: "Master Bibliography (Encyclopedia Arcanum)", description: "Search verified scrolls, view featured articles, gain XP, and export RIS", tabId: "bibliography", keywords: ["bibliography", "archive", "scrolls", "citation", "ris", "arcanum"] },
  { name: "Academic Search Engine", description: "Query millions of academic journals and peer-reviewed articles", tabId: "search", keywords: ["find papers", "semantic", "scholar", "articles", "query"] },
  { name: "Academic Vault (Library)", description: "Organize, star, read, and delete your collected research documents", tabId: "library", keywords: ["library", "vault", "pdf", "notes", "documents", "articles", "stored"] },
  { name: "Science Intelligence Lab", description: "AlphaFold 3D protein structures, NCBI PubMed literature, PubChem pharmacology & AI synthesis", tabId: "science", keywords: ["science", "alphafold", "protein", "pubmed", "genomics", "pubchem", "biology", "dna"] },
  { name: "Ask Ollie (AI Research Chat)", description: "Have a conversation, ask questions, or summarize documents with Ollie", tabId: "chat", keywords: ["ollie", "chat", "bot", "ai", "ask", "prompt", "conversation", "helper"] },
  { name: "Image Studio Generator", description: "Generate custom SVG vector illustrations, diagrams, or diagrams for papers", tabId: "images", keywords: ["image", "studio", "diagram", "vector", "generate", "svg", "diagrams"] },
  { name: "Connected Databases Hub", description: "Manage database engines, view SQL schema logs, and configure integrations", tabId: "engines", keywords: ["database", "hub", "sql", "postgres", "engines", "schema", "tables"] },
  { name: "Cite with Ollie", description: "Standardize citations in APA/MLA/Chicago format and export to BibTeX", tabId: "cite", keywords: ["citation", "cite", "bibliography", "apa", "mla", "bibtex"] },
  { name: "Objectives & Quests", description: "Complete academic quests, track achievements, and earn experience points", tabId: "quests", keywords: ["quests", "objectives", "xp", "tasks", "level", "achievements"] },
  { name: "Quest Rewards & Ollie Skins", description: "Collect badges, unlock animated Ollie skins, and claim mission rewards", tabId: "rewards", keywords: ["rewards", "skins", "badges", "collection", "xp", "reward", "ollie skins"] },
  { name: "Ollie Customizer (Lab Module 02)", description: "Configure Scholar Bot chassis, haptic feedback modules, and equip skins", tabId: "customizer", keywords: ["customizer", "ollie", "chassis", "skin", "stealth", "golden", "cosmic", "cyber", "haptics", "lab module 02"] },
  { name: "Scholar Evolution Profile", description: "Manage your profile, configure UI themes, and view evolutionary stats", tabId: "profile", keywords: ["profile", "settings", "theme", "evolution"] },
  { name: "Switch UI Theme", description: "Toggle between Classic Light and Midnight Dark visual modes", action: "theme", keywords: ["theme", "dark", "light", "midnight", "classic"] },
  { name: "Toggle Focus Mode", description: "Toggle zero-distraction view and hide the navigation sidebar", action: "focus", keywords: ["focus", "fullscreen", "minimize", "distraction"] },
  { name: "Minimize Side Drawer", description: "Collapse or minimize side drawer for full interface view", action: "minimize-sidebar", keywords: ["sidebar", "drawer", "minimize", "collapse", "expand", "rail"] },
];

const tagContainerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.035,
      delayChildren: 0.02,
    },
  },
};

const tagItemVariants = {
  hidden: { opacity: 0, y: 8, scale: 0.88 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 450,
      damping: 24,
    },
  },
};

const dropdownListContainerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

const dropdownListItemVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 420,
      damping: 25,
    },
  },
};

// Custom hook to persist current chat messages in the active session to local storage every 5 seconds
function usePersistChatSession(activeSessionId: string, sessions: ChatSession[]) {
  useEffect(() => {
    const interval = setInterval(() => {
      const activeSession = sessions.find((s) => s.id === activeSessionId);
      if (activeSession) {
        // Persist specific active session messages
        localStorage.setItem(
          `ollie-active-messages-${activeSessionId}`,
          JSON.stringify(activeSession.messages)
        );
        // Also update the full session list backup in local storage
        localStorage.setItem("ollie-chat-sessions", JSON.stringify(sessions));
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [activeSessionId, sessions]);
}

export default function App() {
  const { user, userProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [selectedTopicArea, setSelectedTopicArea] = useState<string>("Neural Interfaces & AI Architecture");
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  
  // Multi-session chat history states
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem("ollie-chat-sessions");
    let loadedSessions: ChatSession[] = [];
    if (saved) {
      try {
        loadedSessions = JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    
    if (!loadedSessions || loadedSessions.length === 0) {
      loadedSessions = [
        {
          id: "session-default",
          title: "Initial Academic Guide",
          messages: initialChat,
          timestamp: "10:40 AM",
        }
      ];
    }

    // Load any more recent individual session message backups
    return loadedSessions.map((s) => {
      const specificBackup = localStorage.getItem(`ollie-active-messages-${s.id}`);
      if (specificBackup) {
        try {
          const parsedMsgs = JSON.parse(specificBackup);
          if (Array.isArray(parsedMsgs) && parsedMsgs.length > 0) {
            return { ...s, messages: parsedMsgs };
          }
        } catch (e) {}
      }
      return s;
    });
  });
  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    const savedId = localStorage.getItem("ollie-active-session-id");
    return savedId || "session-default";
  });

  // Call the 5-second interval persistence hook
  usePersistChatSession(activeSessionId, sessions);

  // Global search bar states
  const [globalSearch, setGlobalSearch] = useState<string>("");
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isHelpTooltipOpen, setIsHelpTooltipOpen] = useState<boolean>(false);
  const [isCommandModalOpen, setIsCommandModalOpen] = useState<boolean>(false);

  // Global custom event listener for Ollie Commands Modal
  useEffect(() => {
    const handleOpenCommands = () => setIsCommandModalOpen(true);
    window.addEventListener("open-ollie-commands", handleOpenCommands);
    return () => window.removeEventListener("open-ollie-commands", handleOpenCommands);
  }, []);

  // SpeechRecognition Voice Search setup
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const pressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const SpeechRecognitionAPI =
      typeof window !== "undefined" &&
      ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

    if (!SpeechRecognitionAPI) return;

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let currentTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      if (currentTranscript.trim()) {
        const text = currentTranscript.trim();
        const lower = text.toLowerCase();

        // Direct hands-free voice command shortcuts
        if (
          lower.includes("show commands") ||
          lower.includes("ollie commands") ||
          lower.includes("voice commands") ||
          lower.includes("voice cheat sheet") ||
          lower.includes("help commands") ||
          lower.includes("command directory") ||
          lower.includes("cheat sheet")
        ) {
          setIsCommandModalOpen(true);
          return;
        } else if (lower.includes("go to dashboard") || lower === "dashboard") {
          setActiveTab("dashboard");
        } else if (lower.includes("open library") || lower === "library") {
          setActiveTab("library");
        } else if (lower.includes("open chat") || lower.includes("ask ollie")) {
          setActiveTab("chat");
        } else if (lower.includes("open topics") || lower.includes("topic generator")) {
          setActiveTab("topics");
        } else if (lower.includes("open matrix") || lower.includes("variable matrix")) {
          setActiveTab("matrix");
        } else if (lower.includes("toggle focus") || lower.includes("focus mode")) {
          handleToggleFocusMode();
        } else if (lower.includes("clear search") || lower === "clear") {
          setGlobalSearch("");
          return;
        }

        setGlobalSearch(text);
        setIsSearchFocused(true);
        setIsTyping(true);
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        typingTimerRef.current = setTimeout(() => setIsTyping(false), 800);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      setIsListening(false);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setSpeechError("Microphone permission denied. Please allow microphone access.");
      } else if (event.error !== "no-speech") {
        setSpeechError(`Voice error: ${event.error}`);
      }
      setTimeout(() => setSpeechError(null), 4000);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  const handleSpeakPressStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const SpeechRecognitionAPI =
      typeof window !== "undefined" &&
      ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

    if (!SpeechRecognitionAPI) {
      setSpeechError("Voice search is not supported in this browser.");
      setTimeout(() => setSpeechError(null), 4000);
      return;
    }

    setSpeechError(null);
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (err) {}
      }
      setIsListening(false);
      return;
    }

    pressTimerRef.current = Date.now();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setIsSearchFocused(true);
      } catch (err) {
        try {
          recognitionRef.current.stop();
          setTimeout(() => {
            recognitionRef.current.start();
            setIsListening(true);
            setIsSearchFocused(true);
          }, 100);
        } catch (e) {}
      }
    }
  };

  const handleSpeakPressEnd = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!pressTimerRef.current) return;
    const holdDuration = Date.now() - pressTimerRef.current;
    pressTimerRef.current = null;

    if (holdDuration > 350) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (err) {}
      }
      setIsListening(false);
    }
  };
  const [librarySearchFilter, setLibrarySearchFilter] = useState<string>("");
  const [hoveredArticleId, setHoveredArticleId] = useState<string | null>(null);
  const [matchTooltipArticleId, setMatchTooltipArticleId] = useState<string | null>(null);
  const [equippedSkin, setEquippedSkin] = useState<string>(() => {
    return localStorage.getItem("ollie-equipped-skin") || "stealth";
  });

  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("ollie-recent-searches");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [isTrendingLoading, setIsTrendingLoading] = useState<boolean>(false);

  useEffect(() => {
    setIsTrendingLoading(true);
    fetchTrendingTopics()
      .then((data) => {
        setTrendingTopics(data);
      })
      .catch((err) => {
        console.error("Failed to fetch trending research topics", err);
      })
      .finally(() => {
        setIsTrendingLoading(false);
      });
  }, []);

  const handleSaveSuccessfulSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 5);
      localStorage.setItem("ollie-recent-searches", JSON.stringify(updated));
      return updated;
    });
  };

  const filteredFeatures = appFeatures.filter((f) => {
    const query = globalSearch.toLowerCase();
    return (
      f.name.toLowerCase().includes(query) ||
      f.description.toLowerCase().includes(query) ||
      f.keywords.some((k) => k.toLowerCase().includes(query))
    );
  });

  const filteredArticles = articles
    .map((a) => ({
      article: a,
      relevance: calculateArticleRelevance(a, globalSearch),
    }))
    .filter(({ article, relevance }) => {
      const query = globalSearch.trim().toLowerCase();
      if (!query) return true;
      return (
        relevance.score > 0 ||
        article.title.toLowerCase().includes(query) ||
        article.source.toLowerCase().includes(query) ||
        article.type.toLowerCase().includes(query) ||
        (article.tags && article.tags.some((t) => t.toLowerCase().includes(query)))
      );
    })
    .sort((a, b) => b.relevance.score - a.relevance.score)
    .map(({ article }) => article);

  const [articleSortBy, setArticleSortBy] = useState<"relevance" | "date" | "alphabetical">("relevance");
  const [searchSelectedIndex, setSearchSelectedIndex] = useState<number>(-1);

  // Sorted list of articles for the search dropdown right column
  const dropdownSortedArticles = useMemo(() => {
    const baseList = globalSearch.trim().length > 0 ? filteredArticles : articles;
    return [...baseList].sort((a, b) => {
      if (articleSortBy === "alphabetical") {
        return a.title.localeCompare(b.title);
      }
      if (articleSortBy === "date") {
        const dateA = a.dateAdded ? new Date(a.dateAdded).getTime() : 0;
        const dateB = b.dateAdded ? new Date(b.dateAdded).getTime() : 0;
        return dateB - dateA;
      }
      // "relevance"
      if (globalSearch.trim().length > 0) {
        const scoreA = calculateArticleRelevance(a, globalSearch).score;
        const scoreB = calculateArticleRelevance(b, globalSearch).score;
        return scoreB - scoreA;
      }
      // default fallback
      const dateA = a.dateAdded ? new Date(a.dateAdded).getTime() : 0;
      const dateB = b.dateAdded ? new Date(b.dateAdded).getTime() : 0;
      return dateB - dateA;
    });
  }, [articles, filteredArticles, globalSearch, articleSortBy]);

  // Unified list of navigable items in the search dropdown (Feature results then Article results)
  const dropdownNavigableItems = useMemo(() => {
    const items: Array<
      | { type: "feature"; feature: typeof filteredFeatures[0] }
      | { type: "article"; article: typeof dropdownSortedArticles[0] }
    > = [];

    if (globalSearch.trim().length > 0) {
      filteredFeatures.forEach((feat) => {
        items.push({ type: "feature", feature: feat });
      });
    }

    dropdownSortedArticles.slice(0, 6).forEach((art) => {
      items.push({ type: "article", article: art });
    });

    return items;
  }, [globalSearch, filteredFeatures, dropdownSortedArticles]);

  const executeNavigableItem = (item: typeof dropdownNavigableItems[0]) => {
    if (item.type === "feature") {
      const feat = item.feature;
      if (globalSearch.trim()) {
        handleSaveSuccessfulSearch(globalSearch);
      }
      if (feat.tabId) {
        setActiveTab(feat.tabId);
      } else if (feat.action === "theme") {
        toggleTheme();
      } else if (feat.action === "focus") {
        handleToggleFocusMode();
      } else if (feat.action === "minimize-sidebar") {
        setIsSidebarMinimized((prev) => !prev);
      }
      setGlobalSearch("");
      setSearchSelectedIndex(-1);
      setIsSearchFocused(false);
    } else if (item.type === "article") {
      const art = item.article;
      if (globalSearch.trim()) {
        handleSaveSuccessfulSearch(globalSearch);
      }
      setLibrarySearchFilter(art.title);
      setActiveTab("library");
      setGlobalSearch("");
      setSearchSelectedIndex(-1);
      setIsSearchFocused(false);
    }
  };

  // Reset search selection index when search query changes
  useEffect(() => {
    setSearchSelectedIndex(-1);
  }, [globalSearch]);

  // Scroll active search item into view
  useEffect(() => {
    if (searchSelectedIndex >= 0) {
      const el = document.getElementById(`search-nav-item-${searchSelectedIndex}`);
      if (el) {
        el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }
  }, [searchSelectedIndex]);

  // Dynamic predictive research tags derived in real-time from existing library articles
  const libraryResearchTags = useMemo(() => {
    const tagMap: Record<string, { tag: string; count: number; category: string; articleTitles: string[] }> = {};

    articles.forEach((art) => {
      // 1. Direct Tags
      if (art.tags && Array.isArray(art.tags)) {
        art.tags.forEach((t) => {
          const clean = t.trim();
          if (!clean) return;
          const key = clean.toLowerCase();
          if (!tagMap[key]) {
            tagMap[key] = { tag: clean, count: 0, category: "Tag", articleTitles: [] };
          }
          tagMap[key].count += 1;
          if (!tagMap[key].articleTitles.includes(art.title)) {
            tagMap[key].articleTitles.push(art.title);
          }
        });
      }

      // 2. Folder as research domain
      if (art.folder) {
        const clean = art.folder.trim();
        if (clean) {
          const key = clean.toLowerCase();
          if (!tagMap[key]) {
            tagMap[key] = { tag: clean, count: 0, category: "Vault Folder", articleTitles: [] };
          }
          tagMap[key].count += 1;
          if (!tagMap[key].articleTitles.includes(art.title)) {
            tagMap[key].articleTitles.push(art.title);
          }
        }
      }

      // 3. Document Format/Type
      if (art.type) {
        const clean = art.type.trim();
        if (clean) {
          const key = clean.toLowerCase();
          if (!tagMap[key]) {
            tagMap[key] = { tag: clean, count: 0, category: "Format", articleTitles: [] };
          }
          tagMap[key].count += 1;
          if (!tagMap[key].articleTitles.includes(art.title)) {
            tagMap[key].articleTitles.push(art.title);
          }
        }
      }

      // 4. Keywords extracted from Title
      const titleWords = art.title.split(/\s+/).map((w) => w.replace(/[^a-zA-Z0-9]/g, "")).filter((w) => w.length > 3);
      const stopWords = ["with", "from", "that", "this", "have", "been", "under", "about", "guide", "note", "notes", "initial", "draft", "understanding"];
      titleWords.forEach((word) => {
        if (stopWords.includes(word.toLowerCase())) return;
        const key = word.toLowerCase();
        const capitalized = word.charAt(0).toUpperCase() + word.slice(1);
        if (!tagMap[key]) {
          tagMap[key] = { tag: capitalized, count: 0, category: "Keyword", articleTitles: [] };
        }
        tagMap[key].count += 1;
        if (!tagMap[key].articleTitles.includes(art.title)) {
          tagMap[key].articleTitles.push(art.title);
        }
      });
    });

    return Object.values(tagMap).sort((a, b) => b.count - a.count);
  }, [articles]);

  // Real-time predictive tag suggestions filtering based on user input in #global-search-input
  const predictiveSearchTags = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    if (!query) return libraryResearchTags.slice(0, 10);
    return libraryResearchTags.filter((t) =>
      t.tag.toLowerCase().includes(query) ||
      t.category.toLowerCase().includes(query) ||
      t.articleTitles.some((title) => title.toLowerCase().includes(query))
    ).slice(0, 10);
  }, [globalSearch, libraryResearchTags]);

  // Autocomplete suggestion for current query based on top frequent research tag
  const autocompleteSuggestion = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    if (!query) return null;
    // Find top tag starting with query
    const startsWith = libraryResearchTags.find((t) => t.tag.toLowerCase().startsWith(query));
    if (startsWith) return startsWith.tag;
    // Fallback to top tag containing query
    const contains = libraryResearchTags.find((t) => t.tag.toLowerCase().includes(query));
    if (contains) return contains.tag;
    return null;
  }, [globalSearch, libraryResearchTags]);

  const [xp, setXp] = useState<number>(14500);
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authInitialScreen, setAuthInitialScreen] = useState<AuthScreenType>("JOIN_LAB");
  const [scannedArticleResult, setScannedArticleResult] = useState<Article | null>(null);

  const [currentThemeId, setCurrentThemeId] = useState<string>(() => {
    return localStorage.getItem("ollie-theme") || "classic";
  });

  const [isFocusMode, setIsFocusMode] = useState<boolean>(() => {
    return localStorage.getItem("ollie-focus-mode") === "true";
  });

  const [showFocusBar, setShowFocusBar] = useState(false);

  const [isSidebarMinimized, setIsSidebarMinimized] = useState<boolean>(() => {
    return localStorage.getItem("ollie-sidebar-minimized") === "true";
  });

  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const isDisplayMinimized = isSidebarMinimized && !isSidebarHovered;

  useEffect(() => {
    localStorage.setItem("ollie-sidebar-minimized", String(isSidebarMinimized));
  }, [isSidebarMinimized]);

  useEffect(() => {
    if (isFocusMode) {
      setShowFocusBar(true);
      const timer = setTimeout(() => {
        setShowFocusBar(false);
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      setShowFocusBar(false);
    }
  }, [isFocusMode]);

  // Sync sessions & active session id to localStorage
  useEffect(() => {
    localStorage.setItem("ollie-chat-sessions", JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem("ollie-active-session-id", activeSessionId);
  }, [activeSessionId]);


  // BroadcastChannel Real-Time Event Bus for multi-tab synchronization
  const {
    syncNotifications,
    connectedTabs,
    broadcastThemeChange,
    broadcastActiveSessionChange,
    broadcastChatSessionsUpdate,
    broadcastActiveTabChange,
    broadcastFocusModeChange,
    broadcastXpUpdate,
    broadcastSkinChange,
    triggerManualSync,
    dismissNotification,
  } = useBroadcastSync({
    currentThemeId,
    setCurrentThemeId,
    sessions,
    setSessions,
    activeSessionId,
    setActiveSessionId,
    activeTab,
    setActiveTab,
    isFocusMode,
    setIsFocusMode,
    xp,
    setXp,
    equippedSkin,
    setEquippedSkin,
  });

  // Keep theme in sync with document
  useEffect(() => {
    applyTheme(currentThemeId);
  }, [currentThemeId]);

  const toggleTheme = () => {
    const nextTheme = currentThemeId === "classic" ? "midnight" : "classic";
    setCurrentThemeId(nextTheme);
    localStorage.setItem("ollie-theme", nextTheme);
    broadcastThemeChange(nextTheme);
  };

  const handleThemeChange = (nextThemeId: string) => {
    setCurrentThemeId(nextThemeId);
    localStorage.setItem("ollie-theme", nextThemeId);
    applyTheme(nextThemeId);
    broadcastThemeChange(nextThemeId);
  };

  const handleToggleFocusMode = () => {
    setIsFocusMode((prev) => {
      const next = !prev;
      localStorage.setItem("ollie-focus-mode", String(next));
      return next;
    });
  };

  const handleExecuteVoiceCommand = (tabId?: string, action?: string) => {
    if (tabId) {
      setActiveTab(tabId);
    } else if (action) {
      if (action === "show-commands") {
        setIsCommandModalOpen(true);
      } else if (action === "toggle-focus") {
        handleToggleFocusMode();
      } else if (action === "toggle-theme") {
        toggleTheme();
      } else if (action === "clear-search") {
        setGlobalSearch("");
      }
    }
  };

  // Core Callbacks with Firestore Synchronization
  const handleToggleStar = (id: string) => {
    setArticles((prev) =>
      prev.map((art) => {
        if (art.id === id) {
          const updated = { ...art, starred: !art.starred };
          if (user) saveArticleToFirestore(user.uid, updated).catch(() => {});
          return updated;
        }
        return art;
      })
    );
  };

  const handleDeleteArticle = (id: string) => {
    setArticles((prev) => prev.filter((art) => art.id !== id));
    if (user) removeArticleFromFirestore(user.uid, id).catch(() => {});
  };

  const handleUpdateArticle = (id: string, updatedFields: Partial<Article>) => {
    setArticles((prev) =>
      prev.map((art) => {
        if (art.id === id) {
          const updated = { ...art, ...updatedFields };
          if (user) saveArticleToFirestore(user.uid, updated).catch(() => {});
          return updated;
        }
        return art;
      })
    );
  };

  const handleAddArticle = (newArt: Omit<Article, "id" | "starred" | "lastRead">) => {
    const art: Article = {
      ...newArt,
      id: `art-${Date.now()}`,
      starred: false,
      lastRead: "Just Now",
      dateAdded: new Date().toISOString(),
    };
    setArticles((prev) => [art, ...prev]);
    if (user) saveArticleToFirestore(user.uid, art).catch(() => {});
  };

  // Chat actions with Firestore Synchronization
  const handleNewSession = () => {
    const newSessionId = `session-${Date.now()}`;
    const newSession: ChatSession = {
      id: newSessionId,
      title: "New Research Discussion",
      role: "mentor",
      modelMode: "flash",
      messages: [
        {
          id: `msg-init-${Date.now()}`,
          role: "model",
          text: "How can I assist your research today? I can help summarize articles, formulate hypotheses, explore AlphaFold protein structures, or answer complex academic questions.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }
      ],
      timestamp: new Date().toLocaleDateString([], { month: "short", day: "numeric" }),
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSessionId);
    if (user) saveChatSessionToFirestore(user.uid, newSession).catch(() => {});
  };

  const handleDeleteSession = (sessionId: string) => {
    if (user) removeChatSessionFromFirestore(user.uid, sessionId).catch(() => {});
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== sessionId);
      if (filtered.length === 0) {
        return [
          {
            id: "session-default",
            title: "Initial Academic Guide",
            messages: initialChat,
            timestamp: "10:40 AM",
          }
        ];
      }
      return filtered;
    });

    if (activeSessionId === sessionId) {
      setSessions((prev) => {
        const remaining = prev.filter((s) => s.id !== sessionId);
        if (remaining.length > 0) {
          setActiveSessionId(remaining[0].id);
        } else {
          setActiveSessionId("session-default");
        }
        return prev;
      });
    }
  };

  const handleSendMessage = async (
    text: string,
    options?: {
      useSearchGrounding?: boolean;
      modelMode?: "flash" | "pro" | "lite";
      role?: "mentor" | "science" | "methodologist" | "editor" | "synthesizer";
    }
  ) => {
    setChatLoading(true);

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    let updatedHistory: ChatMessage[] = [];
    let updatedSessionToSave: ChatSession | null = null;

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === activeSessionId) {
          updatedHistory = [...s.messages, userMsg];
          const hasPriorUserMsg = s.messages.some((m) => m.role === "user");
          const title = !hasPriorUserMsg ? (text.slice(0, 30) + (text.length > 30 ? "..." : "")) : s.title;
          const updated: ChatSession = {
            ...s,
            title,
            messages: updatedHistory,
            role: options?.role || s.role || "mentor",
            modelMode: options?.modelMode || s.modelMode || "flash",
          };
          updatedSessionToSave = updated;
          return updated;
        }
        return s;
      })
    );

    if (user && updatedSessionToSave) {
      saveChatSessionToFirestore(user.uid, updatedSessionToSave).catch(() => {});
    }

    try {
      const serverHistory = updatedHistory.map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: serverHistory.slice(0, -1),
          useSearchGrounding: options?.useSearchGrounding,
          modelMode: options?.modelMode || "flash",
          role: options?.role || "mentor",
        }),
      });

      const data = await response.json();
      const responseText = data.text || (data.error ? `🤖 Ollie Notice: ${data.error}` : "I've analyzed your research inquiry.");

      const modelMsg: ChatMessage = {
        id: `msg-model-${Date.now()}`,
        role: "model",
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        groundingSources: data.groundingSources,
        searchQueries: data.searchQueries,
        modelUsed: data.modelUsed,
      };

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === activeSessionId) {
            const finalSession: ChatSession = { ...s, messages: [...s.messages, modelMsg] };
            if (user) saveChatSessionToFirestore(user.uid, finalSession).catch(() => {});
            return finalSession;
          }
          return s;
        })
      );
      handleAddXp(50);
    } catch (err: any) {
      const fallbackText = `🤖 Ollie Research Companion:\n\nI encountered a temporary connection issue, but here is a quick summary for your research query:\n\n- **Status**: Ollie Local Intelligence Active\n- **Recommendation**: Try refreshing or checking your query details in the Library or Vault!`;
      const errorMsg: ChatMessage = {
        id: `msg-error-${Date.now()}`,
        role: "model",
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === activeSessionId) {
            const finalSession: ChatSession = { ...s, messages: [...s.messages, errorMsg] };
            if (user) saveChatSessionToFirestore(user.uid, finalSession).catch(() => {});
            return finalSession;
          }
          return s;
        })
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handleAddGeneratedImage = (img: GeneratedImage) => {
    setGeneratedImages((prev) => [img, ...prev]);
    handleAddXp(200); // Higher reward for using the generative image studio
  };

  const handleAddXp = (amount: number) => {
    setXp((prev) => prev + amount);
  };

  const currentLevel = Math.floor(xp / 1000) + 1;

  // Drawer Board Configuration - Grouping corresponding modules into functional drawer categories
  interface DrawerSection {
    id: string;
    title: string;
    badge: string;
    icon: string;
    color: string;
    headerBg: string;
    items: {
      id: string;
      label: string;
      icon: string;
      highlight?: boolean;
      description?: string;
    }[];
  }

  const drawerSections: DrawerSection[] = [
    {
      id: "core-overview",
      title: "Overview & Analytics",
      badge: "4 TOOLS",
      icon: "space_dashboard",
      color: "border-primary-blue text-primary-blue",
      headerBg: "bg-blue-50/90 hover:bg-blue-100/90",
      items: [
        { id: "dashboard", label: "Dashboard", icon: "space_dashboard", description: "Stats & scholar overview" },
        { id: "synthesis", label: "Master Synthesis", icon: "auto_awesome", highlight: true, description: "Core hypothesis & velocity" },
        { id: "infographic", label: "Infographic Review", icon: "monitoring", description: "Literature visual summary" },
        { id: "correlations", label: "Data Correlations", icon: "scatter_plot", description: "Scatter plot distribution" },
      ],
    },
    {
      id: "research-toolkit",
      title: "Research Toolkit",
      badge: "8 TOOLS",
      icon: "construction",
      color: "border-amber-600 text-amber-800",
      headerBg: "bg-yellow-100/90 hover:bg-yellow-200/90",
      items: [
        { id: "synthesis", label: "Master Synthesis", icon: "auto_awesome", highlight: true, description: "Hypothesis & takeaways" },
        { id: "infographic", label: "Infographic Review", icon: "monitoring", description: "Visual review & map density" },
        { id: "correlations", label: "Data Correlations", icon: "scatter_plot", description: "Scatter plots & dataset overlap" },
        { id: "matrix", label: "Variable Matrix", icon: "grid_on", description: "Excel extraction & sync" },
        { id: "vault", label: "Learning Vault", icon: "description", description: "Consensus & contradiction notes" },
        { id: "bibliography", label: "Master Bibliography", icon: "auto_stories", description: "Verified scrolls & RIS export" },
        { id: "export-hub", label: "Export & Download", icon: "download", description: "PDF, Word, Slides & ZIP archives" },
        { id: "topics", label: "Topic Generator", icon: "psychology", description: "Spark topics & node clusters" },
      ],
    },
    {
      id: "ideation-roadmap",
      title: "Ideation & Roadmap",
      badge: "4 TOOLS",
      icon: "psychology",
      color: "border-purple-600 text-purple-700",
      headerBg: "bg-purple-50/90 hover:bg-purple-100/90",
      items: [
        { id: "topics", label: "Topic Generator", icon: "psychology", description: "Spark topics & node clusters" },
        { id: "title-analyzer", label: "Title Analyzer", icon: "edit_note", description: "Score & sharpen paper titles" },
        { id: "roadmap", label: "Research Roadmap", icon: "map", description: "Stage progress game map" },
        { id: "topic-analysis", label: "Quest Analysis", icon: "analytics", description: "Impact & loot box deployment" },
      ],
    },
    {
      id: "discovery-ai",
      title: "Discovery & AI Assist",
      badge: "6 TOOLS",
      icon: "search",
      color: "border-amber-600 text-amber-800",
      headerBg: "bg-amber-50/90 hover:bg-amber-100/90",
      items: [
        { id: "search", label: "Academic Search", icon: "search", description: "Semantic journal search" },
        { id: "library", label: "Academic Vault", icon: "inventory_2", description: "Organized collected docs" },
        { id: "science", label: "Science Lab", icon: "biotech", highlight: true, description: "AlphaFold 3D & PubMed" },
        { id: "chat", label: "Ask Ollie (Chat)", icon: "smart_toy", highlight: true, description: "AI research assistant chat" },
        { id: "bibliography", label: "Master Bibliography", icon: "auto_stories", description: "Verified scrolls & RIS export" },
        { id: "cite", label: "Cite with Ollie", icon: "auto_awesome", description: "APA/MLA/BibTeX citation generator" },
      ],
    },
    {
      id: "data-output",
      title: "Data & Output Hub",
      badge: "5 TOOLS",
      icon: "grid_on",
      color: "border-emerald-600 text-emerald-800",
      headerBg: "bg-emerald-50/90 hover:bg-emerald-100/90",
      items: [
        { id: "matrix", label: "Variable Matrix", icon: "grid_on", description: "Extracted data & Excel sync" },
        { id: "vault", label: "Learning Vault", icon: "description", description: "Consensus badges & notes" },
        { id: "engines", label: "Database Hub", icon: "hub", description: "SQL engines & schema logs" },
        { id: "images", label: "Image Studio", icon: "palette", description: "SVG diagram & vector generator" },
        { id: "export-hub", label: "Export & Download", icon: "download", highlight: true, description: "PDF, Word, Slides & ZIP archives" },
      ],
    },
    {
      id: "quests-profile",
      title: "Quests & Evolution",
      badge: "4 TOOLS",
      icon: "task_alt",
      color: "border-tertiary-red text-tertiary-red",
      headerBg: "bg-red-50/90 hover:bg-red-100/90",
      items: [
        { id: "customizer", label: "Ollie Customizer", icon: "smart_toy", highlight: true, description: "Lab Module 02 & skins" },
        { id: "quests", label: "Objectives", icon: "task_alt", description: "Academic quests & XP" },
        { id: "rewards", label: "Quest Rewards", icon: "card_giftcard", description: "Badges & Ollie skins" },
        { id: "profile", label: "Scholar Evolution", icon: "account_circle", description: "Profile, themes & stats" },
      ],
    },
  ];

  const [drawerSearch, setDrawerSearch] = useState("");

  const filteredDrawerSections = useMemo(() => {
    const query = drawerSearch.trim().toLowerCase();
    if (!query) return drawerSections;

    return drawerSections
      .map((section) => {
        const sectionTitleMatch = section.title.toLowerCase().includes(query);
        const matchingItems = section.items.filter(
          (item) =>
            sectionTitleMatch ||
            item.label.toLowerCase().includes(query) ||
            item.id.toLowerCase().includes(query) ||
            (item.description && item.description.toLowerCase().includes(query))
        );

        return {
          ...section,
          items: matchingItems,
        };
      })
      .filter((section) => section.items.length > 0);
  }, [drawerSearch, drawerSections]);

  const [openDrawers, setOpenDrawers] = useState<Record<string, boolean>>({
    "core-overview": true,
    "research-toolkit": true,
    "ideation-roadmap": true,
    "discovery-ai": true,
    "data-output": true,
    "quests-profile": true,
  });

  // Auto-expand drawer containing active tab
  useEffect(() => {
    const parentDrawer = drawerSections.find((sec) =>
      sec.items.some((it) => it.id === activeTab)
    );
    if (parentDrawer && !openDrawers[parentDrawer.id]) {
      setOpenDrawers((prev) => ({ ...prev, [parentDrawer.id]: true }));
    }
  }, [activeTab]);

  const toggleDrawer = (sectionId: string) => {
    setOpenDrawers((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  const expandAllDrawers = () => {
    const allOpen: Record<string, boolean> = {};
    drawerSections.forEach((sec) => {
      allOpen[sec.id] = true;
    });
    setOpenDrawers(allOpen);
  };

  const collapseAllDrawers = () => {
    const allClosed: Record<string, boolean> = {};
    drawerSections.forEach((sec) => {
      allClosed[sec.id] = false;
    });
    setOpenDrawers(allClosed);
  };

  // Drawer Board scroll bottom indicator state & ref
  const drawerScrollRef = useRef<HTMLDivElement>(null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);

  const checkDrawerScrollBottom = useCallback(() => {
    if (drawerScrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = drawerScrollRef.current;
      const isMore = scrollHeight - scrollTop - clientHeight > 12;
      setHasMoreBelow(isMore);
    }
  }, []);

  useEffect(() => {
    // Initial scroll check & timeout check for DOM layout rendering
    const timer = setTimeout(checkDrawerScrollBottom, 100);
    window.addEventListener("resize", checkDrawerScrollBottom);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", checkDrawerScrollBottom);
    };
  }, [checkDrawerScrollBottom, openDrawers, drawerSearch, filteredDrawerSections]);

  const isSearchBarHidden = activeTab === "dashboard" || mobileSidebarOpen;

  return (
    <div className="min-h-screen bg-bg-paper text-charcoal font-sans flex flex-col md:flex-row overflow-x-hidden w-full relative">
      {/* Mobile Top Navigation Header */}
      <header className={`md:hidden bg-bg-card border-b-4 border-charcoal p-2.5 sm:p-4 flex items-center justify-between sticky top-0 z-50 w-full min-w-0 ${isFocusMode ? "hidden" : "flex"}`}>
        <div className="flex items-center gap-1.5 min-w-0 shrink">
          <OllieLogo size={36} className="rotate-3 shrink-0" />
          <span className="font-display font-black text-lg sm:text-xl tracking-tight text-charcoal truncate">
            OLLIE LAB
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Real-time BroadcastChannel Event Bus Tab Sync Indicator */}
          <CrossTabSyncBar
            connectedTabs={connectedTabs}
            syncNotifications={syncNotifications}
            onDismissNotification={dismissNotification}
            onTriggerSync={triggerManualSync}
            currentThemeId={currentThemeId}
            onThemeChange={handleThemeChange}
            activeSessionId={activeSessionId}
            activeTab={activeTab}
          />

          {/* AI Assistant shortcut on mobile */}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("open-ollie-assistant"))}
            className="px-2 py-1.5 border-2 border-charcoal rounded-lg bg-primary-blue text-white font-display text-xs font-black uppercase tracking-wider flex items-center gap-1 shadow-[1px_1px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer"
            title="Open Ollie AI Assistant"
          >
            <span className="material-symbols-outlined text-xs font-bold text-secondary-yellow animate-pulse">
              smart_toy
            </span>
            <span className="text-[10px] hidden sm:inline">AI ⚡</span>
          </button>

          {/* Quick theme toggle on mobile */}
          <button
            onClick={toggleTheme}
            className="p-1.5 border-2 border-charcoal rounded-lg bg-bg-muted text-charcoal hover:bg-bg-paper transition-colors cursor-pointer flex items-center justify-center shadow-[1px_1px_0px_0px_var(--charcoal)]"
            title={`Switch to ${currentThemeId === "classic" ? "Midnight" : "Classic"} Theme`}
          >
            {currentThemeId === "classic" ? (
              <Moon className="w-4 h-4 text-charcoal" />
            ) : (
              <Sun className="w-4 h-4 text-secondary-yellow" />
            )}
          </button>
          <div className="hidden sm:block bg-yellow-100 border-2 border-charcoal px-2.5 py-0.5 rounded-full font-display text-xs font-bold uppercase tracking-wider">
            Lvl {currentLevel}
          </div>
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-1.5 border-2 border-charcoal rounded-lg bg-bg-muted text-charcoal hover:bg-bg-paper transition-colors"
            aria-label="Toggle mobile menu"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay Backdrop */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 bg-charcoal/60 backdrop-blur-xs z-30 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Persistent Left Sidebar on Desktop / Drawer on Mobile */}
      <nav
        onMouseEnter={() => setIsSidebarHovered(true)}
        onMouseLeave={() => setIsSidebarHovered(false)}
        className={`w-[85vw] max-w-[300px] ${
          isDisplayMinimized ? "md:w-20" : "md:w-72"
        } bg-bg-card border-r-4 border-b-4 border-charcoal flex flex-col justify-between h-screen h-[100dvh] max-h-screen fixed md:sticky top-0 left-0 z-40 transition-all duration-300 ease-in-out shadow-2xl md:shadow-none ${
          isFocusMode ? "hidden md:hidden" : "md:translate-x-0"
        } ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Floating Side Rail Minimization Toggle Button on Edge */}
        <button
          type="button"
          onClick={() => setIsSidebarMinimized(!isSidebarMinimized)}
          className="hidden md:flex absolute -right-3.5 top-20 z-50 bg-secondary-yellow hover:bg-yellow-300 text-charcoal border-2 border-charcoal rounded-full p-1 shadow-[2px_2px_0px_0px_var(--charcoal)] cursor-pointer active:scale-90 transition-all group items-center"
          title={isSidebarMinimized ? (isSidebarHovered ? "Click to Pin Side Drawer Open" : "Hovered / Click to Expand Side Drawer") : "Minimize Side Drawer to Rail (80px)"}
          aria-label={isSidebarMinimized ? "Expand Side Drawer" : "Minimize Side Drawer"}
        >
          <span className="material-symbols-outlined text-sm font-black group-hover:scale-110 transition-transform">
            {isDisplayMinimized ? "chevron_right" : "chevron_left"}
          </span>
        </button>

        <div className="flex flex-col h-full overflow-hidden">
          {/* Sidebar Brand Title */}
          <div className={`p-4 md:p-5 border-b-4 border-charcoal bg-bg-muted flex items-center ${isDisplayMinimized ? "md:justify-center md:px-2" : "justify-between"} gap-3 shrink-0`}>
            <div className="flex items-center gap-3 overflow-hidden">
              <OllieLogo size={isDisplayMinimized ? 38 : 48} className="rotate-[-4deg] filter drop-shadow-[2px_2px_0px_rgba(0,0,0,1)] shrink-0" />
              {!isDisplayMinimized && (
                <div className="overflow-hidden">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-black text-2xl tracking-tight text-charcoal leading-none block truncate">
                      Ollie Lab
                    </span>
                    {isSidebarHovered && isSidebarMinimized && (
                      <span className="bg-amber-300 text-charcoal border border-charcoal text-[9px] font-mono font-black px-1.5 py-0.5 rounded-full animate-pulse shadow-[1px_1px_0px_0px_var(--charcoal)] shrink-0">
                        Hover
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[9px] uppercase font-bold text-gray-500 tracking-wider truncate block">
                    Drawer Board Hub
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsSidebarMinimized(!isSidebarMinimized)}
              className="hidden md:flex p-1.5 bg-white hover:bg-yellow-100 border-2 border-charcoal rounded-xl shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer transition-all shrink-0"
              title={isSidebarMinimized ? "Click to Pin Side Drawer Open" : "Minimize Side Drawer"}
            >
              <span className="material-symbols-outlined text-base font-black text-charcoal">
                {isSidebarMinimized ? "push_pin" : "panel_left_close"}
              </span>
            </button>
          </div>

          {/* Scholar Quick Mini-Profile */}
          <div className={`p-3 border-b-2 border-charcoal bg-bg-card flex items-center ${isDisplayMinimized ? "md:flex-col md:justify-center md:p-2" : "justify-between"} gap-2 shrink-0`}>
            <div
              onClick={() => {
                setAuthInitialScreen(user ? "WELCOME_BACK" : "JOIN_LAB");
                setIsAuthModalOpen(true);
              }}
              className="flex items-center gap-2 cursor-pointer group overflow-hidden"
              title={
                user
                  ? `${userProfile?.displayName || user.email} - Lvl ${userProfile?.level || currentLevel} Scholar (Click for Auth Portal)`
                  : "Click to Sign In or Join Ollie Research Lab"
              }
            >
              <div className="w-8 h-8 bg-secondary-container border-2 border-charcoal rounded-full flex items-center justify-center text-charcoal group-hover:bg-yellow-200 transition-colors shrink-0 relative">
                {user ? (
                  <User className="w-4 h-4 text-charcoal" />
                ) : (
                  <LogIn className="w-4 h-4 text-charcoal" />
                )}
                {isDisplayMinimized && (
                  <span className="absolute -bottom-1 -right-1 bg-amber-300 text-charcoal font-mono text-[8px] font-black px-1 rounded border border-charcoal">
                    L{userProfile?.level || currentLevel}
                  </span>
                )}
              </div>
              {!isDisplayMinimized && (
                <div className="overflow-hidden">
                  <h4 className="font-display font-bold text-xs text-charcoal truncate group-hover:text-primary-blue transition-colors flex items-center gap-1">
                    <span>{user ? userProfile?.displayName || user.email?.split("@")[0] : "Join Lab"}</span>
                    {user?.emailVerified && <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />}
                  </h4>
                  <p className="font-mono text-[8px] uppercase text-primary-blue font-bold tracking-widest leading-none mt-0.5">
                    {user ? `Lvl ${userProfile?.level || currentLevel} ${userProfile?.role || "Scholar"}` : "Guest Researcher"}
                  </p>
                </div>
              )}
            </div>
            
            {!isDisplayMinimized && (
              <div className="flex items-center gap-1 shrink-0">
                {/* AI Assistant shortcut button in sidebar */}
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent("open-ollie-assistant"))}
                  className="px-2 py-1 border-2 border-charcoal rounded-lg bg-primary-blue text-white hover:bg-blue-600 transition-all active:translate-y-0.5 cursor-pointer flex items-center justify-center shadow-[1px_1px_0px_0px_var(--charcoal)] font-display font-black text-[10px] uppercase gap-1"
                  title="Ask Ollie AI Assistant"
                >
                  <Bot className="w-3 h-3 text-secondary-yellow animate-pulse" />
                  <span>AI ⚡</span>
                </button>

                <button
                  onClick={() => {
                    setAuthInitialScreen(user ? "WELCOME_BACK" : "JOIN_LAB");
                    setIsAuthModalOpen(true);
                  }}
                  className={`p-1 border-2 border-charcoal rounded-lg transition-all active:translate-y-0.5 cursor-pointer flex items-center justify-center shadow-[1px_1px_0px_0px_var(--charcoal)] ${
                    user ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200" : "bg-yellow-100 text-charcoal hover:bg-yellow-200"
                  }`}
                  title={user ? "Manage Account & Security" : "Auth Portal / Sign In"}
                >
                  {user ? <User className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                </button>

                {/* Quick theme toggle on desktop */}
                <button
                  onClick={toggleTheme}
                  className="p-1 border-2 border-charcoal rounded-lg bg-bg-muted text-charcoal hover:bg-bg-paper transition-all active:translate-y-0.5 cursor-pointer flex items-center justify-center shadow-[1px_1px_0px_0px_var(--charcoal)]"
                  title={`Switch to ${currentThemeId === "classic" ? "Midnight" : "Classic"} Theme`}
                >
                  {currentThemeId === "classic" ? (
                    <Moon className="w-3.5 h-3.5 text-charcoal" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-secondary-yellow" />
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Drawer Board Controls Header */}
          <div className={`px-3 py-2 bg-slate-100 border-b-2 border-charcoal flex flex-col gap-2 shrink-0 ${isDisplayMinimized ? "md:px-1 md:items-center" : ""}`}>
            {!isDisplayMinimized ? (
              <>
                <div className="flex items-center justify-between text-xs font-mono font-bold text-gray-600">
                  <span className="flex items-center gap-1 font-display font-black text-charcoal uppercase tracking-wider text-[10px]">
                    <span className="material-symbols-outlined text-sm text-primary-blue">dashboard_customize</span>
                    DRAWER BOARD
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={expandAllDrawers}
                      className="px-1.5 py-0.5 bg-white border border-charcoal rounded hover:bg-yellow-100 text-[9px] font-black uppercase cursor-pointer shadow-[1px_1px_0px_0px_var(--charcoal)]"
                      title="Expand All Drawers"
                    >
                      + ALL
                    </button>
                    <button
                      onClick={collapseAllDrawers}
                      className="px-1.5 py-0.5 bg-white border border-charcoal rounded hover:bg-slate-200 text-[9px] font-black uppercase cursor-pointer shadow-[1px_1px_0px_0px_var(--charcoal)]"
                      title="Collapse All Drawers"
                    >
                      - ALL
                    </button>
                  </div>
                </div>

                {/* Miniature Search Bar for Drawer Tools */}
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-2 text-xs text-gray-500 font-bold pointer-events-none">
                    search
                  </span>
                  <input
                    type="text"
                    value={drawerSearch}
                    onChange={(e) => setDrawerSearch(e.target.value)}
                    placeholder="Filter tools... (e.g. chat, cite)"
                    className="w-full pl-7 pr-6 py-1 bg-white border-2 border-charcoal rounded-lg text-xs font-sans text-charcoal placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-primary-blue shadow-[1px_1px_0px_0px_var(--charcoal)]"
                  />
                  {drawerSearch && (
                    <button
                      type="button"
                      onClick={() => setDrawerSearch("")}
                      className="absolute right-1.5 p-0.5 text-gray-400 hover:text-charcoal cursor-pointer flex items-center justify-center"
                      title="Clear tool filter"
                    >
                      <span className="material-symbols-outlined text-xs font-bold">close</span>
                    </button>
                  )}
                </div>
              </>
            ) : (
              <button
                onClick={() => setIsSidebarMinimized(false)}
                className="w-full py-1 bg-white hover:bg-yellow-100 border-2 border-charcoal rounded-xl shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] text-[9px] font-display font-black text-charcoal uppercase flex items-center justify-center gap-1 cursor-pointer transition-all"
                title="Expand Drawer Board to search and filter tools"
              >
                <span className="material-symbols-outlined text-sm font-black text-primary-blue">search</span>
              </button>
            )}
          </div>

          {/* Drawer Board List - Fully Scrollable with Sticky Bottom Visual Indicator & Shadow */}
          <div className="relative flex-grow flex flex-col min-h-0 overflow-hidden">
            {isDisplayMinimized ? (
              /* Minimized Rail Layout */
              <div className="p-2 space-y-3 overflow-y-auto flex-grow scrollbar-none">
                {drawerSections.map((section) => {
                  const hasActiveItem = section.items.some((item) => item.id === activeTab);
                  return (
                    <div key={section.id} className="space-y-1.5 text-center">
                      <div
                        className={`p-2 rounded-xl border-2 border-charcoal transition-all flex items-center justify-center cursor-pointer shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] relative ${
                          hasActiveItem ? "bg-secondary-yellow text-charcoal font-black" : "bg-slate-100 text-gray-700 hover:bg-slate-200"
                        }`}
                        onClick={() => {
                          setActiveTab(section.items[0].id);
                        }}
                        title={`${section.title} (${section.items.length} tools) - Click to activate`}
                      >
                        <span className="material-symbols-outlined text-base font-bold">
                          {section.icon}
                        </span>
                        {hasActiveItem && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-primary-blue border border-white animate-pulse" />
                        )}
                      </div>

                      <div className="space-y-1">
                        {section.items.map((item) => {
                          const isActive = activeTab === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setActiveTab(item.id);
                              }}
                              className={`w-full p-2 rounded-lg border-2 border-charcoal transition-all flex items-center justify-center cursor-pointer relative group ${
                                isActive
                                  ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_var(--charcoal)] scale-105"
                                  : "bg-white hover:bg-yellow-100 text-gray-800 shadow-[1px_1px_0px_0px_var(--charcoal)]"
                              }`}
                              title={`${item.label} (${section.title})`}
                            >
                              <span className="material-symbols-outlined text-sm font-bold">
                                {item.icon}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                ref={drawerScrollRef}
                onScroll={checkDrawerScrollBottom}
                className="p-2.5 space-y-2.5 overflow-y-auto flex-grow pb-14 overscroll-contain touch-pan-y scrollbar-thin scrollbar-thumb-charcoal scrollbar-track-slate-100"
              >
              {filteredDrawerSections.length === 0 ? (
                <div className="p-4 text-center border-2 border-dashed border-gray-300 rounded-xl bg-slate-50/80 my-2">
                  <span className="material-symbols-outlined text-gray-400 text-2xl mb-1 block">search_off</span>
                  <p className="font-display font-bold text-xs text-charcoal">No tools match "{drawerSearch}"</p>
                  <button
                    onClick={() => setDrawerSearch("")}
                    className="mt-2 px-2.5 py-1 bg-secondary-yellow text-charcoal font-mono text-[9px] font-black uppercase rounded-lg border-2 border-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)] hover:scale-105 transition-transform cursor-pointer"
                  >
                    Clear Filter
                  </button>
                </div>
              ) : (
                filteredDrawerSections.map((section) => {
                  const isOpen = drawerSearch.trim().length > 0 ? true : !!openDrawers[section.id];
                  const hasActiveItem = section.items.some((item) => item.id === activeTab);

                return (
                  <div
                    key={section.id}
                    className={`bg-white border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] transition-all relative ${
                      hasActiveItem ? "ring-2 ring-primary-blue/30" : ""
                    }`}
                  >
                    {/* Sticky Drawer Header Button */}
                    <button
                      onClick={() => toggleDrawer(section.id)}
                      className={`sticky top-0 z-10 w-full p-2.5 flex items-center justify-between text-left cursor-pointer transition-colors border-b-2 rounded-t-[10px] ${
                        isOpen ? "border-charcoal bg-slate-100/95 backdrop-blur-md shadow-sm" : "border-transparent rounded-b-[10px]"
                      } ${section.headerBg}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`material-symbols-outlined text-base font-bold shrink-0 ${section.color.split(" ")[1]}`}>
                          {section.icon}
                        </span>
                        <div className="truncate">
                          <div className="flex items-center gap-1.5">
                            <span className="font-display font-black text-xs uppercase tracking-tight text-charcoal truncate">
                              {section.title}
                            </span>
                            {hasActiveItem && (
                              <span className="bg-secondary-yellow text-charcoal font-mono text-[8px] font-black px-1.5 py-0.2 rounded border border-charcoal shrink-0">
                                ACTIVE
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 ml-1">
                        <span className="bg-white text-charcoal font-mono text-[8px] font-black px-1.5 py-0.5 rounded border border-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)]">
                          {section.badge}
                        </span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 22 }}
                          className="material-symbols-outlined text-base font-bold text-charcoal inline-block"
                        >
                          expand_more
                        </motion.span>
                      </div>
                    </button>

                    {/* Drawer Content */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            height: { type: "spring", stiffness: 360, damping: 28 },
                            opacity: { duration: 0.18 },
                          }}
                          className="overflow-hidden border-t-2 border-charcoal/20 rounded-b-[10px]"
                        >
                          <motion.div
                            initial={{ y: -8, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -8, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 360, damping: 28 }}
                            className="p-1.5 space-y-1.5 bg-slate-50/70"
                          >
                            {section.items.map((item, itemIdx) => {
                              const isActive = activeTab === item.id;
                              return (
                                <motion.button
                                  key={item.id}
                                  initial={{ opacity: 0, x: -8 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{
                                    delay: itemIdx * 0.025,
                                    type: "spring",
                                    stiffness: 400,
                                    damping: 25,
                                  }}
                                  onClick={() => {
                                    setActiveTab(item.id);
                                    setMobileSidebarOpen(false);
                                  }}
                                  className={`w-full p-2 rounded-lg border-2 border-charcoal transition-all flex items-center gap-2 text-left cursor-pointer group ${
                                    isActive
                                      ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_var(--charcoal)]"
                                      : item.highlight
                                      ? "bg-yellow-50 hover:bg-yellow-100 text-charcoal shadow-[1.5px_1.5px_0px_0px_var(--charcoal)]"
                                      : "bg-white hover:bg-slate-100 text-gray-800 shadow-[1px_1px_0px_0px_var(--charcoal)] hover:shadow-[2px_2px_0px_0px_var(--charcoal)]"
                                  }`}
                                >
                                  <span
                                    className={`material-symbols-outlined text-base shrink-0 ${
                                      isActive ? "text-white" : "text-gray-600 group-hover:text-charcoal"
                                    }`}
                                  >
                                    {item.icon}
                                  </span>
                                  <div className="flex-grow min-w-0">
                                    <p className={`font-display text-xs font-bold uppercase tracking-tight truncate ${isActive ? "text-white" : "text-charcoal"}`}>
                                      {item.label}
                                    </p>
                                  </div>
                                  {item.highlight && !isActive && (
                                    <span className="inline-block w-2 h-2 rounded-full bg-tertiary-red animate-ping shrink-0" />
                                  )}
                                </motion.button>
                              );
                            })}
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            )}
            </div>
            )}

            {/* Sticky Bottom Indicator & Soft Gradient Shadow Overlay */}
            <AnimatePresence>
              {hasMoreBelow && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none flex flex-col items-center justify-end pb-2 pt-8 bg-gradient-to-t from-bg-card via-bg-card/90 to-transparent shadow-[0px_-8px_16px_rgba(0,0,0,0.12)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (drawerScrollRef.current) {
                        drawerScrollRef.current.scrollBy({ top: 160, behavior: "smooth" });
                      }
                    }}
                    className="pointer-events-auto cursor-pointer flex items-center gap-1.5 px-3 py-1 bg-secondary-yellow text-charcoal font-display font-black text-[10px] uppercase tracking-wider rounded-full border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] hover:scale-105 active:scale-95 transition-all animate-bounce"
                    title="Scroll down to view remaining drawers"
                  >
                    <span>More Drawers Below</span>
                    <span className="material-symbols-outlined text-xs font-black">arrow_downward</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Sidebar Footer info with end border */}
        <div className="p-3 border-t-4 border-b-4 border-charcoal bg-slate-100 text-center shrink-0 shadow-[0px_-2px_0px_0px_var(--charcoal)]">
          <p className="font-mono text-[9px] uppercase tracking-widest text-gray-500 font-bold">
            Ollie Lab Drawer Board v1.5
          </p>
        </div>
      </nav>

      {/* Right Side Content Canvas Area */}
      <main className={`flex-grow p-3 sm:p-6 md:p-10 ${isSidebarMinimized ? "max-w-full" : "max-w-7xl"} w-full min-w-0 mx-auto space-y-6 md:space-y-8 flex flex-col transition-all duration-300`}>
        
        {/* Top Quick Drawer Categories Bar */}
        <div className="w-full flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {/* Quick Drawer Minimize / Expand Toggle Button on Desktop */}
          <button
            onClick={() => setIsSidebarMinimized(!isSidebarMinimized)}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-charcoal font-display text-xs font-bold uppercase transition-all cursor-pointer shrink-0 ${
              isSidebarMinimized
                ? "bg-secondary-yellow text-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)]"
                : "bg-white hover:bg-yellow-50 text-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)]"
            }`}
            title={isSidebarMinimized ? "Expand Side Drawer (288px)" : "Minimize Side Drawer to Rail (80px)"}
          >
            <span className="material-symbols-outlined text-sm font-black">
              {isSidebarMinimized ? "panel_left_open" : "panel_left_close"}
            </span>
            <span>{isSidebarMinimized ? "Expand Drawer" : "Minimize Drawer"}</span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0 bg-slate-900 text-white border-2 border-charcoal px-3 py-1.5 rounded-xl font-display font-black text-xs uppercase shadow-[2px_2px_0px_0px_var(--charcoal)]">
            <span className="material-symbols-outlined text-sm text-secondary-yellow">dashboard_customize</span>
            DRAWERS:
          </div>
          {drawerSections.map((sec) => {
            const hasActiveItem = sec.items.some((it) => it.id === activeTab);
            return (
              <button
                key={sec.id}
                onClick={() => {
                  setOpenDrawers((prev) => ({ ...prev, [sec.id]: true }));
                  setActiveTab(sec.items[0].id);
                }}
                className={`px-3 py-1.5 rounded-xl border-2 font-display text-xs font-bold uppercase transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  hasActiveItem
                    ? "bg-primary-blue text-white border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)]"
                    : "bg-white hover:bg-yellow-50 text-charcoal border-charcoal hover:shadow-[2px_2px_0px_0px_var(--charcoal)]"
                }`}
              >
                <span className="material-symbols-outlined text-sm">{sec.icon}</span>
                <span>{sec.title}</span>
                <span className={`px-1.5 py-0.2 rounded font-mono text-[9px] font-black border ${
                  hasActiveItem ? "bg-white text-charcoal border-charcoal" : "bg-slate-100 text-gray-700 border-gray-300"
                }`}>
                  {sec.items.length}
                </span>
              </button>
            );
          })}

          {/* Real-time BroadcastChannel Event Bus Tab Sync Indicator */}
          <div className="ml-auto flex items-center gap-2">
            <CrossTabSyncBar
              connectedTabs={connectedTabs}
              syncNotifications={syncNotifications}
              onDismissNotification={dismissNotification}
              onTriggerSync={triggerManualSync}
              currentThemeId={currentThemeId}
              onThemeChange={handleThemeChange}
              activeSessionId={activeSessionId}
              activeTab={activeTab}
            />

            {/* Keyboard Shortcuts Trigger Button */}
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("open-keyboard-shortcuts"))}
              className="px-3 py-1.5 rounded-xl border-2 border-charcoal bg-white hover:bg-yellow-100 text-charcoal font-display text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 shadow-[2px_2px_0px_0px_var(--charcoal)] shrink-0"
              title="Global Keyboard Shortcuts Manager (Ctrl+/ or ?)"
            >
              <Keyboard className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">SHORTCUTS</span>
              <span className="font-mono text-[9px] bg-secondary-yellow border border-charcoal px-1 rounded font-black">?</span>
            </button>

            {/* AI Assistant shortcut pill */}
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("open-ollie-assistant"))}
              className="px-3.5 py-1.5 rounded-xl border-2 border-charcoal bg-secondary-yellow hover:bg-yellow-200 text-charcoal font-display text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 shadow-[2px_2px_0px_0px_var(--charcoal)] shrink-0"
              title="Open Ollie AI Assistant"
            >
              <span className="material-symbols-outlined text-sm font-bold animate-pulse text-primary-blue">
                smart_toy
              </span>
              <span>AI ASSISTANT ⚡</span>
            </button>

            {/* Download Full Codebase .ZIP button */}
            <a
              href="/api/download-code"
              download="ollie-research-lab-complete-code.zip"
              className="px-3 py-1.5 rounded-xl border-2 border-charcoal bg-emerald-400 hover:bg-emerald-500 text-charcoal font-display text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 shadow-[2px_2px_0px_0px_var(--charcoal)] shrink-0"
              title="Download entire application source code (.ZIP)"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">GET CODE</span>
              <span className="font-mono text-[9px] bg-white border border-charcoal px-1 rounded">.ZIP</span>
            </a>
          </div>
        </div>
        
        {/* Global Neobrutalist Search Header */}
        <AnimatePresence>
          {!isSearchBarHidden && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -15, scale: 0.98, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", y: 0, scale: 1, marginBottom: "1.5rem" }}
              exit={{ opacity: 0, height: 0, y: -15, scale: 0.98, marginBottom: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              style={{ transition: "max-width 0.5s ease" }}
              className="relative w-full flex-grow max-w-2xl xl:max-w-full mx-auto z-40 overflow-visible"
            >
              <div className={`relative flex items-center bg-white border-4 focus-within:border-[6px] border-charcoal rounded-2xl p-1 shadow-[4px_4px_0px_0px_var(--charcoal)] transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] focus-within:shadow-[6px_6px_0px_0px_var(--charcoal),0_0_20px_rgba(253,212,0,0.65)] focus-within:-translate-x-0.5 focus-within:-translate-y-0.5 ${
                isSearchFocused && isTyping ? "animate-typing-glow" : ""
              }`}>
                <span className="material-symbols-outlined text-gray-500 pl-4 pr-2 select-none font-bold">
                  search
                </span>
                <div className="relative flex-grow flex items-center min-w-0">
                  <input
                    id="global-search-input"
                    type="text"
                    placeholder={
                      isListening
                        ? "Listening... Speak your query clearly..."
                        : "Search articles, lab features, or commands... (Press '/' to focus)"
                    }
                    value={globalSearch}
                    onChange={(e) => {
                      setGlobalSearch(e.target.value);
                      setIsTyping(true);
                      if (typingTimerRef.current) {
                        clearTimeout(typingTimerRef.current);
                      }
                      typingTimerRef.current = setTimeout(() => {
                        setIsTyping(false);
                      }, 800);
                    }}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => {
                      setIsTyping(false);
                      setTimeout(() => setIsSearchFocused(false), 200);
                    }}
                    onKeyDown={(e) => {
                      if ((e.key === "Tab" || e.key === "ArrowRight") && autocompleteSuggestion && autocompleteSuggestion.toLowerCase() !== globalSearch.trim().toLowerCase()) {
                        if (e.key === "Tab") {
                          e.preventDefault();
                          setGlobalSearch(autocompleteSuggestion);
                        } else if (e.key === "ArrowRight") {
                          const input = e.target as HTMLInputElement;
                          if (input.selectionStart === globalSearch.length) {
                            e.preventDefault();
                            setGlobalSearch(autocompleteSuggestion);
                          }
                        }
                      }
                      if (e.key === "ArrowDown") {
                        if (dropdownNavigableItems.length > 0) {
                          e.preventDefault();
                          setIsSearchFocused(true);
                          setSearchSelectedIndex((prev) =>
                            prev < dropdownNavigableItems.length - 1 ? prev + 1 : 0
                          );
                        }
                      }
                      if (e.key === "ArrowUp") {
                        if (dropdownNavigableItems.length > 0) {
                          e.preventDefault();
                          setIsSearchFocused(true);
                          setSearchSelectedIndex((prev) =>
                            prev > 0 ? prev - 1 : dropdownNavigableItems.length - 1
                          );
                        }
                      }
                      if (e.key === "Escape") {
                        (e.target as HTMLInputElement).blur();
                        setIsSearchFocused(false);
                        setIsTyping(false);
                        setSearchSelectedIndex(-1);
                      }
                      if (e.key === "Enter") {
                        setIsTyping(false);
                        if (searchSelectedIndex >= 0 && dropdownNavigableItems[searchSelectedIndex]) {
                          e.preventDefault();
                          executeNavigableItem(dropdownNavigableItems[searchSelectedIndex]);
                        } else {
                          const trimmed = globalSearch.trim();
                          if (trimmed) {
                            if (filteredFeatures.length > 0 || filteredArticles.length > 0) {
                              handleSaveSuccessfulSearch(trimmed);
                            }
                          }
                        }
                      }
                    }}
                    className="w-full py-2 px-2 bg-transparent border-none text-charcoal font-display font-black text-sm md:text-md placeholder-gray-400 focus:outline-none focus:ring-0 transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] relative z-10"
                  />

                  {/* Inline Ghost Text Autocomplete Overlay */}
                  {autocompleteSuggestion &&
                    globalSearch.trim().length > 0 &&
                    autocompleteSuggestion.toLowerCase().startsWith(globalSearch.trim().toLowerCase()) &&
                    autocompleteSuggestion.toLowerCase() !== globalSearch.trim().toLowerCase() && (
                      <div className="absolute inset-0 flex items-center pointer-events-none px-2 font-display font-black text-sm md:text-md select-none z-0 overflow-hidden">
                        <span className="opacity-0 whitespace-pre">{globalSearch}</span>
                        <span className="text-amber-600/50 font-bold italic truncate">
                          {autocompleteSuggestion.slice(globalSearch.length)}
                        </span>
                      </div>
                    )}
                </div>

                {/* Real-Time Embedded Voice Waveform Visualizer */}
                {isListening && (
                  <div className="shrink-0 mx-1 max-w-[170px] sm:max-w-[260px]">
                    <VoiceWaveformVisualizer isListening={isListening} showDetails={true} />
                  </div>
                )}

                {/* Autocomplete Quick Pill or Clear Button */}
                {autocompleteSuggestion &&
                  globalSearch.trim().length > 0 &&
                  autocompleteSuggestion.toLowerCase() !== globalSearch.trim().toLowerCase() && (
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setGlobalSearch(autocompleteSuggestion);
                        handleSaveSuccessfulSearch(autocompleteSuggestion);
                      }}
                      className="hidden sm:flex items-center gap-1.5 bg-amber-100 hover:bg-yellow-200 text-amber-950 border-2 border-charcoal rounded-lg px-2 py-0.5 mr-2 font-mono text-[10px] font-bold shadow-[1px_1px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer shrink-0"
                      title="Click or press Tab / Right Arrow to autocomplete"
                    >
                      <span className="bg-amber-300 text-amber-950 px-1 rounded border border-charcoal font-black text-[9px]">Tab ↹</span>
                      <span className="font-display font-black truncate max-w-[130px]">{autocompleteSuggestion}</span>
                    </button>
                  )}

                {globalSearch && (
                  <button
                    onClick={() => setGlobalSearch("")}
                    className="p-1 mr-2 text-gray-400 hover:text-charcoal cursor-pointer flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                {/* Hold-to-Speak Voice Search Command Button */}
                <button
                  type="button"
                  onMouseDown={handleSpeakPressStart}
                  onMouseUp={handleSpeakPressEnd}
                  onMouseLeave={handleSpeakPressEnd}
                  onTouchStart={handleSpeakPressStart}
                  onTouchEnd={handleSpeakPressEnd}
                  className={`mr-1.5 px-2.5 py-1 rounded-xl border-2 border-charcoal font-display text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all select-none cursor-pointer shrink-0 ${
                    isListening
                      ? "bg-tertiary-red text-white shadow-[2px_2px_0px_0px_var(--charcoal)] animate-pulse scale-105"
                      : "bg-amber-100 hover:bg-secondary-yellow text-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5"
                  }`}
                  title={isListening ? "Listening... Release or click to stop" : "Hold or click to speak voice search command"}
                  aria-label="Hold or click to speak voice search command"
                >
                  {isListening ? (
                    <>
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-300"></span>
                      </span>
                      <Mic className="w-3.5 h-3.5 text-white animate-bounce" />
                      <span className="text-[10px] sm:text-xs">LISTENING...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-charcoal" />
                      <span className="text-[10px] sm:text-xs">SPEAK</span>
                    </>
                  )}
                </button>

                {/* Ollie Voice Commands Cheat Sheet Button */}
                <button
                  type="button"
                  onClick={() => setIsCommandModalOpen(true)}
                  className="mr-1.5 px-2.5 py-1 rounded-xl border-2 border-charcoal bg-blue-100 hover:bg-primary-blue hover:text-white text-charcoal font-display text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer shrink-0"
                  title="Open Ollie Voice Command Cheat Sheet"
                  aria-label="Open Ollie Voice Command Cheat Sheet"
                >
                  <span className="material-symbols-outlined text-xs font-black">command</span>
                  <span className="text-[10px] sm:text-xs">COMMANDS</span>
                </button>

                <div className="hidden sm:flex items-center gap-1 bg-slate-100 border-2 border-charcoal rounded-lg px-2 py-0.5 mr-2 font-mono text-[10px] font-bold text-gray-500 select-none shrink-0">
                  <span>/</span>
                </div>

                {/* Help Tooltip Button */}
                <div 
                  className="relative flex items-center mr-3 shrink-0"
                  onMouseEnter={() => setIsHelpTooltipOpen(true)}
                  onMouseLeave={() => setIsHelpTooltipOpen(false)}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsHelpTooltipOpen((prev) => !prev);
                    }}
                    className="p-1 text-gray-400 hover:text-charcoal cursor-pointer flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-charcoal"
                    title="View Keyboard & Voice Shortcuts"
                    aria-label="View Keyboard & Voice Shortcuts"
                  >
                    <HelpCircle className="w-4 h-4 stroke-[2.5]" />
                  </button>

                  <AnimatePresence>
                    {isHelpTooltipOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-10 w-64 bg-yellow-50 border-4 border-charcoal p-4 rounded-xl shadow-[4px_4px_0px_0px_var(--charcoal)] z-50 space-y-3 text-left animate-none"
                      >
                        <div className="flex items-center gap-2 border-b-2 border-charcoal pb-1.5">
                          <span className="material-symbols-outlined text-sm font-bold text-charcoal">keyboard</span>
                          <h5 className="font-display font-black uppercase tracking-wider text-[11px] text-charcoal">Shortcuts & Voice</h5>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-sans text-xs font-bold">Voice search</span>
                            <kbd className="px-1.5 py-0.5 bg-amber-200 border-2 border-charcoal rounded font-mono text-[9px] font-black text-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)]">Hold SPEAK</kbd>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-sans text-xs font-bold">Focus search</span>
                            <kbd className="px-1.5 py-0.5 bg-white border-2 border-charcoal rounded font-mono text-[9px] font-black text-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)]">/</kbd>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-sans text-xs font-bold">Close search</span>
                            <kbd className="px-1.5 py-0.5 bg-white border-2 border-charcoal rounded font-mono text-[9px] font-black text-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)]">Esc</kbd>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-sans text-xs font-bold">Navigate results</span>
                            <kbd className="px-1.5 py-0.5 bg-white border-2 border-charcoal rounded font-mono text-[9px] font-black text-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)]">Tab</kbd>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-sans text-xs font-bold">Save search</span>
                            <kbd className="px-1.5 py-0.5 bg-white border-2 border-charcoal rounded font-mono text-[9px] font-black text-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)]">Enter</kbd>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Active Voice Search Bar Banner / Error Message */}
              <AnimatePresence>
                {isListening && (
                  <motion.div
                    initial={{ opacity: 0, y: -5, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -5, height: 0 }}
                    className="mt-2 p-2.5 bg-tertiary-red text-white border-3 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_var(--charcoal)] flex items-center justify-between font-display text-xs font-black uppercase tracking-wider overflow-hidden"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Mic className="w-4 h-4 text-yellow-300 animate-bounce shrink-0" />
                      <span className="truncate">Listening... Speak your topic or command ("go to dashboard", "open library", etc.)</span>
                    </div>
                    <button
                      onClick={() => {
                        if (recognitionRef.current) {
                          try { recognitionRef.current.stop(); } catch (e) {}
                        }
                        setIsListening(false);
                      }}
                      className="px-2 py-0.5 bg-white text-charcoal rounded border border-charcoal hover:bg-yellow-100 cursor-pointer font-black text-[9px] shrink-0 ml-2"
                    >
                      STOP
                    </button>
                  </motion.div>
                )}

                {speechError && (
                  <motion.div
                    initial={{ opacity: 0, y: -5, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -5, height: 0 }}
                    className="mt-2 p-2 bg-red-100 text-red-900 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] flex items-center gap-2 text-xs font-bold overflow-hidden"
                  >
                    <span className="material-symbols-outlined text-sm text-red-600 shrink-0">error</span>
                    <span>{speechError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Search Dropdown Panel - Two-Column Layout on Medium+ Screens */}
              <AnimatePresence>
                {isSearchFocused && (globalSearch.trim().length > 0 || recentSearches.length > 0 || trendingTopics.length > 0 || articles.length > 0) && (
                  <motion.div
                    initial={{ opacity: 0, y: -12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 400, damping: 28 }}
                    className="absolute left-0 right-0 mt-3 bg-white border-4 border-charcoal rounded-2xl shadow-[8px_8px_0px_0px_var(--charcoal)] max-h-[85vh] md:max-h-[560px] overflow-y-auto z-50 p-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                      {/* LEFT COLUMN: Predictive Research Tags & Features/History (md:col-span-5) */}
                      <div className="md:col-span-5 space-y-4 border-b-2 md:border-b-0 md:border-r-2 border-charcoal/15 pb-4 md:pb-0 md:pr-4">
                        {/* 1. Real-time Predictive Research Tags Section */}
                        <div className="bg-amber-50/90 border-2 border-charcoal rounded-xl p-3 shadow-[2px_2px_0px_0px_var(--charcoal)] space-y-2">
                          <div className="flex items-center justify-between border-b-2 border-charcoal/20 pb-1.5">
                            <h4 className="font-display font-black text-xs uppercase tracking-widest text-amber-950 flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-sm font-bold text-amber-600">tag</span>
                              Predictive Research Tags
                            </h4>
                            <span className="font-mono text-[8px] font-bold text-amber-800 uppercase tracking-widest">
                              {globalSearch.trim() ? "Matching" : "Popular"}
                            </span>
                          </div>

                          {predictiveSearchTags.length > 0 ? (
                            <motion.div
                              key={globalSearch.trim() || "all-predictive-tags"}
                              variants={tagContainerVariants}
                              initial="hidden"
                              animate="show"
                              className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-none"
                            >
                              {predictiveSearchTags.map((item) => (
                                <motion.button
                                  key={item.tag}
                                  variants={tagItemVariants}
                                  whileHover={{ scale: 1.05, y: -1 }}
                                  whileTap={{ scale: 0.95 }}
                                  type="button"
                                  onMouseDown={() => {
                                    setGlobalSearch(item.tag);
                                    handleSaveSuccessfulSearch(item.tag);
                                  }}
                                  className="px-2.5 py-1 bg-white hover:bg-yellow-200 border-2 border-charcoal rounded-lg shadow-[1px_1px_0px_0px_var(--charcoal)] hover:shadow-[2px_2px_0px_0px_var(--charcoal)] transition-all cursor-pointer flex items-center gap-1.5 font-display text-xs font-bold text-charcoal group"
                                  title={`Click tag "${item.tag}" to search (${item.count} article${item.count > 1 ? 's' : ''})`}
                                >
                                  <span className="material-symbols-outlined text-xs text-amber-600 group-hover:rotate-12 transition-transform">
                                    label
                                  </span>
                                  <span>{item.tag}</span>
                                  <span className="bg-amber-100 group-hover:bg-amber-300 text-amber-900 font-mono text-[9px] font-black px-1.5 py-0.2 rounded border border-amber-400">
                                    {item.count}
                                  </span>
                                </motion.button>
                              ))}
                            </motion.div>
                          ) : (
                            <div className="font-sans text-[10px] text-amber-800 italic px-1">
                              No matching research tags found.
                            </div>
                          )}
                        </div>

                        {/* 2. Features or Searches Section */}
                        {globalSearch.trim().length > 0 ? (
                          <div>
                            <h4 className="font-display font-black text-xs uppercase tracking-widest text-primary-blue border-b-2 border-slate-100 pb-1 mb-2">
                              🎛️ SYSTEM FEATURES
                            </h4>
                            {filteredFeatures.length > 0 ? (
                              <motion.div
                                key={`features-${globalSearch.trim()}`}
                                variants={dropdownListContainerVariants}
                                initial="hidden"
                                animate="show"
                                className="space-y-1.5"
                              >
                                {filteredFeatures.map((feat, featIdx) => {
                                  const itemIdx = featIdx;
                                  const isSelected = searchSelectedIndex === itemIdx;
                                  return (
                                    <motion.button
                                      key={feat.name}
                                      variants={dropdownListItemVariants}
                                      id={`search-nav-item-${itemIdx}`}
                                      type="button"
                                      onMouseEnter={() => setSearchSelectedIndex(itemIdx)}
                                      onMouseDown={() => executeNavigableItem({ type: "feature", feature: feat })}
                                      className={`w-full text-left p-2 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-2.5 ${
                                        isSelected
                                          ? "border-charcoal bg-secondary-yellow shadow-[3px_3px_0px_0px_var(--charcoal)] -translate-y-0.5"
                                          : "border-transparent hover:border-charcoal hover:bg-yellow-50 hover:shadow-[2px_2px_0px_0px_#1b1b1b]"
                                      }`}
                                    >
                                      <div className={`w-7 h-7 rounded-lg border border-charcoal flex items-center justify-center shrink-0 ${isSelected ? "bg-white" : "bg-slate-100"}`}>
                                        <span className="material-symbols-outlined text-charcoal text-xs font-bold">
                                          {feat.tabId === "dashboard" ? "space_dashboard" : 
                                           feat.tabId === "search" ? "search" : 
                                           feat.tabId === "library" ? "inventory_2" : 
                                           feat.tabId === "chat" ? "smart_toy" : "settings"}
                                        </span>
                                      </div>
                                      <div className="overflow-hidden min-w-0 flex-grow">
                                        <div className="font-display font-black text-xs text-charcoal truncate">{feat.name}</div>
                                        <div className="font-sans text-[10px] text-gray-500 truncate">{feat.description}</div>
                                      </div>
                                      {isSelected && (
                                        <span className="ml-auto bg-charcoal text-white font-mono text-[9px] font-black uppercase px-1.5 py-0.5 rounded border border-charcoal shrink-0 animate-pulse">
                                          ↵
                                        </span>
                                      )}
                                    </motion.button>
                                  );
                                })}
                              </motion.div>
                            ) : (
                              <div className="font-sans text-[11px] text-gray-400 italic px-2">No matching features.</div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {/* Recent Searches */}
                            {recentSearches.length > 0 && (
                              <div>
                                <div className="flex items-center justify-between border-b-2 border-slate-100 pb-1 mb-2">
                                  <h4 className="font-display font-black text-xs uppercase tracking-widest text-primary-blue flex items-center gap-1.5">
                                    <span className="material-symbols-outlined text-xs font-bold">history</span>
                                    Recent Searches
                                  </h4>
                                  <button
                                    type="button"
                                    onMouseDown={() => {
                                      setRecentSearches([]);
                                      localStorage.removeItem("ollie-recent-searches");
                                    }}
                                    className="font-mono text-[9px] font-bold text-gray-400 hover:text-red-500 uppercase tracking-wider cursor-pointer"
                                  >
                                    Clear
                                  </button>
                                </div>
                                <motion.div
                                  variants={dropdownListContainerVariants}
                                  initial="hidden"
                                  animate="show"
                                  className="flex flex-wrap gap-1.5"
                                >
                                  {recentSearches.map((search, idx) => (
                                    <motion.button
                                      key={`${search}-${idx}`}
                                      variants={dropdownListItemVariants}
                                      type="button"
                                      onMouseDown={() => setGlobalSearch(search)}
                                      className="px-2.5 py-1 bg-slate-50 hover:bg-yellow-100 border-2 border-charcoal rounded-lg shadow-[1px_1px_0px_0px_var(--charcoal)] transition-all cursor-pointer flex items-center gap-1.5 font-display text-xs font-bold text-charcoal"
                                    >
                                      <span>{search}</span>
                                      <span
                                        onMouseDown={(e) => {
                                          e.stopPropagation();
                                          setRecentSearches((prev) => {
                                            const updated = prev.filter((_, i) => i !== idx);
                                            localStorage.setItem("ollie-recent-searches", JSON.stringify(updated));
                                            return updated;
                                          });
                                        }}
                                        className="text-gray-400 hover:text-red-500 text-xs font-bold"
                                      >
                                        ×
                                      </span>
                                    </motion.button>
                                  ))}
                                </motion.div>
                              </div>
                            )}

                            {/* Trending Subjects */}
                            {trendingTopics.length > 0 && (
                              <div>
                                <div className="flex items-center justify-between border-b-2 border-slate-100 pb-1 mb-2">
                                  <h4 className="font-display font-black text-xs uppercase tracking-widest text-emerald-600 flex items-center gap-1.5">
                                    <span className="material-symbols-outlined text-xs font-bold">trending_up</span>
                                    Trending Subjects
                                  </h4>
                                </div>
                                <motion.div
                                  variants={dropdownListContainerVariants}
                                  initial="hidden"
                                  animate="show"
                                  className="flex flex-wrap gap-1.5"
                                >
                                  {trendingTopics.slice(0, 6).map((item) => (
                                    <motion.button
                                      key={item.id}
                                      variants={dropdownListItemVariants}
                                      type="button"
                                      onMouseDown={() => {
                                        setGlobalSearch(item.topic);
                                        handleSaveSuccessfulSearch(item.topic);
                                      }}
                                      className="px-2.5 py-1 bg-white hover:bg-emerald-50 border-2 border-charcoal rounded-lg shadow-[1px_1px_0px_0px_var(--charcoal)] transition-all cursor-pointer flex items-center gap-1 font-display text-xs font-bold text-charcoal"
                                    >
                                      <span>{item.topic}</span>
                                    </motion.button>
                                  ))}
                                </motion.div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* RIGHT COLUMN: Matching or Popular Articles (md:col-span-7) */}
                      <div className="md:col-span-7 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-slate-100 pb-1.5 mb-2 gap-2">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-display font-black text-xs uppercase tracking-widest text-tertiary-red flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-sm font-bold">menu_book</span>
                              {globalSearch.trim().length > 0 ? "Matching Vault Articles" : "Popular & Recommended Articles"}
                            </h4>
                            <span className="font-mono text-[9px] font-black text-gray-500 uppercase">
                              ({dropdownSortedArticles.length})
                            </span>
                          </div>

                          {/* Sort By Toggle */}
                          <div className="flex items-center gap-1 bg-slate-100 border border-charcoal/20 p-0.5 rounded-lg shrink-0 self-start sm:self-auto">
                            <span className="font-mono text-[8px] font-bold text-gray-500 uppercase px-1">Sort:</span>
                            {(
                              [
                                { id: "relevance", label: "Relevance", icon: "center_focus_strong" },
                                { id: "date", label: "Date Added", icon: "calendar_today" },
                                { id: "alphabetical", label: "A-Z", icon: "sort_by_alpha" },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setArticleSortBy(opt.id);
                                }}
                                className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold transition-all flex items-center gap-1 cursor-pointer select-none ${
                                  articleSortBy === opt.id
                                    ? "bg-white text-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)] border border-charcoal font-black"
                                    : "text-gray-600 hover:text-charcoal hover:bg-slate-200"
                                }`}
                                title={`Sort articles by ${opt.label}`}
                              >
                                <span className="material-symbols-outlined text-[10px]">{opt.icon}</span>
                                <span>{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <motion.div
                          key={`articles-${globalSearch.trim()}-${articleSortBy}`}
                          variants={dropdownListContainerVariants}
                          initial="hidden"
                          animate="show"
                          className="space-y-2 max-h-[420px] overflow-y-auto pr-1"
                        >
                          {dropdownSortedArticles.slice(0, 6).map((art, artIdx) => {
                            const featureOffset = globalSearch.trim().length > 0 ? filteredFeatures.length : 0;
                            const itemIdx = featureOffset + artIdx;
                            const isSelected = searchSelectedIndex === itemIdx;
                            return (
                              <motion.div
                                key={art.id}
                                variants={dropdownListItemVariants}
                                id={`search-nav-item-${itemIdx}`}
                                onMouseDown={() => executeNavigableItem({ type: "article", article: art })}
                                onMouseEnter={() => {
                                  setHoveredArticleId(art.id);
                                  setSearchSelectedIndex(itemIdx);
                                }}
                                onMouseLeave={() => setHoveredArticleId(null)}
                                className={`p-3 border-2 border-charcoal rounded-xl transition-all cursor-pointer group ${
                                  isSelected
                                    ? "bg-amber-100/90 border-charcoal shadow-[4px_4px_0px_0px_var(--charcoal),0_0_12px_rgba(56,189,248,0.5)] ring-2 ring-primary-blue -translate-y-0.5"
                                    : "bg-white hover:bg-cyan-50/60 shadow-[2px_2px_0px_0px_var(--charcoal)] hover:shadow-[3px_3px_0px_0px_var(--charcoal),0_0_14px_rgba(56,189,248,0.6)] hover:border-cyan-400 hover:-translate-y-0.5"
                                }`}
                              >
                                <div className="flex items-start gap-2.5">
                                  <div className={`w-8 h-8 rounded-lg border border-charcoal flex items-center justify-center shrink-0 mt-0.5 ${isSelected ? "bg-amber-300" : "bg-red-100"}`}>
                                    <span className="material-symbols-outlined text-tertiary-red text-sm font-bold">
                                      description
                                    </span>
                                  </div>
                                  <div className="overflow-hidden flex-grow min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                      <h5 className="font-display font-black text-xs text-charcoal group-hover:text-primary-blue truncate">
                                        {art.title}
                                      </h5>
                                      <div className="flex items-center gap-1 shrink-0">
                                        {isSelected && (
                                          <span className="px-1.5 py-0.5 bg-primary-blue text-white font-mono text-[8px] font-black uppercase rounded border border-charcoal animate-pulse">
                                            Press ↵
                                          </span>
                                        )}
                                        <button
                                          type="button"
                                          onMouseDown={(e) => {
                                            e.stopPropagation();
                                            e.preventDefault();
                                            setMatchTooltipArticleId(matchTooltipArticleId === art.id ? null : art.id);
                                          }}
                                          className={`shrink-0 px-2 py-0.5 border-2 border-charcoal rounded-md text-[9px] font-mono font-black uppercase cursor-pointer transition-all ${
                                            matchTooltipArticleId === art.id
                                              ? "bg-amber-400 text-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                                              : "bg-amber-100 hover:bg-amber-200 text-amber-900 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                                          }`}
                                        >
                                          Summary
                                        </button>
                                      </div>
                                    </div>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="font-sans text-[10px] text-gray-500 truncate">{art.authors || art.source}</span>
                                    <span className="bg-slate-100 text-charcoal font-mono text-[8px] font-bold px-1.5 py-0.2 rounded border border-charcoal/30 shrink-0">
                                      {art.type}
                                    </span>
                                  </div>

                                  {art.tags && art.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-1.5">
                                      {art.tags.slice(0, 3).map((t) => (
                                        <span key={t} className="bg-amber-100/80 text-amber-900 font-mono text-[8px] font-bold px-1.5 py-0.2 rounded border border-amber-300">
                                          #{t}
                                        </span>
                                      ))}
                                    </div>
                                  )}

                                  {matchTooltipArticleId === art.id && (
                                    <div className="mt-2 text-left bg-amber-50 border-2 border-charcoal p-2 rounded-lg text-[10px] text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] space-y-1">
                                      {(() => {
                                        const match = getMatchExplanation(art, globalSearch);
                                        if (!match) return <p className="font-sans">{art.abstract || "Full abstract available in Library."}</p>;
                                        return (
                                          <>
                                            <div className="flex items-center gap-1 font-mono font-black text-[9px] text-amber-950 uppercase">
                                              <span className="material-symbols-outlined text-xs font-bold">{match.icon}</span>
                                              <span>{match.field} Match</span>
                                            </div>
                                            <p className="font-sans text-gray-700 leading-relaxed">{match.explanation}</p>
                                          </>
                                        );
                                      })()}
                                    </div>
                                  )}
                                  </div>
                                </div>
                              </motion.div>
                            );
                          })}
                          {dropdownSortedArticles.length === 0 && (
                            <div className="font-sans text-[11px] text-gray-400 italic p-3 text-center border-2 border-dashed border-gray-300 rounded-xl">
                              No matching articles found in library.
                            </div>
                          )}
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Render Active Tab Panel dynamically */}
        <div className="fade-in transition-all flex-grow">
          {activeTab === "dashboard" && (
            <DashboardTab
              articles={articles}
              setActiveTab={setActiveTab}
              recentSearches={recentSearches}
              onAskOllie={(query) => {
                setActiveTab("chat");
                handleSendMessage(query);
              }}
              onAddNote={() => {
                setActiveTab("library");
                alert("Create a Note instantly by using the Local Resource uploader on the Library Tab!");
              }}
              onScanFile={() => {
                setActiveTab("library");
                const scanIdNum = Math.floor(Math.random() * 899 + 100);
                const newScanTitle = `Scanned Paper Specimen - ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} (#${scanIdNum})`;
                const newScannedArt: Article = {
                  id: `art-${Date.now()}`,
                  title: newScanTitle,
                  source: "Dashboard Quick Scanner",
                  type: "PDF DOCUMENT",
                  tags: ["Local", "Scan", "OCR"],
                  folder: "Recent Scans",
                  abstract: "Automated OCR scan and metadata extraction generated via Ollie Lab Quick Scan Engine. Automatically assigned to 'Recent Scans'.",
                  starred: false,
                  lastRead: "Just Now",
                  dateAdded: new Date().toISOString(),
                };
                setArticles((prev) => [newScannedArt, ...prev]);
                setScannedArticleResult(newScannedArt);
              }}
              onAddXp={handleAddXp}
              isFocusMode={isFocusMode}
              onToggleFocusMode={handleToggleFocusMode}
              xp={xp}
            />
          )}

          {activeTab === "synthesis" && (
            <MasterSynthesisTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
              onAddGeneratedImage={handleAddGeneratedImage}
              generatedImages={generatedImages}
            />
          )}

          {activeTab === "infographic" && (
            <InfographicSummaryTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
            />
          )}

          {activeTab === "correlations" && (
            <DataCorrelationsTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
            />
          )}

          {activeTab === "matrix" && (
            <VariableMatrixTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
            />
          )}

          {activeTab === "vault" && (
            <DeepLearningVaultTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
            />
          )}

          {activeTab === "bibliography" && (
            <MasterBibliographyTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
            />
          )}

          {activeTab === "export-hub" && (
            <ExportHubTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
            />
          )}

          {activeTab === "topics" && (
            <TopicGeneratorTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
              selectedTopicArea={selectedTopicArea}
              onTopicChange={setSelectedTopicArea}
            />
          )}

          {activeTab === "title-analyzer" && (
            <TitleAnalyzerTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
              selectedTopicArea={selectedTopicArea}
              onTopicChange={setSelectedTopicArea}
            />
          )}

          {activeTab === "roadmap" && (
            <RoadmapTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
              xp={xp}
            />
          )}

          {activeTab === "topic-analysis" && (
            <TopicAnalysisTab
              onNavigate={(tab) => setActiveTab(tab)}
              onAddXp={handleAddXp}
              selectedTopicArea={selectedTopicArea}
              onTopicChange={setSelectedTopicArea}
            />
          )}

          {activeTab === "search" && (
            <SearchTab onAddArticle={handleAddArticle} />
          )}

          {activeTab === "library" && (
            <LibraryTab
              articles={articles}
              onToggleStar={handleToggleStar}
              onDeleteArticle={handleDeleteArticle}
              onAddArticle={handleAddArticle}
              onUpdateArticle={handleUpdateArticle}
              initialSearch={librarySearchFilter}
              onClearInitialSearch={() => setLibrarySearchFilter("")}
              scannedArticleResult={scannedArticleResult}
              onClearScannedArticleResult={() => setScannedArticleResult(null)}
            />
          )}

          {activeTab === "chat" && (
            <ChatTab
              sessions={sessions}
              activeSessionId={activeSessionId}
              onSelectSession={setActiveSessionId}
              onNewSession={handleNewSession}
              onDeleteSession={handleDeleteSession}
              onSendMessage={handleSendMessage}
              loading={chatLoading}
            />
          )}

          {activeTab === "images" && (
            <ImageLabTab
              generatedImages={generatedImages}
              onAddGeneratedImage={handleAddGeneratedImage}
              selectedTopicArea={selectedTopicArea}
              onTopicChange={setSelectedTopicArea}
            />
          )}

          {activeTab === "engines" && (
            <ConnectedEnginesTab />
          )}

          {activeTab === "cite" && (
            <CiteTab
              articles={articles}
              onUpdateArticle={handleUpdateArticle}
              onAddArticle={handleAddArticle}
            />
          )}

          {activeTab === "science" && (
            <ScienceLabTab onAddArticle={handleAddArticle} />
          )}

          {activeTab === "customizer" && (
            <OllieCustomizerTab
              xp={xp}
              onAddXp={handleAddXp}
              onNavigate={(tab) => setActiveTab(tab)}
              equippedSkin={equippedSkin}
              onSelectSkin={(skinId) => {
                setEquippedSkin(skinId);
                localStorage.setItem("ollie-equipped-skin", skinId);
                broadcastSkinChange(skinId);
                window.dispatchEvent(new CustomEvent("ollie-skin-changed", { detail: skinId }));
              }}
            />
          )}

          {activeTab === "quests" && (
            <QuestsTab xp={xp} onAddXp={handleAddXp} onNavigate={(tab) => setActiveTab(tab)} />
          )}

          {activeTab === "rewards" && (
            <RewardsTab
              xp={xp}
              onAddXp={handleAddXp}
              onNavigate={(tab) => setActiveTab(tab)}
              equippedSkin={equippedSkin}
              onSelectSkin={(skinId) => {
                setEquippedSkin(skinId);
                localStorage.setItem("ollie-equipped-skin", skinId);
                broadcastSkinChange(skinId);
                window.dispatchEvent(new CustomEvent("ollie-skin-changed", { detail: skinId }));
              }}
            />
          )}

          {activeTab === "profile" && (
            <ProfileTab
              xp={xp}
              currentThemeId={currentThemeId}
              onThemeChange={handleThemeChange}
              onNavigate={(tab) => setActiveTab(tab)}
              onOpenAuthPortal={() => {
                setAuthInitialScreen("JOIN_LAB");
                setIsAuthModalOpen(true);
              }}
            />
          )}
        </div>

        {/* Global App End Footer & Border */}
        <div className="mt-8 pt-4 border-t-4 border-charcoal flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono font-bold text-gray-500 bg-bg-card p-4 rounded-2xl border-2 border-charcoal shadow-[3px_3px_0px_0px_var(--charcoal)] shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-charcoal font-display font-black uppercase tracking-wider text-[11px]">
              Ollie Research Workspace • All Systems Active
            </span>
          </div>
          <div className="flex items-center gap-3 text-charcoal">
            <span>Lvl {currentLevel} Scholar</span>
            <span>•</span>
            <span>{articles.length} Saved Papers</span>
          </div>
        </div>
      </main>

      {/* Auth Portal Modal */}
      <AuthPortalModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialScreen={authInitialScreen}
        currentXp={xp}
        onAuthSuccess={(userEmail) => {
          setXp((prev) => prev + 500);
        }}
      />

      {/* Floating Focus Mode Status & Exit Button */}
      {isFocusMode && (
        <AnimatePresence>
          {showFocusBar ? (
            <motion.div
              key="focus-bar"
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="fixed bottom-6 left-6 z-50"
            >
              <button
                onClick={handleToggleFocusMode}
                className="bg-tertiary-red text-white border-4 border-charcoal px-5 py-3 rounded-2xl font-display text-xs font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_var(--charcoal)] hover:bg-red-600 hover:shadow-[6px_6px_0px_0px_var(--charcoal)] active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center gap-2"
                title="Exit Focus Mode to restore navigation sidebar"
              >
                <span className="material-symbols-outlined text-sm font-bold block select-none animate-pulse">
                  visibility_off
                </span>
                Focus Mode Active • Disappearing in 3s...
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="focus-circular"
              initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="fixed bottom-6 left-6 z-50 group pointer-events-auto"
            >
              {/* Circular Annotation wrapper */}
              <div className="relative w-24 h-24 flex items-center justify-center select-none">
                
                {/* Embedded Keyframes for spin-slow */}
                <style dangerouslySetInnerHTML={{__html: `
                  @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                  }
                  .animate-spin-slow-custom {
                    animation: spin-slow 15s linear infinite;
                  }
                  @keyframes pulse-ring {
                    0%, 100% { transform: scale(0.95); opacity: 0.2; }
                    50% { transform: scale(1.1); opacity: 0.6; }
                  }
                  .animate-pulse-ring-custom {
                    animation: pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                  }
                `}} />

                {/* Pulsing Back Ring */}
                <div className="absolute inset-2 bg-secondary-yellow/30 border-2 border-charcoal/30 rounded-full animate-pulse-ring-custom" />

                {/* Circular Text Path (Annotation) */}
                <svg className="absolute inset-0 w-full h-full animate-spin-slow-custom pointer-events-none" viewBox="0 0 100 100">
                  <defs>
                    <path
                      id="circular-text-path-focus"
                      d="M 50, 50 m -35, 0 a 35,35 0 1,1 70,0 a 35,35 0 1,1 -70,0"
                    />
                  </defs>
                  <text className="font-mono text-[7.5px] font-black fill-charcoal uppercase tracking-[0.12em] select-none">
                    <textPath href="#circular-text-path-focus" startOffset="0%">
                      • FOCUS ACTIVE • CLICK TO EXIT •
                    </textPath>
                  </text>
                </svg>

                {/* Central Circle Button */}
                <button
                  onClick={handleToggleFocusMode}
                  className="absolute w-12 h-12 bg-secondary-yellow hover:bg-secondary-container border-3 border-charcoal rounded-full flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer"
                  title="Focus mode active. Click to restore full navigation."
                >
                  <span className="material-symbols-outlined text-charcoal text-lg font-black block select-none">
                    center_focus_strong
                  </span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Global Floating Ollie Assistant Widget */}
      <OllieAssistant />

      {/* Subtle Daily Login Streak Notification Toast */}
      <DailyStreakToast setActiveTab={setActiveTab} />

      {/* Global Keyboard Shortcut Manager (Keydown Listeners, HUD Toasts & Interactive Cheat Sheet) */}
      <KeyboardShortcutManager
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isFocusMode={isFocusMode}
        setIsFocusMode={setIsFocusMode}
        isSidebarMinimized={isSidebarMinimized}
        setIsSidebarMinimized={setIsSidebarMinimized}
        currentThemeId={currentThemeId}
        onThemeChange={handleThemeChange}
        onOpenCommandModal={() => setIsCommandModalOpen(true)}
        onAddXp={handleAddXp}
      />

      {/* Ollie Voice Command Cheat Sheet Modal */}
      <OllieCommandModal
        isOpen={isCommandModalOpen}
        onClose={() => setIsCommandModalOpen(false)}
        onExecuteCommand={handleExecuteVoiceCommand}
        onAddXp={handleAddXp}
      />
    </div>
  );
}
