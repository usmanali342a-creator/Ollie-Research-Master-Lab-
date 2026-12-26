import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Keyboard,
  X,
  Search,
  Zap,
  Sparkles,
  BookOpen,
  LayoutDashboard,
  Compass,
  FileSpreadsheet,
  Download,
  Dna,
  Bot,
  Sliders,
  Moon,
  Sun,
  Eye,
  PanelLeftClose,
  PanelLeftOpen,
  Volume2,
  VolumeX,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  Flame,
} from "lucide-react";

export interface ShortcutDefinition {
  id: string;
  name: string;
  category: "Tools & Generators" | "Research & Synthesis" | "Navigation & UI" | "System Actions";
  description: string;
  keys: string[];
  tabId?: string;
  action?: "toggle-sidebar" | "toggle-theme" | "toggle-focus" | "open-command" | "open-assistant" | "focus-search";
  icon: React.ReactNode;
  badge?: string;
}

interface KeyboardShortcutManagerProps {
  activeTab: string;
  setActiveTab: (tabId: string) => void;
  isFocusMode: boolean;
  setIsFocusMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  isSidebarMinimized: boolean;
  setIsSidebarMinimized: (val: boolean | ((prev: boolean) => boolean)) => void;
  currentThemeId: string;
  onThemeChange: (themeId: string) => void;
  onOpenCommandModal?: () => void;
  onAddXp?: (amount: number) => void;
}

