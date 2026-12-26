import React, { useState, useEffect } from "react";
import { Article } from "../types";
import DailyBrief from "./DailyBrief";
import AcademicHeadlines from "./AcademicHeadlines";
import DailyScholarlyStreak from "./DailyScholarlyStreak";
import OllieStreakBadge, { StreakBadgeTier, STREAK_BADGES_DATA } from "./OllieStreakBadge";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  TrendingUp, 
  Plus, 
  Minus, 
  CheckCircle2, 
  Award, 
  BookOpen, 
  Quote, 
  StickyNote, 
  Flame,
  Info,
  Clock,
  FileText,
  FileSearch,
  ScanText,
  Scan,
} from "lucide-react";
import { formatReadTime, calculateArticleWordCount } from "../lib/readTimeHelper";

interface DashboardTabProps {
  articles: Article[];
  setActiveTab: (tab: string) => void;
  onAddNote: () => void;
  onScanFile: () => void;
  onAddXp?: (amount: number) => void;
  isFocusMode?: boolean;
  onToggleFocusMode?: () => void;
  xp?: number;
  recentSearches?: string[];
  onAskOllie?: (query: string) => void;
}

interface GoalState {
  current: number;
  target: number;
  name: string;
  icon: React.ReactNode;
  color: string;
}

interface Goals {
  articlesRead: GoalState;
  citationsAdded: GoalState;
  notesTaken: GoalState;
}