export default function KeyboardShortcutManager({
  activeTab,
  setActiveTab,
  isFocusMode,
  setIsFocusMode,
  isSidebarMinimized,
  setIsSidebarMinimized,
  currentThemeId,
  onThemeChange,
  onOpenCommandModal,
  onAddXp,
}: KeyboardShortcutManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [hudNotification, setHudNotification] = useState<{
    title: string;
    keys: string[];
    icon: React.ReactNode;
  } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem("ollie-shortcuts-sound") !== "false";
  });
  const [hudEnabled, setHudEnabled] = useState<boolean>(() => {
    return localStorage.getItem("ollie-shortcuts-hud") !== "false";
  });

  // Detect Mac vs Windows/Linux
  const isMac = useMemo(() => {
    if (typeof navigator !== "undefined") {
      return /Mac|iPhone|iPod|iPad/.test(navigator.userAgent);
    }
    return false;
  }, []);

  const modKeyLabel = isMac ? "⌘" : "Ctrl";

  // Play subtle futuristic confirmation blip using Web Audio API
  const playSoundEffect = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08); // A5

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.13);
    } catch {
      // AudioContext may be restricted by autoplay policy before user gesture
    }
  }, [soundEnabled]);

  // Shortcut definitions catalog
  const shortcuts: ShortcutDefinition[] = useMemo(
    () => [
      {
        id: "topic-generator",
        name: "Topic Generator (Neural Synth)",
        category: "Tools & Generators",
        description: "Explore spark topics, node cloud clusters, and impact trends.",
        keys: [modKeyLabel, "Shift", "T"],
        tabId: "topics",
        icon: <Zap className="w-5 h-5 text-amber-500" />,
        badge: "Essential",
      },
      {
        id: "library",
        name: "Academic Vault (Library)",
        category: "Tools & Generators",
        description: "Organize, read, star, and cite your collected research documents.",
        keys: [modKeyLabel, "Shift", "L"],
        tabId: "library",
        icon: <BookOpen className="w-5 h-5 text-blue-500" />,
        badge: "Essential",
      },
      {
        id: "dashboard",
        name: "Dashboard Overview",
        category: "Navigation & UI",
        description: "Scholar XP progression, active quests, and analytics summary.",
        keys: [modKeyLabel, "Shift", "D"],
        tabId: "dashboard",
        icon: <LayoutDashboard className="w-5 h-5 text-emerald-500" />,
      },
      {
        id: "science-lab",
        name: "Science Intelligence Lab",
        category: "Research & Synthesis",
        description: "AlphaFold 3D protein structures, NCBI PubMed literature & pharmacology.",
        keys: [modKeyLabel, "Shift", "S"],
        tabId: "science",
        icon: <Dna className="w-5 h-5 text-teal-500" />,
        badge: "New",
      },
      {
        id: "title-analyzer",
        name: "Title Analyzer & Forge",
        category: "Tools & Generators",
        description: "Score, sharpen, and stress-test publication headlines.",
        keys: [modKeyLabel, "Shift", "A"],
        tabId: "title-analyzer",
        icon: <Sparkles className="w-5 h-5 text-indigo-500" />,
      },
      {
        id: "export-hub",
        name: "Publication & Export Hub",
        category: "System Actions",
        description: "Export high-resolution PDF, Word DOCX, PowerPoint & codebase ZIP.",
        keys: [modKeyLabel, "Shift", "E"],
        tabId: "export-hub",
        icon: <Download className="w-5 h-5 text-purple-500" />,
      },
      {
        id: "matrix",
        name: "Variable Matrix",
        category: "Research & Synthesis",
        description: "Extract and align empirical variables, metrics, and dataset points.",
        keys: [modKeyLabel, "Shift", "M"],
        tabId: "matrix",
        icon: <FileSpreadsheet className="w-5 h-5 text-orange-500" />,
      },
      {
        id: "roadmap",
        name: "Research Roadmap (Scholar Path)",
        category: "Research & Synthesis",
        description: "Interactive progression tree across Topic, Literature, and Methods.",
        keys: [modKeyLabel, "Shift", "R"],
        tabId: "roadmap",
        icon: <Compass className="w-5 h-5 text-rose-500" />,
      },
      {
        id: "chat",
        name: "Ask Ollie AI Research Chat",
        category: "Tools & Generators",
        description: "Synthesize findings, brainstorm hypotheses, and query citations.",
        keys: [modKeyLabel, "Shift", "C"],
        tabId: "chat",
        icon: <Bot className="w-5 h-5 text-cyan-500" />,
      },
      {
        id: "command-assistant",
        name: "Ollie AI Assistant & Voice Hub",
        category: "Navigation & UI",
        description: "Trigger floating AI Assistant or voice-guided command palette.",
        keys: [modKeyLabel, "K"],
        action: "open-assistant",
        icon: <Sparkles className="w-5 h-5 text-yellow-500" />,
      },
      {
        id: "toggle-sidebar",
        name: "Toggle Navigation Rail (Sidebar)",
        category: "Navigation & UI",
        description: "Minimize or expand side drawer for maximum viewing space.",
        keys: [modKeyLabel, "Shift", "B"],
        action: "toggle-sidebar",
        icon: isSidebarMinimized ? (
          <PanelLeftOpen className="w-5 h-5 text-blue-600" />
        ) : (
          <PanelLeftClose className="w-5 h-5 text-blue-600" />
        ),
      },
      {
        id: "toggle-theme",
        name: "Toggle UI Visual Theme",
        category: "Navigation & UI",
        description: "Switch between Classic Light and Midnight Dark aesthetics.",
        keys: [modKeyLabel, "Shift", "U"],
        action: "toggle-theme",
        icon: currentThemeId === "midnight" ? (
          <Sun className="w-5 h-5 text-amber-500" />
        ) : (
          <Moon className="w-5 h-5 text-indigo-500" />
        ),
      },
      {
        id: "toggle-focus",
        name: "Toggle Focus Mode (Distraction-Free)",
        category: "Navigation & UI",
        description: "Hide all sidebars and distractions for deep academic flow.",
        keys: [modKeyLabel, "Shift", "Z"],
        action: "toggle-focus",
        icon: <Eye className="w-5 h-5 text-red-500" />,
      },
      {
        id: "focus-search",
        name: "Focus Global Search Bar",
        category: "Navigation & UI",
        description: "Instantly jump to search bar to query papers, tags, and tools.",
        keys: ["/"],
        action: "focus-search",
        icon: <Search className="w-5 h-5 text-gray-600" />,
      },
      {
        id: "shortcut-manager",
        name: "Open Shortcut Manager (Cheat Sheet)",
        category: "System Actions",
        description: "View and execute all available global keyboard shortcuts.",
        keys: [modKeyLabel, "/"],
        action: "open-command",
        icon: <Keyboard className="w-5 h-5 text-charcoal" />,
      },
    ],
    [modKeyLabel, isSidebarMinimized, currentThemeId]
  );

  // Trigger HUD notification
  const triggerHud = useCallback(
    (title: string, keys: string[], icon: React.ReactNode) => {
      if (!hudEnabled) return;
      setHudNotification({ title, keys, icon });
      playSoundEffect();
    },
    [hudEnabled, playSoundEffect]
  );

  // Auto-dismiss HUD
  useEffect(() => {
    if (!hudNotification) return;
    const timer = setTimeout(() => {
      setHudNotification(null);
    }, 2000);
    return () => clearTimeout(timer);
  }, [hudNotification]);

  // Execute an action from a shortcut
  const executeShortcut = useCallback(
    (item: ShortcutDefinition) => {
      if (item.tabId) {
        setActiveTab(item.tabId);
        triggerHud(`Jumped to ${item.name}`, item.keys, item.icon);
        if (onAddXp) onAddXp(5);
      } else if (item.action) {
        switch (item.action) {
          case "toggle-sidebar":
            setIsSidebarMinimized((prev) => !prev);
            triggerHud(
              isSidebarMinimized ? "Expanded Sidebar" : "Collapsed Sidebar",
              item.keys,
              item.icon
            );
            break;
          case "toggle-theme": {
            const nextTheme = currentThemeId === "midnight" ? "default" : "midnight";
            onThemeChange(nextTheme);
            triggerHud(`Switched Theme to ${nextTheme}`, item.keys, item.icon);
            break;
          }
          case "toggle-focus":
            setIsFocusMode((prev) => !prev);
            triggerHud(
              isFocusMode ? "Exited Focus Mode" : "Entered Focus Mode",
              item.keys,
              item.icon
            );
            break;
          case "open-assistant":
            window.dispatchEvent(new CustomEvent("open-ollie-assistant"));
            triggerHud("Opened AI Assistant", item.keys, item.icon);
            break;
          case "open-command":
            setIsOpen(true);
            break;
          case "focus-search": {
            const input = document.getElementById("global-search-input");
            input?.focus();
            triggerHud("Focused Global Search", item.keys, item.icon);
            break;
          }
        }
      }
    },
    [
      setActiveTab,
      triggerHud,
      onAddXp,
      setIsSidebarMinimized,
      isSidebarMinimized,
      currentThemeId,
      onThemeChange,
      setIsFocusMode,
      isFocusMode,
    ]
  );

  // Main global keydown listener
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInputFocused =
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          (activeEl as HTMLElement).isContentEditable);

      // 1. ESCAPE key: close shortcut modal or blur input
      if (e.key === "Escape") {
        if (isOpen) {
          e.preventDefault();
          setIsOpen(false);
          return;
        }
        if (isInputFocused) {
          (activeEl as HTMLElement).blur();
          return;
        }
      }

      // Check modifier: Ctrl or Cmd
      const hasMod = e.ctrlKey || e.metaKey;

      // 2. Question mark '?' or 'Ctrl+/' to toggle Shortcut Manager
      if (
        (hasMod && (e.key === "/" || e.key === "?")) ||
        (!isInputFocused && !hasMod && !e.altKey && e.key === "?")
      ) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        playSoundEffect();
        return;
      }

      // 3. Single key '/' to focus search when not typing
      if (!isInputFocused && !hasMod && !e.shiftKey && !e.altKey && e.key === "/") {
        e.preventDefault();
        const searchInput = document.getElementById("global-search-input");
        searchInput?.focus();
        triggerHud("Focused Global Search", ["/"], <Search className="w-4 h-4" />);
        return;
      }

      // 4. Ctrl+K or Cmd+K: Open Ollie Assistant / Command Palette
      if (hasMod && !e.shiftKey && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("open-ollie-assistant"));
        triggerHud("Opened Ollie Assistant", [modKeyLabel, "K"], <Sparkles className="w-4 h-4 text-amber-500" />);
        return;
      }

      // 5. Ctrl + Shift + [Key] Combinations (Global Shortcuts)
      if (hasMod && e.shiftKey) {
        const key = e.key.toUpperCase();

        switch (key) {
          // USER REQUEST: Topic Generator (Ctrl+Shift+T)
          case "T": {
            e.preventDefault();
            setActiveTab("topics");
            triggerHud(
              "Topic Generator Activated",
              [modKeyLabel, "Shift", "T"],
              <Zap className="w-5 h-5 text-amber-500" />
            );
            if (onAddXp) onAddXp(10);
            break;
          }

          // USER REQUEST: Library (Ctrl+Shift+L)
          case "L": {
            e.preventDefault();
            setActiveTab("library");
            triggerHud(
              "Academic Vault (Library) Activated",
              [modKeyLabel, "Shift", "L"],
              <BookOpen className="w-5 h-5 text-blue-500" />
            );
            if (onAddXp) onAddXp(10);
            break;
          }

          // Dashboard (Ctrl+Shift+D)
          case "D": {
            e.preventDefault();
            setActiveTab("dashboard");
            triggerHud(
              "Dashboard Overview Activated",
              [modKeyLabel, "Shift", "D"],
              <LayoutDashboard className="w-5 h-5 text-emerald-500" />
            );
            break;
          }

          // Science Intelligence Lab (Ctrl+Shift+S)
          case "S": {
            e.preventDefault();
            setActiveTab("science");
            triggerHud(
              "Science Intelligence Lab Activated",
              [modKeyLabel, "Shift", "S"],
              <Dna className="w-5 h-5 text-teal-500" />
            );
            break;
          }

          // Title Analyzer & Forge (Ctrl+Shift+A)
          case "A": {
            e.preventDefault();
            setActiveTab("title-analyzer");
            triggerHud(
              "Title Analyzer Activated",
              [modKeyLabel, "Shift", "A"],
              <Sparkles className="w-5 h-5 text-indigo-500" />
            );
            break;
          }

          // Export Hub (Ctrl+Shift+E)
          case "E": {
            e.preventDefault();
            setActiveTab("export-hub");
            triggerHud(
              "Publication & Export Hub Activated",
              [modKeyLabel, "Shift", "E"],
              <Download className="w-5 h-5 text-purple-500" />
            );
            break;
          }

          // Variable Matrix (Ctrl+Shift+M)
          case "M": {
            e.preventDefault();
            setActiveTab("matrix");
            triggerHud(
              "Variable Matrix Activated",
              [modKeyLabel, "Shift", "M"],
              <FileSpreadsheet className="w-5 h-5 text-orange-500" />
            );
            break;
          }

          // Research Roadmap (Ctrl+Shift+R)
          case "R": {
            e.preventDefault();
            setActiveTab("roadmap");
            triggerHud(
              "Research Roadmap Activated",
              [modKeyLabel, "Shift", "R"],
              <Compass className="w-5 h-5 text-rose-500" />
            );
            break;
          }

          // Ask Ollie Chat (Ctrl+Shift+C)
          case "C": {
            e.preventDefault();
            setActiveTab("chat");
            triggerHud(
              "Ask Ollie AI Chat Activated",
              [modKeyLabel, "Shift", "C"],
              <Bot className="w-5 h-5 text-cyan-500" />
            );
            break;
          }

          // Toggle Navigation Sidebar (Ctrl+Shift+B)
          case "B": {
            e.preventDefault();
            setIsSidebarMinimized((prev) => !prev);
            triggerHud(
              isSidebarMinimized ? "Sidebar Expanded" : "Sidebar Collapsed",
              [modKeyLabel, "Shift", "B"],
              <PanelLeftClose className="w-5 h-5 text-blue-500" />
            );
            break;
          }

          // Toggle Theme (Ctrl+Shift+U)
          case "U": {
            e.preventDefault();
            const nextTheme = currentThemeId === "midnight" ? "default" : "midnight";
            onThemeChange(nextTheme);
            triggerHud(
              `Theme Changed to ${nextTheme === "midnight" ? "Midnight Dark" : "Classic Light"}`,
              [modKeyLabel, "Shift", "U"],
              nextTheme === "midnight" ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-amber-500" />
            );
            break;
          }

          // Toggle Focus Mode (Ctrl+Shift+Z)
          case "Z": {
            e.preventDefault();
            setIsFocusMode((prev) => !prev);
            triggerHud(
              isFocusMode ? "Focus Mode Exited" : "Focus Mode Activated",
              [modKeyLabel, "Shift", "Z"],
              <Eye className="w-5 h-5 text-red-500" />
            );
            break;
          }

          // Help / Shortcuts Modal (Ctrl+Shift+?)
          case "?":
          case "/": {
            e.preventDefault();
            setIsOpen((prev) => !prev);
            break;
          }

          default:
            break;
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [
    isOpen,
    isMac,
    modKeyLabel,
    setActiveTab,
    setIsFocusMode,
    isFocusMode,
    setIsSidebarMinimized,
    isSidebarMinimized,
    currentThemeId,
    onThemeChange,
    triggerHud,
    playSoundEffect,
    onAddXp,
  ]);

  // Listen to custom event to open shortcut manager from any component
  useEffect(() => {
    const handleOpenModal = () => setIsOpen(true);
    window.addEventListener("open-keyboard-shortcuts", handleOpenModal);
    return () => window.removeEventListener("open-keyboard-shortcuts", handleOpenModal);
  }, []);

  // Filtered shortcuts based on category and search query
  const filteredShortcuts = useMemo(() => {
    return shortcuts.filter((sc) => {
      const matchesCategory = selectedCategory === "All" || sc.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        sc.name.toLowerCase().includes(q) ||
        sc.description.toLowerCase().includes(q) ||
        sc.keys.some((k) => k.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [shortcuts, selectedCategory, searchQuery]);

  const categories = ["All", "Tools & Generators", "Research & Synthesis", "Navigation & UI", "System Actions"];

  return (
    <>
      {/* Real-time HUD Toast (Neobrutalist Floating Pill) */}
      <AnimatePresence>
        {hudNotification && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="fixed bottom-7 right-7 z-[9999] pointer-events-none select-none"
          >
            <div className="bg-charcoal text-white border-3 border-secondary-yellow px-4 py-3 rounded-2xl shadow-[5px_5px_0px_0px_var(--secondary-yellow,#fdd400)] flex items-center gap-3">
              <div className="p-2 bg-secondary-yellow text-charcoal rounded-xl border border-charcoal flex items-center justify-center">
                {hudNotification.icon}
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-secondary-yellow font-black">
                  Shortcut Activated
                </div>
                <div className="text-xs font-display font-black text-white">
                  {hudNotification.title}
                </div>
              </div>
              <div className="flex items-center gap-1 ml-2">
                {hudNotification.keys.map((k, i) => (
                  <kbd
                    key={i}
                    className="px-2 py-1 text-[10px] font-mono font-black bg-white/20 border border-white/30 text-white rounded-lg shadow-inner"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Shortcut Manager Modal (Cheat Sheet & Fast Launcher) */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-charcoal/60 backdrop-blur-sm"
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
              className="relative w-full max-w-3xl bg-surface border-4 border-charcoal rounded-3xl p-6 sm:p-8 shadow-[8px_8px_0px_0px_var(--charcoal)] z-10 max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-5 border-b-3 border-charcoal">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-secondary-yellow border-3 border-charcoal flex items-center justify-center shadow-[3px_3px_0px_0px_var(--charcoal)] shrink-0">
                    <Keyboard className="w-6 h-6 text-charcoal stroke-[2.5]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl sm:text-2xl font-display font-black text-charcoal uppercase tracking-tight">
                        Global Keyboard Shortcuts
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-300 border-2 border-charcoal font-mono text-[10px] font-black uppercase text-charcoal">
                        Active
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium">
                      Press key combinations from anywhere in Ollie to instantly navigate or trigger tools.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-xl bg-tertiary-red text-white border-2 border-charcoal flex items-center justify-center hover:bg-red-600 shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer shrink-0"
                  title="Close (Escape)"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Toolbar: Search, Preferences & Filter Pills */}
              <div className="py-4 space-y-3">
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  {/* Search input */}
                  <div className="relative flex-1 w-full">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search shortcuts by name or key (e.g. 'Topic', 'Shift', 'L')..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-charcoal bg-white font-medium text-xs sm:text-sm text-charcoal placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary-yellow shadow-[2px_2px_0px_0px_var(--charcoal)]"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-charcoal"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Audio & HUD Toggles */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        const next = !soundEnabled;
                        setSoundEnabled(next);
                        localStorage.setItem("ollie-shortcuts-sound", String(next));
                        if (next) playSoundEffect();
                      }}
                      className={`px-3 py-2 rounded-xl border-2 border-charcoal text-xs font-display font-black uppercase flex items-center gap-1.5 transition-all cursor-pointer shadow-[2px_2px_0px_0px_var(--charcoal)] ${
                        soundEnabled ? "bg-secondary-yellow text-charcoal" : "bg-gray-100 text-gray-400"
                      }`}
                      title="Toggle sound feedback on shortcut execution"
                    >
                      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      <span className="hidden sm:inline">Audio</span>
                    </button>

                    <button
                      onClick={() => {
                        const next = !hudEnabled;
                        setHudEnabled(next);
                        localStorage.setItem("ollie-shortcuts-hud", String(next));
                      }}
                      className={`px-3 py-2 rounded-xl border-2 border-charcoal text-xs font-display font-black uppercase flex items-center gap-1.5 transition-all cursor-pointer shadow-[2px_2px_0px_0px_var(--charcoal)] ${
                        hudEnabled ? "bg-primary-blue text-white" : "bg-gray-100 text-gray-400"
                      }`}
                      title="Toggle floating HUD toast alerts"
                    >
                      <Zap className="w-4 h-4" />
                      <span className="hidden sm:inline">HUD Toast</span>
                    </button>
                  </div>
                </div>

                {/* Category Filter Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl border-2 border-charcoal text-xs font-display font-black uppercase whitespace-nowrap transition-all cursor-pointer ${
                        selectedCategory === cat
                          ? "bg-charcoal text-white shadow-[2px_2px_0px_0px_var(--secondary-yellow,#fdd400)] -translate-y-0.5"
                          : "bg-white text-charcoal hover:bg-yellow-50 shadow-[1px_1px_0px_0px_var(--charcoal)]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shortcuts Grid (Clickable cards that immediately trigger the action) */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 max-h-[460px]">
                {filteredShortcuts.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-charcoal/30 rounded-2xl bg-white/50">
                    <Keyboard className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="font-display font-bold text-sm text-charcoal">No matching shortcuts found</p>
                    <p className="text-xs text-gray-500">Try searching for "Topic", "Library", or "Shift"</p>
                  </div>
                ) : (
                  filteredShortcuts.map((sc) => {
                    const isCurrentTab = sc.tabId && sc.tabId === activeTab;
                    return (
                      <motion.div
                        key={sc.id}
                        whileHover={{ scale: 1.01, x: 2 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => {
                          executeShortcut(sc);
                          setIsOpen(false);
                        }}
                        className={`p-3.5 rounded-2xl border-2 border-charcoal transition-all cursor-pointer flex items-center justify-between gap-4 shadow-[2px_2px_0px_0px_var(--charcoal)] hover:shadow-[4px_4px_0px_0px_var(--charcoal)] ${
                          isCurrentTab
                            ? "bg-secondary-yellow/30 border-primary-blue"
                            : "bg-white hover:bg-yellow-50/60"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 rounded-xl bg-gray-50 border-2 border-charcoal shrink-0">
                            {sc.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-display font-black text-xs sm:text-sm text-charcoal">
                                {sc.name}
                              </span>
                              {sc.badge && (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase bg-primary-blue text-white border border-charcoal">
                                  {sc.badge}
                                </span>
                              )}
                              {isCurrentTab && (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase bg-emerald-400 text-charcoal border border-charcoal">
                                  Current Tab
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] sm:text-xs text-gray-600 truncate max-w-sm sm:max-w-md">
                              {sc.description}
                            </p>
                          </div>
                        </div>

                        {/* Key badges */}
                        <div className="flex items-center gap-1 shrink-0">
                          {sc.keys.map((k, idx) => (
                            <React.Fragment key={idx}>
                              <kbd className="px-2.5 py-1 text-xs font-mono font-black bg-gray-100 text-charcoal border-2 border-charcoal rounded-lg shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] select-none">
                                {k}
                              </kbd>
                              {idx < sc.keys.length - 1 && (
                                <span className="text-gray-400 font-mono text-xs">+</span>
                              )}
                            </React.Fragment>
                          ))}
                          <ArrowRight className="w-4 h-4 text-gray-400 ml-2 hidden sm:block opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>

              {/* Footer Tip */}
              <div className="pt-4 mt-2 border-t-2 border-charcoal flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 font-medium">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>
                    Pro-tip: Press <kbd className="px-1.5 py-0.5 bg-gray-200 border border-charcoal rounded text-[10px] font-mono font-bold text-charcoal">Ctrl+Shift+T</kbd> for Topic Generator or <kbd className="px-1.5 py-0.5 bg-gray-200 border border-charcoal rounded text-[10px] font-mono font-bold text-charcoal">Ctrl+Shift+L</kbd> for Library anytime.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span>Press</span>
                  <kbd className="px-1.5 py-0.5 bg-gray-200 border border-charcoal rounded text-[10px] font-mono font-bold text-charcoal">
                    Esc
                  </kbd>
                  <span>to dismiss</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