export default function DashboardTab({ 
  articles, 
  setActiveTab, 
  onAddNote, 
  onScanFile, 
  onAddXp,
  isFocusMode = false,
  onToggleFocusMode = () => {},
  xp = 14500,
  recentSearches = [],
  onAskOllie
}: DashboardTabProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [equippedStreakBadge, setEquippedStreakBadge] = useState<StreakBadgeTier | null>(() => {
    return (localStorage.getItem("ollie-equipped-streak-badge") as StreakBadgeTier) || null;
  });

  useEffect(() => {
    const handleBadgeChange = (e: CustomEvent) => {
      setEquippedStreakBadge(e.detail || null);
    };
    window.addEventListener("ollie-streak-badge-changed", handleBadgeChange as EventListener);
    return () => {
      window.removeEventListener("ollie-streak-badge-changed", handleBadgeChange as EventListener);
    };
  }, []);

  const handleScanClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(0);

    const startTime = Date.now();
    const duration = 1800;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(Math.floor((elapsed / duration) * 100), 100);
      setScanProgress(progress);

      if (elapsed >= duration) {
        clearInterval(interval);
        setIsScanning(false);
        setScanProgress(0);
        onScanFile();
      }
    }, 30);
  };

  const currentLevel = Math.floor(xp / 1000) + 1;
  const levelXpProgress = xp % 1000;
  const xpNeeded = 1000 - levelXpProgress;
  const progressPercent = (levelXpProgress / 1000) * 100;

  let rankTitle = "Junior Scholar";
  if (currentLevel >= 20) rankTitle = "Distinguished Fellow";
  else if (currentLevel >= 15) rankTitle = "Senior Scholar";
  else if (currentLevel >= 10) rankTitle = "Research Associate";
  else if (currentLevel >= 5) rankTitle = "Academic Apprentice";

  const [goals, setGoals] = useState<Goals>(() => {
    const saved = localStorage.getItem("ollie-daily-goals");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          articlesRead: {
            ...parsed.articlesRead,
            name: "Articles Read",
            icon: <BookOpen className="w-5 h-5 text-white" />,
            color: "bg-primary-blue text-white",
          },
          citationsAdded: {
            ...parsed.citationsAdded,
            name: "Citations Added",
            icon: <Quote className="w-5 h-5 text-charcoal" />,
            color: "bg-secondary-yellow text-charcoal",
          },
          notesTaken: {
            ...parsed.notesTaken,
            name: "Notes Crafted",
            icon: <StickyNote className="w-5 h-5 text-white" />,
            color: "bg-tertiary-red text-white",
          },
        };
      } catch (e) {}
    }
    return {
      articlesRead: {
        current: 1,
        target: 3,
        name: "Articles Read",
        icon: <BookOpen className="w-5 h-5 text-white" />,
        color: "bg-primary-blue text-white",
      },
      citationsAdded: {
        current: 2,
        target: 5,
        name: "Citations Added",
        icon: <Quote className="w-5 h-5 text-charcoal" />,
        color: "bg-secondary-yellow text-charcoal",
      },
      notesTaken: {
        current: 1,
        target: 4,
        name: "Notes Crafted",
        icon: <StickyNote className="w-5 h-5 text-white" />,
        color: "bg-tertiary-red text-white",
      },
    };
  });

  const [rewardedGoals, setRewardedGoals] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem("ollie-rewarded-goals");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      articlesRead: false,
      citationsAdded: false,
      notesTaken: false
    };
  });

  const [weeklyHistory] = useState(() => {
    const saved = localStorage.getItem("ollie-weekly-history");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      { day: "Mon", articles: 2, citations: 4, notes: 3 },
      { day: "Tue", articles: 3, citations: 6, notes: 2 },
      { day: "Wed", articles: 1, citations: 2, notes: 1 },
      { day: "Thu", articles: 4, citations: 8, notes: 5 },
      { day: "Fri", articles: 2, citations: 5, notes: 3 },
      { day: "Sat", articles: 0, citations: 1, notes: 2 },
      { day: "Sun", articles: 1, citations: 2, notes: 1 },
    ];
  });

  const [activeMetric, setActiveMetric] = useState<"total" | "articles" | "citations" | "notes">("total");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const todayName = daysOfWeek[new Date().getDay()];

  const chartData = weeklyHistory.map((h) => {
    if (h.day === todayName) {
      return {
        ...h,
        articles: goals.articlesRead.current,
        citations: goals.citationsAdded.current,
        notes: goals.notesTaken.current,
      };
    }
    return h;
  });

  const getBarValue = (item: typeof chartData[0]) => {
    switch (activeMetric) {
      case "articles":
        return item.articles;
      case "citations":
        return item.citations;
      case "notes":
        return item.notes;
      case "total":
      default:
        return item.articles + item.citations + item.notes;
    }
  };

  const updateGoal = (key: keyof Goals, amount: number) => {
    setGoals((prev) => {
      const targetGoal = prev[key];
      const newCurrent = Math.max(0, targetGoal.current + amount);
      const updated = {
        ...prev,
        [key]: { ...targetGoal, current: newCurrent }
      };

      const serializable = {
        articlesRead: { current: updated.articlesRead.current, target: updated.articlesRead.target },
        citationsAdded: { current: updated.citationsAdded.current, target: updated.citationsAdded.target },
        notesTaken: { current: updated.notesTaken.current, target: updated.notesTaken.target },
      };
      localStorage.setItem("ollie-daily-goals", JSON.stringify(serializable));

      if (newCurrent >= targetGoal.target && targetGoal.current < targetGoal.target) {
        if (!rewardedGoals[key]) {
          if (onAddXp) {
            onAddXp(100);
          }
          setRewardedGoals((rg) => {
            const nextRg = { ...rg, [key]: true };
            localStorage.setItem("ollie-rewarded-goals", JSON.stringify(nextRg));
            return nextRg;
          });
        }
      } else if (newCurrent < targetGoal.target && rewardedGoals[key]) {
        setRewardedGoals((rg) => {
          const nextRg = { ...rg, [key]: false };
          localStorage.setItem("ollie-rewarded-goals", JSON.stringify(nextRg));
          return nextRg;
        });
      }

      if (amount > 0 && onAddXp) {
        onAddXp(15);
      }

      return updated;
    });
  };

  const handleReset = () => {
    const resetGoals = {
      articlesRead: { ...goals.articlesRead, current: 0 },
      citationsAdded: { ...goals.citationsAdded, current: 0 },
      notesTaken: { ...goals.notesTaken, current: 0 },
    };
    setGoals(resetGoals);
    const serializable = {
      articlesRead: { current: 0, target: goals.articlesRead.target },
      citationsAdded: { current: 0, target: goals.citationsAdded.target },
      notesTaken: { current: 0, target: goals.notesTaken.target },
    };
    localStorage.setItem("ollie-daily-goals", JSON.stringify(serializable));

    const resetRewards = {
      articlesRead: false,
      citationsAdded: false,
      notesTaken: false
    };
    setRewardedGoals(resetRewards);
    localStorage.setItem("ollie-rewarded-goals", JSON.stringify(resetRewards));
  };

  const svgWidth = 400;
  const svgHeight = 180;
  const paddingLeft = 35;
  const paddingRight = 15;
  const paddingTop = 25;
  const paddingBottom = 30;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  const maxVal = Math.max(...chartData.map(getBarValue), 4);
  const stepX = chartWidth / 7;
  const barWidth = 24;

  const hoveredDay = hoveredIndex !== null ? chartData[hoveredIndex] : null;
  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-4 border-charcoal pb-6">
        <div>
          <h2 className="font-display text-4xl md:text-5xl font-extrabold text-charcoal tracking-tight mb-2">
            Hi, Scholar!
          </h2>
          <p className="font-body text-md md:text-lg text-gray-600 italic">
            "The beautiful thing about learning is that no one can take it away from you." — B.B. King
          </p>
        </div>

        {/* Focus Mode Quick Card */}
        <div className="flex items-center gap-4 bg-white border-4 border-charcoal p-3 sm:p-4 rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] shrink-0 w-full md:w-auto">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] transition-colors ${isFocusMode ? "bg-tertiary-red text-white animate-pulse" : "bg-secondary-yellow text-charcoal"}`}>
              <span className="material-symbols-outlined text-2xl font-bold block select-none">
                {isFocusMode ? "visibility_off" : "visibility"}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-display text-sm font-black uppercase text-charcoal leading-none">
                  Focus Mode
                </h4>
                {isFocusMode && (
                  <span className="text-[9px] font-black bg-tertiary-red text-white px-1.5 py-0.5 rounded border border-charcoal tracking-wider leading-none">
                    ON
                  </span>
                )}
              </div>
              <p className="font-sans text-[11px] text-gray-500 font-semibold leading-tight mt-1">
                {isFocusMode ? "Sidebar hidden. Deep focus active." : "Hide distractions for deep research."}
              </p>
            </div>
          </div>
          
          <button
            onClick={onToggleFocusMode}
            className={`ml-auto px-4 py-2 border-2 border-charcoal rounded-xl font-display text-[10px] font-black uppercase transition-all active:translate-y-0.5 shadow-[2px_2px_0px_0px_var(--charcoal)] cursor-pointer flex items-center gap-1.5 ${
              isFocusMode 
                ? "bg-tertiary-red text-white hover:bg-red-600" 
                : "bg-white text-charcoal hover:bg-slate-50"
            }`}
          >
            <span className="material-symbols-outlined text-xs font-bold block">
              {isFocusMode ? "fullscreen_exit" : "fullscreen"}
            </span>
            {isFocusMode ? "Exit" : "Focus"}
          </button>
        </div>
      </div>

      {/* Visual Scholar Level Progress Bar */}
      <div id="scholar-progress-container" className="bg-white border-4 border-charcoal p-5 rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 relative overflow-hidden transition-all duration-300 hover:shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-x-0.5 hover:-translate-y-0.5">
        {/* Left Side: Level badge & rank title */}
        <div className="flex items-center gap-4 shrink-0">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: [0, -5, 5, 0] }}
            transition={{ duration: 0.3 }}
            className="w-14 h-14 rounded-2xl bg-secondary-yellow border-2 border-charcoal flex items-center justify-center text-charcoal shadow-[3px_3px_0px_0px_var(--charcoal)] shrink-0 cursor-pointer"
          >
            {equippedStreakBadge ? (
              <OllieStreakBadge
                tier={equippedStreakBadge}
                size={44}
                unlocked={true}
                isEquipped={true}
                animated={false}
              />
            ) : (
              <Award className="w-8 h-8 stroke-[2.5]" />
            )}
          </motion.div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display text-lg font-black uppercase text-charcoal">Scholar Level {currentLevel}</span>
              <span className="text-[9px] font-black bg-primary-blue text-white px-1.5 py-0.5 rounded border border-charcoal uppercase tracking-wider leading-none">
                Rank {currentLevel}
              </span>
              {equippedStreakBadge && (
                <span className="text-[9px] font-black bg-amber-400 text-charcoal px-1.5 py-0.5 rounded border border-charcoal uppercase tracking-wider leading-none flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>{STREAK_BADGES_DATA[equippedStreakBadge]?.name}</span>
                </span>
              )}
            </div>
            <p className="font-sans text-xs text-gray-500 font-bold uppercase tracking-wider mt-0.5">
              {rankTitle}
            </p>
          </div>
        </div>

        {/* Center/Right Side: Visual Progress Bar */}
        <div className="flex-grow flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
          <div className="w-full flex-grow flex flex-col gap-1.5">
            <div className="flex justify-between items-baseline">
              <span className="font-mono text-[10px] font-black uppercase text-gray-400">
                Level Progress
              </span>
              <span className="font-mono text-xs font-black text-charcoal bg-slate-100 border-2 border-charcoal px-2 py-0.5 rounded-lg shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                {levelXpProgress} / 1000 XP
              </span>
            </div>

            {/* Custom Neobrutalist Progress Track */}
            <div id="scholar-progress-track" className="w-full bg-slate-100 h-6 rounded-xl border-2 border-charcoal overflow-hidden relative shadow-[inset_2px_2px_4px_rgba(0,0,0,0.06)]">
              <motion.div 
                id="scholar-progress-bar"
                className="h-full bg-emerald-400 progress-stripe border-r-2 border-charcoal"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ type: "spring", stiffness: 100, damping: 15 }}
              />
            </div>
          </div>

          {/* XP remaining count summary */}
          <div className="bg-slate-50 border-2 border-charcoal border-dashed p-3 rounded-xl flex flex-col justify-center items-center text-center shrink-0 min-w-[150px] w-full md:w-auto">
            <span className="font-display text-lg font-black text-charcoal leading-none">
              {xpNeeded} XP
            </span>
            <span className="font-sans text-[9px] font-black uppercase text-gray-400 tracking-wider mt-1">
              To Level {currentLevel + 1}
            </span>
            <div className="mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-mono text-[9px] font-bold text-gray-500">
                Total: {xp.toLocaleString()} XP
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Scholarly Streak & Attendance Calendar */}
      <DailyScholarlyStreak
        xp={xp}
        onAddXp={onAddXp}
        setActiveTab={setActiveTab}
      />

      {/* Bento Grid Summary Stats (Screen 1) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Topic Success Rate */}
        <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 transition-all relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-100 border-2 border-charcoal rounded-2xl text-primary-blue shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <span className="material-symbols-outlined font-bold text-2xl">trending_up</span>
            </div>
            <span className="bg-charcoal text-white font-mono text-[10px] font-black uppercase px-2.5 py-1 rounded-full border border-charcoal">
              +12% vs last week
            </span>
          </div>
          <h3 className="font-display font-black text-3xl text-charcoal mb-1">94%</h3>
          <p className="font-mono text-xs font-black uppercase text-gray-500 tracking-wider mb-4">
            Topic Success Rate
          </p>
          <div className="h-3.5 w-full bg-slate-100 border-2 border-charcoal rounded-full overflow-hidden p-0.5">
            <div className="h-full bg-primary-blue rounded-full w-[94%]" />
          </div>
        </div>

        {/* Title Strength Card */}
        <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 transition-all relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-yellow-100 border-2 border-charcoal rounded-2xl text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <span className="material-symbols-outlined font-bold text-2xl">bolt</span>
            </div>
            <span className="bg-secondary-yellow text-charcoal border-2 border-charcoal font-mono text-[10px] font-black uppercase px-2.5 py-1 rounded-full shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
              Elite Strength
            </span>
          </div>
          <h3 className="font-display font-black text-3xl text-charcoal mb-1">8.5 / 10</h3>
          <p className="font-mono text-xs font-black uppercase text-gray-500 tracking-wider mb-4">
            Title Strength
          </p>
          <div className="h-3.5 w-full bg-slate-100 border-2 border-charcoal rounded-full overflow-hidden p-0.5">
            <div className="h-full bg-secondary-yellow rounded-full w-[85%]" />
          </div>
        </div>

        {/* Database Reach Card */}
        <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 transition-all relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-red-100 border-2 border-charcoal rounded-2xl text-tertiary-red shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <span className="material-symbols-outlined font-bold text-2xl">public</span>
            </div>
            <span className="bg-tertiary-red text-white border border-charcoal font-mono text-[10px] font-black uppercase px-2.5 py-1 rounded-full">
              Global Access
            </span>
          </div>
          <h3 className="font-display font-black text-3xl text-charcoal mb-1">42.1k</h3>
          <p className="font-mono text-xs font-black uppercase text-gray-500 tracking-wider mb-4">
            Database Reach
          </p>
          <div className="h-3.5 w-full bg-slate-100 border-2 border-charcoal rounded-full overflow-hidden p-0.5">
            <div className="h-full bg-tertiary-red rounded-full w-[65%]" />
          </div>
        </div>
      </div>



      {/* Daily Brief Component */}
      <DailyBrief
        articles={articles}
        recentSearches={recentSearches}
        setActiveTab={setActiveTab}
        onAskOllie={onAskOllie}
      />

      {/* Academic Journal Headlines with Search Grounding */}
      <AcademicHeadlines
        articles={articles}
        recentSearches={recentSearches}
        onAskOllie={onAskOllie}
        setActiveTab={setActiveTab}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Research Progress Bento Box */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="chunky-stroke-4 bg-white rounded-2xl neo-shadow-lg overflow-hidden">
            <div className="bg-primary-blue px-6 py-4 border-b-4 border-charcoal flex items-center justify-between">
              <h3 className="text-white font-display text-xl md:text-2xl font-bold uppercase tracking-wide">
                Current Project: Quantum Ethics
              </h3>
              <span className="bg-secondary-yellow text-charcoal px-4 py-1 rounded-full font-display text-xs font-bold border-2 border-on-surface uppercase tracking-widest">
                Active
              </span>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <p className="font-display text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Overall Progress</p>
                  <p className="font-display text-3xl md:text-4xl font-black">68% Complete</p>
                </div>
                <p className="font-display text-primary font-bold text-sm">12/18 Tasks</p>
              </div>

              {/* Progress Bar */}
              <div className="h-10 w-full bg-slate-100 rounded-full chunky-stroke overflow-hidden relative">
                <div 
                  className="h-full bg-secondary-container progress-stripe border-r-4 border-charcoal" 
                  style={{ width: "68%" }}
                />
              </div>

              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div 
                  onClick={() => setActiveTab("library")} 
                  className="text-center p-4 bg-slate-50 rounded-xl chunky-stroke-2 hover:bg-blue-50 transition-colors cursor-pointer active:translate-y-1 active:shadow-none"
                >
                  <span className="material-symbols-outlined block text-primary text-3xl mb-1">description</span>
                  <p className="font-label-bold font-bold text-xs uppercase">4 Papers</p>
                </div>
                <div className="text-center p-4 bg-slate-50 rounded-xl chunky-stroke-2 hover:bg-red-50 transition-colors cursor-pointer" onClick={onAddNote}>
                  <span className="material-symbols-outlined block text-tertiary-red text-3xl mb-1">edit_note</span>
                  <p className="font-label-bold font-bold text-xs uppercase">24 Notes</p>
                </div>
                <div 
                  onClick={() => setActiveTab("profile")} 
                  className="text-center p-4 bg-slate-50 rounded-xl chunky-stroke-2 hover:bg-yellow-50 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined block text-secondary-yellow text-3xl mb-1">psychology</span>
                  <p className="font-label-bold font-bold text-xs uppercase">8 Ideas</p>
                </div>
                <div 
                  onClick={() => setActiveTab("library")} 
                  className="text-center p-4 bg-slate-50 rounded-xl chunky-stroke-2 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined block text-gray-500 text-3xl mb-1">share</span>
                  <p className="font-label-bold font-bold text-xs uppercase">2 Drafts</p>
                </div>
              </div>
            </div>
          </div>

          {/* Daily Research Goals & Weekly Mini Chart Section */}
          <div className="chunky-stroke-4 bg-white rounded-2xl neo-shadow-lg p-6 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-charcoal pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-secondary-container rounded-xl chunky-stroke-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-charcoal">
                  <Flame className="w-6 h-6 text-tertiary-red fill-tertiary-red animate-pulse" />
                </div>
                <div>
                  <h3 className="font-display text-xl md:text-2xl font-black text-charcoal">
                    Daily Research Goals
                  </h3>
                  <p className="font-sans text-xs text-gray-500 font-medium">
                    Boost your scholar streak. Earn 15 XP per action and 100 XP per met target!
                  </p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="self-start sm:self-auto px-3.5 py-1.5 border-2 border-charcoal rounded-lg bg-slate-50 hover:bg-slate-100 font-display text-[11px] font-bold uppercase tracking-wider text-charcoal transition-all active:translate-y-0.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
              >
                Reset Daily Goals
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              {/* Daily Goal Counters */}
              <div className="md:col-span-7 flex flex-col gap-4">
                {(Object.entries(goals) as [keyof Goals, GoalState][]).map(([key, goal]) => {
                  const percent = Math.min(100, (goal.current / goal.target) * 100);
                  const isMet = goal.current >= goal.target;

                  return (
                    <div 
                      key={key} 
                      className="flex flex-col p-4 bg-slate-50/50 border-2 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden group hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 ${goal.color} border-2 border-charcoal rounded-xl flex items-center justify-center text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]`}>
                            {goal.icon}
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-charcoal text-sm">
                              {goal.name}
                            </h4>
                            <p className="font-sans text-xs text-gray-500 font-medium">
                              Daily target: {goal.target}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <div className="text-right">
                            <span className="font-mono font-extrabold text-sm text-charcoal">
                              {goal.current} / {goal.target}
                            </span>
                            <div className="mt-0.5">
                              {isMet ? (
                                <span className="inline-flex items-center gap-1 bg-green-100 border border-green-400 text-green-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                                  Met! 🌟
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                  Active (+15 XP)
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center border-2 border-charcoal rounded-lg overflow-hidden bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                            <button
                              onClick={() => updateGoal(key as keyof Goals, -1)}
                              className="p-2 hover:bg-slate-100 active:bg-slate-200 border-r-2 border-charcoal text-charcoal cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5 stroke-[3]" />
                            </button>
                            <button
                              onClick={() => updateGoal(key as keyof Goals, 1)}
                              className="p-2 hover:bg-slate-100 active:bg-slate-200 text-charcoal cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5 stroke-[3]" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Goal Specific Progress Bar */}
                      <div className="mt-4 w-full bg-slate-100 h-2.5 rounded-full border border-charcoal overflow-hidden relative">
                        <div 
                          className={`h-full transition-all duration-300 border-r border-charcoal ${
                            isMet ? "bg-secondary-yellow stripe-animate" : "bg-primary-blue"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Weekly Mini Chart Visualizer */}
              <div className="md:col-span-5 flex flex-col h-full border-t-2 md:border-t-0 md:border-l-2 border-dashed border-gray-200 pt-6 md:pt-0 md:pl-6">
                <div className="flex flex-col gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary-blue" />
                    <span className="font-display text-xs font-black uppercase tracking-wider text-charcoal">
                      Weekly Activity trend
                    </span>
                  </div>
                  
                  {/* Metric Filter Tabs */}
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(["total", "articles", "citations", "notes"] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => {
                          setActiveMetric(m);
                          setHoveredIndex(null);
                        }}
                        className={`px-2.5 py-1 border border-charcoal rounded-md font-display text-[9px] font-extrabold uppercase tracking-widest transition-all cursor-pointer ${
                          activeMetric === m
                            ? "bg-secondary-yellow text-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] font-black"
                            : "bg-white text-gray-500 hover:bg-slate-50 hover:text-charcoal"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Relative Wrapper for SVG Chart and Custom Hover Tooltip */}
                <div className="relative w-full bg-slate-50/50 p-3 border-2 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] overflow-visible">
                  <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto overflow-visible select-none">
                    {/* Horizontal helper gridlines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
                      const yGrid = paddingTop + p * chartHeight;
                      return (
                        <line
                          key={`grid-${i}`}
                          x1={paddingLeft}
                          y1={yGrid}
                          x2={svgWidth - paddingRight}
                          y2={yGrid}
                          stroke="#e5e7eb"
                          strokeWidth="1.5"
                          strokeDasharray="4 4"
                        />
                      );
                    })}

                    {/* Left Y Axis line */}
                    <line
                      x1={paddingLeft}
                      y1={paddingTop}
                      x2={paddingLeft}
                      y2={svgHeight - paddingBottom}
                      stroke="var(--charcoal)"
                      strokeWidth="2"
                    />

                    {/* Bottom X Axis line */}
                    <line
                      x1={paddingLeft}
                      y1={svgHeight - paddingBottom}
                      x2={svgWidth - paddingRight}
                      y2={svgHeight - paddingBottom}
                      stroke="var(--charcoal)"
                      strokeWidth="2"
                    />

                    {/* Y Axis Tick Labels */}
                    {[0, 0.5, 1].map((p, i) => {
                      const yVal = Math.round(maxVal - p * maxVal);
                      const yPos = paddingTop + p * chartHeight + 3.5;
                      return (
                        <text
                          key={`ylbl-${i}`}
                          x={paddingLeft - 8}
                          y={yPos}
                          textAnchor="end"
                          className="font-mono text-[9px] font-bold fill-gray-400"
                        >
                          {yVal}
                        </text>
                      );
                    })}

                    {/* Render Weekly Bars */}
                    {chartData.map((dayData, idx) => {
                      const val = getBarValue(dayData);
                      const barHeight = (val / maxVal) * chartHeight;
                      const x = paddingLeft + idx * stepX + (stepX - barWidth) / 2;
                      const displayHeight = Math.max(4, barHeight);
                      const y = svgHeight - paddingBottom - displayHeight;
                      const isToday = dayData.day === todayName;
                      const isHovered = hoveredIndex === idx;

                      return (
                        <g key={`bar-group-${idx}`}>
                          {/* Neobrutalist Shadow */}
                          <rect
                            x={x + 2}
                            y={y + 2}
                            width={barWidth}
                            height={displayHeight}
                            fill="var(--charcoal)"
                            rx="3"
                          />
                          {/* Actual Bar */}
                          <rect
                            x={x}
                            y={y}
                            width={barWidth}
                            height={displayHeight}
                            fill={
                              isHovered 
                                ? "var(--color-secondary-container)" 
                                : isToday 
                                ? "var(--color-secondary-yellow)" 
                                : "var(--color-primary-blue)"
                            }
                            stroke="var(--charcoal)"
                            strokeWidth="2"
                            rx="3"
                            className="transition-all duration-200"
                          />
                        </g>
                      );
                    })}

                    {/* X Axis Day Labels */}
                    {chartData.map((dayData, idx) => {
                      const xText = paddingLeft + idx * stepX + stepX / 2;
                      const isToday = dayData.day === todayName;
                      return (
                        <text
                          key={`lbl-${idx}`}
                          x={xText}
                          y={svgHeight - paddingBottom + 16}
                          textAnchor="middle"
                          className={`font-display text-[10px] font-extrabold ${
                            isToday ? "fill-primary-blue font-black" : "fill-gray-500"
                          }`}
                        >
                          {dayData.day}
                        </text>
                      );
                    })}

                    {/* Transparent Full-Height Zones to capture hover easily */}
                    {chartData.map((_, idx) => {
                      const xZone = paddingLeft + idx * stepX;
                      return (
                        <rect
                          key={`zone-${idx}`}
                          x={xZone}
                          y={paddingTop - 10}
                          width={stepX}
                          height={chartHeight + 20}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onMouseLeave={() => setHoveredIndex(null)}
                        />
                      );
                    })}
                  </svg>

                  {/* Absolute Tooltip Card Overlay */}
                  <AnimatePresence>
                    {hoveredIndex !== null && hoveredDay && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 5, scale: 0.95 }}
                        className="absolute bg-white border-2 border-charcoal p-3 rounded-lg shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-[11px] z-30 pointer-events-none"
                        style={{
                          left: `${Math.min(260, Math.max(65, (hoveredIndex * stepX) + paddingLeft))}px`,
                          bottom: "105%",
                        }}
                      >
                        <p className="font-display font-black text-charcoal border-b-2 border-dashed border-gray-200 pb-1.5 mb-1.5 flex items-center justify-between gap-4">
                          <span>{hoveredDay.day === todayName ? "Today (Live)" : `${hoveredDay.day} Activity`}</span>
                        </p>
                        <div className="font-sans space-y-1 text-gray-600 font-semibold min-w-[125px]">
                          <p className="flex justify-between">
                            <span className="flex items-center gap-1">📖 Articles:</span>
                            <span className="font-mono font-bold text-charcoal">{hoveredDay.articles}</span>
                          </p>
                          <p className="flex justify-between">
                            <span className="flex items-center gap-1">💬 Citations:</span>
                            <span className="font-mono font-bold text-charcoal">{hoveredDay.citations}</span>
                          </p>
                          <p className="flex justify-between">
                            <span className="flex items-center gap-1">📝 Notes:</span>
                            <span className="font-mono font-bold text-charcoal">{hoveredDay.notes}</span>
                          </p>
                          <div className="border-t border-dashed border-gray-100 pt-1 mt-1 flex justify-between font-bold text-primary-blue">
                            <span>Score:</span>
                            <span>{hoveredDay.articles + hoveredDay.citations + hoveredDay.notes} pts</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-4 p-3 bg-slate-50 border border-charcoal rounded-xl flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-primary-blue shrink-0 mt-0.5" />
                  <p className="font-sans text-[10px] text-gray-500 leading-normal font-medium">
                    Hover over any daily bar in the mini-chart to see historical scholarly records! Today's statistics update live.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <button 
              onClick={handleScanClick}
              disabled={isScanning}
              className={`bg-primary-container hover:bg-blue-500 text-white p-6 rounded-2xl chunky-stroke-3 neo-shadow-md flex flex-col items-center gap-3 cursor-pointer active:translate-x-1 active:translate-y-1 active:shadow-none transition-all group relative overflow-hidden ${
                isScanning ? "ring-4 ring-secondary-yellow bg-blue-600 scale-[0.98]" : ""
              }`}
            >
              <div className="p-3 bg-white text-primary border-3 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden group-hover:scale-105 transition-transform">
                <motion.div 
                  className="relative flex items-center justify-center p-0.5"
                  animate={
                    isScanning
                      ? {
                          scale: [1, 1.18, 0.92, 1.15, 0.96, 1.1, 1],
                          rotate: [0, -8, 8, -6, 6, -4, 4, 0],
                        }
                      : {}
                  }
                  transition={
                    isScanning
                      ? {
                          duration: 0.6,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                      : {}
                  }
                >
                  <FileText className={`w-8 h-8 stroke-[2.5] transition-colors ${isScanning ? "text-amber-500" : "text-primary-blue"}`} />
                  
                  {/* Laser Scan Line Sweep */}
                  <motion.span 
                    className="absolute inset-x-0 h-1 bg-secondary-yellow border-y border-charcoal shadow-[0_0_10px_rgba(255,222,89,1)] z-10"
                    animate={
                      isScanning
                        ? {
                            top: ["0%", "85%", "0%"],
                            opacity: [1, 0.8, 1],
                          }
                        : {
                            top: "50%",
                            opacity: 0.8,
                          }
                    }
                    transition={
                      isScanning
                        ? {
                            duration: 0.5,
                            repeat: Infinity,
                            ease: "linear",
                          }
                        : {}
                    }
                  />
                  <span className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-charcoal" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-charcoal" />
                  <span className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-charcoal" />
                  <span className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-charcoal" />
                </motion.div>
              </div>

              {/* Extraction Progress Bar below paper icon */}
              {isScanning && (
                <motion.div 
                  initial={{ opacity: 0, y: -4, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="w-full max-w-[150px] space-y-1 my-0.5"
                >
                  <div className="flex justify-between items-center text-[10px] font-mono font-black text-secondary-yellow uppercase tracking-wider">
                    <span>PARSING PDF</span>
                    <span>{scanProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-950 border-2 border-charcoal h-3 rounded-full overflow-hidden p-0.5 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] relative">
                    <div
                      className="h-full bg-secondary-yellow rounded-full transition-all duration-75 ease-linear shadow-[0_0_8px_rgba(255,222,89,0.9)]"
                      style={{ width: `${scanProgress}%` }}
                    />
                  </div>
                </motion.div>
              )}

              <span className="font-display text-lg uppercase font-bold tracking-tight flex items-center gap-2">
                {isScanning ? (
                  <>
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-secondary-yellow animate-ping shrink-0" />
                    <span>Extracting...</span>
                  </>
                ) : (
                  "Scan Paper"
                )}
              </span>
            </button>
            <button 
              onClick={onAddNote}
              className="bg-secondary-container hover:bg-yellow-400 text-charcoal p-6 rounded-2xl chunky-stroke-3 neo-shadow-md flex flex-col items-center gap-3 cursor-pointer active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
            >
              <div className="p-3 bg-white text-secondary border-3 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <span className="material-symbols-outlined text-3xl block">add_circle</span>
              </div>
              <span className="font-display text-lg uppercase font-bold tracking-tight">New Note</span>
            </button>
            <button 
              onClick={() => setActiveTab("chat")}
              className="bg-tertiary-container hover:bg-red-600 text-white p-6 rounded-2xl chunky-stroke-3 neo-shadow-md flex flex-col items-center gap-3 cursor-pointer active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
            >
              <div className="p-3 bg-white text-tertiary-red border-3 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <span className="material-symbols-outlined text-3xl block">question_answer</span>
              </div>
              <span className="font-display text-lg uppercase font-bold tracking-tight">Ask Ollie</span>
            </button>
          </div>
        </div>

        {/* Recent Reads Column */}
        <aside className="lg:col-span-4">
          <div className="chunky-stroke-4 bg-white rounded-2xl p-6 neo-shadow-lg flex flex-col h-full">
            <h3 className="font-display text-2xl font-black mb-6 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-3xl">auto_stories</span>
              Recent Reads
            </h3>
            
            <div className="space-y-6 flex-grow">
              {articles.map((art) => (
                <div 
                  key={art.id} 
                  onClick={() => setActiveTab("library")}
                  className="flex gap-4 group cursor-pointer active:translate-y-1 transition-all border-b border-gray-100 pb-4 last:border-0"
                >
                  <div className="w-16 h-20 flex-shrink-0 chunky-stroke-2 rounded-lg overflow-hidden bg-white shadow-[3px_3px_0px_0px_rgba(0,80,203,1)] group-hover:scale-105 transition-transform">
                    <img 
                      className="w-full h-full object-cover" 
                      src={art.imageUrl || "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=300&q=80"} 
                      alt={art.title} 
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <h4 className="font-display text-md font-bold group-hover:text-primary transition-colors leading-tight text-charcoal">
                      {art.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <p className="font-sans text-[11px] text-gray-500 font-bold uppercase tracking-wider">
                        Last read {art.lastRead}
                      </p>
                      <span className="text-[10px] text-gray-300">•</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                        <Clock className="w-3 h-3 text-emerald-600" />
                        {formatReadTime(art)}
                      </span>
                    </div>
                    <div className="mt-2 flex gap-1">
                      {art.tags.map(t => (
                        <span key={t} className="px-2 py-0.5 rounded bg-blue-50 text-primary-blue text-[9px] font-bold uppercase tracking-widest border border-blue-200">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={() => setActiveTab("library")}
              className="mt-8 w-full py-4 font-display text-md uppercase font-bold chunky-stroke-2 rounded-xl bg-white hover:bg-slate-100 transition-colors neo-shadow-sm active:translate-y-1 active:shadow-none"
            >
              View Library
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
