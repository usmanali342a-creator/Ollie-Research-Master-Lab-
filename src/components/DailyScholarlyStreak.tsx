import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Flame,
  Calendar as CalendarIcon,
  Zap,
  CheckCircle2,
  Award,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Gift,
  RefreshCw,
  ShieldCheck,
  X,
  Info,
  Clock,
  TrendingUp,
  BarChart3,
  Activity,
  Crown,
  Shield,
  Bell,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  ReferenceLine,
} from "recharts";
import OllieStreakBadge, {
  STREAK_BADGES_DATA,
  StreakBadgeTier,
} from "./OllieStreakBadge";
import StreakRewardsShowcase from "./StreakRewardsShowcase";

interface DailyScholarlyStreakProps {
  xp?: number;
  onAddXp?: (amount: number) => void;
  setActiveTab?: (tab: string) => void;
}

interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastAccessDate: string; // "YYYY-MM-DD"
  activeDays: string[]; // List of "YYYY-MM-DD"
  claimedToday: boolean;
  totalBonusXp: number;
  streakFreezes: number;
}

// Helper to format date as YYYY-MM-DD
function formatDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Helper to generate default mock active days leading up to today for realistic initial state
function generateInitialActiveDays(todayKey: string): { activeDays: string[]; streak: number } {
  const today = new Date();
  const days: string[] = [];
  
  // Generate a realistic 22 active days out of the last 30 days
  const activeOffsets = [
    29, 28, 27, 25, 24, 22, 21, 20, 19, 17, 16, 14, 13, 12, 10, 9, 8, 7, 4, 3, 2, 1
  ];

  for (const offset of activeOffsets) {
    const pastDate = new Date(today);
    pastDate.setDate(today.getDate() - offset);
    days.push(formatDateKey(pastDate));
  }

  return {
    activeDays: days,
    streak: 4,
  };
}

export default function DailyScholarlyStreak({
  xp = 14500,
  onAddXp,
  setActiveTab,
}: DailyScholarlyStreakProps) {
  const todayKey = formatDateKey(new Date());

  const [streakState, setStreakState] = useState<StreakState>(() => {
    const saved = localStorage.getItem("ollie-scholarly-streak");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        
        // Validate if today is already claimed or if last access was yesterday/today
        const lastAccess = parsed.lastAccessDate || "";
        const isToday = lastAccess === todayKey;
        
        return {
          currentStreak: parsed.currentStreak ?? 4,
          longestStreak: parsed.longestStreak ?? 7,
          lastAccessDate: parsed.lastAccessDate ?? "",
          activeDays: Array.isArray(parsed.activeDays) ? parsed.activeDays : [],
          claimedToday: isToday && !!parsed.claimedToday,
          totalBonusXp: parsed.totalBonusXp ?? 450,
          streakFreezes: parsed.streakFreezes ?? 1,
        };
      } catch (e) {
        console.error("Failed to parse streak state:", e);
      }
    }

    // Default state with realistic initial 4-day streak
    const initial = generateInitialActiveDays(todayKey);
    return {
      currentStreak: initial.streak,
      longestStreak: 7,
      lastAccessDate: initial.activeDays[initial.activeDays.length - 1] || "",
      activeDays: initial.activeDays,
      claimedToday: false,
      totalBonusXp: 450,
      streakFreezes: 1,
    };
  });

  const [viewMode, setViewMode] = useState<"week" | "month" | "chart" | "rewards">("week");
  const [monthOffset, setMonthOffset] = useState<number>(0);
  const [showRewardModal, setShowRewardModal] = useState<boolean>(false);
  const [rewardDetails, setRewardDetails] = useState<{
    bonusXp: number;
    streakDays: number;
    milestoneTitle?: string;
    unlockedBadgeTier?: StreakBadgeTier;
  } | null>(null);
  const [showInfo, setShowInfo] = useState<boolean>(false);

  // Save to localStorage on changes
  useEffect(() => {
    localStorage.setItem("ollie-scholarly-streak", JSON.stringify(streakState));
  }, [streakState]);

  // Handle claiming daily check-in
  const handleCheckIn = (isSimulatedNextDay = false) => {
    let targetDateKey = todayKey;
    
    if (isSimulatedNextDay) {
      // Simulate advancing 1 day
      const lastDate = streakState.activeDays.length > 0 
        ? new Date(streakState.activeDays[streakState.activeDays.length - 1])
        : new Date();
      lastDate.setDate(lastDate.getDate() + 1);
      targetDateKey = formatDateKey(lastDate);
    }

    if (streakState.activeDays.includes(targetDateKey) && !isSimulatedNextDay) {
      return; // Already checked in for this date
    }

    // Calculate new streak count
    const newStreak = streakState.currentStreak + 1;
    const newLongest = Math.max(streakState.longestStreak, newStreak);
    
    // Calculate bonus XP
    // Base 50 XP + 15 XP per streak day (capped at +150 bonus)
    const baseDailyXp = 50;
    const streakBonusMultiplier = Math.min(newStreak * 15, 150);
    let totalXpEarned = baseDailyXp + streakBonusMultiplier;

    // Milestone bonus checks and specific Ollie Badge unlocks
    let milestoneTitle: string | undefined = undefined;
    let unlockedBadgeTier: StreakBadgeTier | undefined = undefined;

    if (newStreak === 3) {
      totalXpEarned += 100;
      milestoneTitle = "3-Day Scholar Consistency Milestone (+100 Bonus XP)";
    } else if (newStreak === 7) {
      totalXpEarned += 250;
      milestoneTitle = "Solar Scholar Ollie Badge Unlocked! (+250 Bonus XP)";
      unlockedBadgeTier = "solar-7";
    } else if (newStreak === 14) {
      totalXpEarned += 500;
      milestoneTitle = "Cosmic Vanguard Ollie Badge Unlocked! (+500 Bonus XP)";
      unlockedBadgeTier = "cosmic-14";
    } else if (newStreak === 30) {
      totalXpEarned += 1000;
      milestoneTitle = "Grand Arcanum Titan Ollie Badge Unlocked! (+1000 Bonus XP)";
      unlockedBadgeTier = "titan-30";
    }

    // Update XP in global app state
    if (onAddXp) {
      onAddXp(totalXpEarned);
    }

    const updatedActiveDays = [...new Set([...streakState.activeDays, targetDateKey])];

    const newState: StreakState = {
      ...streakState,
      currentStreak: newStreak,
      longestStreak: newLongest,
      lastAccessDate: targetDateKey,
      activeDays: updatedActiveDays,
      claimedToday: !isSimulatedNextDay,
      totalBonusXp: streakState.totalBonusXp + totalXpEarned,
    };

    setStreakState(newState);

    // Dispatch subtle streak toast event for global UI confirmation
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("ollie-show-streak-toast", {
          detail: {
            streak: newStreak,
            longestStreak: newLongest,
            bonusXp: totalXpEarned,
            milestoneTitle,
            unlockedBadgeTier,
            isNewDayCheckIn: true,
          },
        })
      );
    }

    // Show reward popup
    setRewardDetails({
      bonusXp: totalXpEarned,
      streakDays: newStreak,
      milestoneTitle,
      unlockedBadgeTier,
    });
    setShowRewardModal(true);
  };

  // Direct Milestone Simulator for testing 7, 14, 30 days
  const handleSimulateStreak = (targetDays: number) => {
    const today = new Date();
    const simulatedDays: string[] = [];

    for (let i = targetDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      simulatedDays.push(formatDateKey(d));
    }

    const newLongest = Math.max(streakState.longestStreak, targetDays);
    let milestoneTitle: string | undefined = undefined;
    let unlockedBadgeTier: StreakBadgeTier | undefined = undefined;
    let bonusXp = 50 + Math.min(targetDays * 15, 150);

    if (targetDays === 7) {
      bonusXp += 250;
      milestoneTitle = "Solar Scholar Ollie Badge Unlocked! (+250 Bonus XP)";
      unlockedBadgeTier = "solar-7";
    } else if (targetDays === 14) {
      bonusXp += 500;
      milestoneTitle = "Cosmic Vanguard Ollie Badge Unlocked! (+500 Bonus XP)";
      unlockedBadgeTier = "cosmic-14";
    } else if (targetDays === 30) {
      bonusXp += 1000;
      milestoneTitle = "Grand Arcanum Titan Ollie Badge Unlocked! (+1000 Bonus XP)";
      unlockedBadgeTier = "titan-30";
    }

    if (onAddXp) {
      onAddXp(bonusXp);
    }

    const newState: StreakState = {
      ...streakState,
      currentStreak: targetDays,
      longestStreak: newLongest,
      lastAccessDate: todayKey,
      activeDays: simulatedDays,
      claimedToday: true,
      totalBonusXp: streakState.totalBonusXp + bonusXp,
    };

    setStreakState(newState);

    // Dispatch subtle streak toast event for global UI confirmation
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("ollie-show-streak-toast", {
          detail: {
            streak: targetDays,
            longestStreak: newLongest,
            bonusXp,
            milestoneTitle,
            unlockedBadgeTier,
            isNewDayCheckIn: true,
          },
        })
      );
    }

    setRewardDetails({
      bonusXp,
      streakDays: targetDays,
      milestoneTitle,
      unlockedBadgeTier,
    });
    setShowRewardModal(true);
  };

  // Trigger preview of daily login toast on demand
  const handleTriggerToastPreview = () => {
    let unlockedBadgeTier: StreakBadgeTier | undefined = undefined;
    let milestoneTitle: string | undefined = undefined;
    if (streakState.currentStreak >= 30) {
      unlockedBadgeTier = "titan-30";
      milestoneTitle = "Grand Arcanum Titan (30-Day Milestone)";
    } else if (streakState.currentStreak >= 14) {
      unlockedBadgeTier = "cosmic-14";
      milestoneTitle = "Cosmic Vanguard (14-Day Milestone)";
    } else if (streakState.currentStreak >= 7) {
      unlockedBadgeTier = "solar-7";
      milestoneTitle = "Solar Scholar (7-Day Milestone)";
    }

    const bonusXp = 50 + Math.min(streakState.currentStreak * 15, 150);

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("ollie-show-streak-toast", {
          detail: {
            streak: streakState.currentStreak,
            longestStreak: streakState.longestStreak,
            bonusXp,
            milestoneTitle,
            unlockedBadgeTier,
            isNewDayCheckIn: false,
          },
        })
      );
    }
  };

  // Reset/Reset Streak handler for testing
  const handleResetStreak = () => {
    const resetState: StreakState = {
      currentStreak: 1,
      longestStreak: streakState.longestStreak,
      lastAccessDate: todayKey,
      activeDays: [todayKey],
      claimedToday: true,
      totalBonusXp: streakState.totalBonusXp,
      streakFreezes: 1,
    };
    setStreakState(resetState);
  };

  // Helper to generate rolling 7 days for weekly view
  const getWeeklyCalendar = () => {
    const today = new Date();
    const currentDayOfWeek = today.getDay(); // 0 is Sun, 1 is Mon, etc.
    const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
    
    const weekDays = [];
    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + mondayOffset + i);
      const dateKey = formatDateKey(d);
      const isToday = dateKey === todayKey;
      const isActive = streakState.activeDays.includes(dateKey);
      const isPast = d < new Date(today.getFullYear(), today.getMonth(), today.getDate());

      weekDays.push({
        dayName: dayNames[i],
        dateNumber: d.getDate(),
        dateKey,
        isToday,
        isActive,
        isPast,
        // XP preview for day
        potentialXp: 50 + (i + 1) * 10,
      });
    }

    return weekDays;
  };

  // Helper to generate full month view
  const getMonthCalendar = () => {
    const now = new Date();
    const displayDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const year = displayDate.getFullYear();
    const month = displayDate.getMonth();

    const monthName = displayDate.toLocaleString("default", { month: "long" });
    const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7; // Monday-based index
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];

    // Empty padding cells for first week alignment
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }

    // Days of month
    for (let d = 1; d <= totalDaysInMonth; d++) {
      const cellDate = new Date(year, month, d);
      const dateKey = formatDateKey(cellDate);
      const isToday = dateKey === todayKey;
      const isActive = streakState.activeDays.includes(dateKey);

      days.push({
        dayNumber: d,
        dateKey,
        isToday,
        isActive,
      });
    }

    return {
      monthName,
      year,
      days,
    };
  };

  const weekDays = getWeeklyCalendar();
  const monthData = getMonthCalendar();

  // Helper to generate 30-day activity trend chart data for Recharts
  const activityData30Days = useMemo(() => {
    const today = new Date();
    const data = [];
    let runningStreak = 0;

    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateKey = formatDateKey(d);
      const isActive = streakState.activeDays.includes(dateKey);
      const isToday = dateKey === todayKey;

      if (isActive) {
        runningStreak += 1;
      } else {
        runningStreak = 0;
      }

      // XP earned: base 50 + streak bonus (15 * runningStreak) if active
      const xpEarned = isActive ? 50 + Math.min(runningStreak * 15, 150) : 0;

      const monthShort = d.toLocaleString("default", { month: "short" });
      const dayNum = d.getDate();
      const shortLabel = `${monthShort} ${dayNum}`;

      data.push({
        dateKey,
        shortLabel,
        dayNum,
        isActive,
        isToday,
        xp: xpEarned,
        streakAtDay: runningStreak,
        displayDate: d.toLocaleDateString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      });
    }

    return data;
  }, [streakState.activeDays, todayKey]);

  // Summary Metrics for the 30-day activity trend
  const totalActiveDays30 = activityData30Days.filter((d) => d.isActive).length;
  const consistencyRate = Math.round((totalActiveDays30 / 30) * 100);
  const totalXpEarned30 = activityData30Days.reduce((acc, curr) => acc + curr.xp, 0);
  const maxStreakInWindow = activityData30Days.reduce(
    (max, curr) => Math.max(max, curr.streakAtDay),
    0
  );

  // Custom Tooltip for Recharts Bar Chart
  const CustomChartTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white border-2 border-charcoal rounded-xl p-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] font-mono text-xs text-left space-y-1.5 z-50">
          <div className="flex items-center justify-between gap-3 border-b border-charcoal/20 pb-1">
            <span className="font-black text-charcoal">{data.displayDate}</span>
            {data.isToday && (
              <span className="px-1.5 py-0.5 bg-amber-300 text-charcoal border border-charcoal rounded text-[9px] font-black uppercase shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                TODAY
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500 font-bold">Status:</span>
            {data.isActive ? (
              <span className="font-black text-emerald-700 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-tertiary-red fill-tertiary-red" /> Active Check-In
              </span>
            ) : (
              <span className="font-bold text-gray-400">Off Day</span>
            )}
          </div>
          {data.isActive ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-gray-500 font-bold">XP Earned:</span>
                <span className="font-black text-emerald-800">+{data.xp} XP</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-gray-500 font-bold">Streak Level:</span>
                <span className="font-black text-purple-800">{data.streakAtDay} Days</span>
              </div>
            </>
          ) : (
            <span className="text-[10px] text-gray-400 italic block">
              No lab check-in recorded for this date
            </span>
          )}
        </div>
      );
    }
    return null;
  };

  // Milestone Progress calculations
  const nextMilestone =
    streakState.currentStreak < 3
      ? { target: 3, xp: 100, name: "3-Day Consistency" }
      : streakState.currentStreak < 7
      ? { target: 7, xp: 250, name: "7-Day Fellow" }
      : streakState.currentStreak < 14
      ? { target: 14, xp: 500, name: "14-Day Titan" }
      : { target: 30, xp: 1000, name: "30-Day Master" };

  const milestoneProgress = Math.min(
    100,
    Math.floor((streakState.currentStreak / nextMilestone.target) * 100)
  );

  return (
    <div
      id="daily-scholarly-streak-section"
      className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] relative overflow-hidden space-y-6"
    >
      {/* Decorative Top Ribbon */}
      <div className="absolute -right-12 -top-12 w-32 h-32 bg-amber-200/40 border-4 border-charcoal rounded-full pointer-events-none -z-0" />

      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b-3 border-charcoal/20 pb-5 relative z-10">
        <div className="flex items-center gap-3.5">
          <motion.div
            whileHover={{ scale: 1.1, rotate: [0, -8, 8, 0] }}
            className="w-14 h-14 bg-amber-400 border-3 border-charcoal rounded-2xl flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-charcoal shrink-0"
          >
            <Flame className="w-8 h-8 fill-tertiary-red text-tertiary-red animate-pulse" />
          </motion.div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-black text-2xl md:text-3xl text-charcoal uppercase tracking-tight">
                Daily Scholarly Streak
              </h3>
              <span className="px-2.5 py-0.5 bg-tertiary-red text-white border-2 border-charcoal rounded-lg font-mono text-[10px] font-black uppercase tracking-wider shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1">
                <Zap className="w-3 h-3 fill-yellow-300 text-yellow-300" />
                <span>{streakState.currentStreak} Day Streak!</span>
              </span>
            </div>

            <p className="font-sans text-xs text-gray-600 font-bold mt-1 flex items-center gap-2 flex-wrap">
              <span>Access the Ollie Research Lab daily to maintain your streak & earn bonus XP!</span>
              <button
                type="button"
                onClick={() => setShowInfo(!showInfo)}
                className="text-primary-blue hover:underline font-mono text-[11px] font-black uppercase flex items-center gap-0.5 cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
                <span>Rules & Bonuses</span>
              </button>
            </p>
          </div>
        </div>

        {/* Quick Check-In Action & Streak Stats */}
        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
          <div className="bg-amber-50 border-2 border-charcoal rounded-2xl p-3 flex items-center gap-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div className="text-right">
              <span className="font-mono text-[9px] font-black text-gray-400 uppercase block">
                TOTAL STREAK BONUS
              </span>
              <span className="font-display font-black text-lg text-emerald-700 leading-none">
                +{streakState.totalBonusXp} XP
              </span>
            </div>
            <div className="w-px h-8 bg-charcoal/20" />
            <div className="text-left">
              <span className="font-mono text-[9px] font-black text-gray-400 uppercase block">
                LONGEST
              </span>
              <span className="font-display font-black text-lg text-charcoal leading-none">
                {streakState.longestStreak} Days
              </span>
            </div>
          </div>

          {/* Main Check-In Button */}
          {!streakState.claimedToday ? (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => handleCheckIn(false)}
              className="px-6 py-3 bg-secondary-yellow hover:bg-yellow-400 text-charcoal border-3 border-charcoal rounded-2xl font-display font-black text-sm uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex items-center gap-2 shrink-0 animate-bounce"
            >
              <Sparkles className="w-5 h-5 text-amber-900 animate-spin" />
              <span>Check In Today (+75 XP)</span>
            </motion.button>
          ) : (
            <div className="px-5 py-2.5 bg-emerald-100 border-3 border-charcoal rounded-2xl font-display font-black text-xs uppercase text-emerald-950 flex items-center gap-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <div className="text-left leading-tight">
                <span className="block font-black">CHECKED IN TODAY!</span>
                <span className="font-mono text-[9px] text-emerald-800">Streak Active & Multiplied</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Rules Explainer Accordion Box */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-slate-50 border-2 border-charcoal rounded-2xl p-4 space-y-3 text-xs text-gray-700"
          >
            <div className="flex items-center justify-between pb-2 border-b border-charcoal/20 font-display font-black text-charcoal uppercase">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Scholarly Streak Rules & Bonus XP System</span>
              </span>
              <button
                onClick={() => setShowInfo(false)}
                className="text-gray-400 hover:text-charcoal cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-sans">
              <div className="p-2.5 bg-white border border-charcoal/30 rounded-xl">
                <span className="font-black text-charcoal block mb-0.5 uppercase text-[10px]">
                  1. Daily Check-In
                </span>
                <p className="text-[11px]">
                  Earn +50 Base XP every single day you log into the lab.
                </p>
              </div>
              <div className="p-2.5 bg-white border border-charcoal/30 rounded-xl">
                <span className="font-black text-charcoal block mb-0.5 uppercase text-[10px]">
                  2. Streak Multiplier
                </span>
                <p className="text-[11px]">
                  Gain +15 XP multiplier for each consecutive day up to +150 bonus.
                </p>
              </div>
              <div className="p-2.5 bg-white border border-charcoal/30 rounded-xl">
                <span className="font-black text-charcoal block mb-0.5 uppercase text-[10px]">
                  3. Milestone Unlocks
                </span>
                <p className="text-[11px]">
                  Unlock +100 XP at 3 days, +250 XP at 7 days, +500 XP at 14 days!
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calendar Indicator Bar Header & View Switcher */}
      <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-primary-blue" />
          <span className="font-display font-black text-sm text-charcoal uppercase tracking-wide">
            Visual Attendance Calendar
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode Switcher Buttons */}
          <div className="bg-slate-100 border-2 border-charcoal rounded-xl p-1 flex items-center gap-1 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] flex-wrap">
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={`px-3 py-1 rounded-lg font-display text-[10px] font-black uppercase transition-all cursor-pointer ${
                viewMode === "week"
                  ? "bg-primary-blue text-white shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                  : "text-gray-600 hover:text-charcoal"
              }`}
            >
              7-Day Week
            </button>
            <button
              type="button"
              onClick={() => setViewMode("month")}
              className={`px-3 py-1 rounded-lg font-display text-[10px] font-black uppercase transition-all cursor-pointer ${
                viewMode === "month"
                  ? "bg-primary-blue text-white shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                  : "text-gray-600 hover:text-charcoal"
              }`}
            >
              Full Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode("chart")}
              className={`px-3 py-1 rounded-lg font-display text-[10px] font-black uppercase transition-all cursor-pointer flex items-center gap-1 ${
                viewMode === "chart"
                  ? "bg-tertiary-red text-white shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                  : "text-gray-600 hover:text-charcoal"
              }`}
            >
              <BarChart3 className="w-3 h-3" />
              <span>30-Day Trend</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("rewards")}
              className={`px-3 py-1 rounded-lg font-display text-[10px] font-black uppercase transition-all cursor-pointer flex items-center gap-1 ${
                viewMode === "rewards"
                  ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] font-black"
                  : "text-amber-800 hover:text-charcoal font-bold"
              }`}
            >
              <Crown className="w-3 h-3 text-amber-600" />
              <span>Streak Rewards</span>
            </button>
          </div>

          {/* Dev/Test Simulator: Test Toast & Next Day Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTriggerToastPreview}
              className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 border-2 border-charcoal rounded-xl font-display text-[10px] font-black uppercase text-amber-950 flex items-center gap-1 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all active:translate-y-0.5"
              title="Test the subtle daily login streak UI toast notification"
            >
              <Bell className="w-3 h-3 text-amber-700" />
              <span>Test Toast</span>
            </button>

            <button
              type="button"
              onClick={() => handleCheckIn(true)}
              className="px-3 py-1.5 bg-purple-100 hover:bg-purple-200 border-2 border-charcoal rounded-xl font-display text-[10px] font-black uppercase text-purple-950 flex items-center gap-1 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all active:translate-y-0.5"
              title="Simulate check-in on consecutive day to test streak leveling"
            >
              <RefreshCw className="w-3 h-3 text-purple-700" />
              <span>Simulate +1 Day</span>
            </button>
          </div>
        </div>
      </div>

      {/* Visual Calendar View 1: 7-Day Rolling Weekly Cards */}
      {viewMode === "week" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            return (
              <div
                key={day.dateKey}
                className={`border-3 border-charcoal rounded-2xl p-3 flex flex-col items-center justify-between min-h-[120px] relative transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${
                  day.isToday
                    ? "bg-amber-100/90 ring-4 ring-amber-400/50 shadow-[4px_4px_0px_0px_var(--charcoal)]"
                    : day.isActive
                    ? "bg-emerald-50"
                    : "bg-slate-50"
                }`}
              >
                {/* Today Badge */}
                {day.isToday && (
                  <span className="absolute -top-2.5 px-2 py-0.5 bg-amber-400 text-charcoal border border-charcoal rounded-md font-mono text-[8px] font-black uppercase tracking-wider shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                    TODAY
                  </span>
                )}

                {/* Day Name & Date Number */}
                <div className="text-center mt-1">
                  <span className="font-mono text-[10px] font-black uppercase text-gray-400 block">
                    {day.dayName}
                  </span>
                  <span className="font-display font-black text-lg text-charcoal leading-none">
                    {day.dateNumber}
                  </span>
                </div>

                {/* Status Indicator Icon */}
                <div className="my-2">
                  {day.isActive ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-9 h-9 bg-emerald-400 border-2 border-charcoal rounded-xl flex items-center justify-center text-charcoal shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]"
                    >
                      <Flame className="w-5 h-5 fill-tertiary-red text-tertiary-red" />
                    </motion.div>
                  ) : day.isToday ? (
                    <div className="w-9 h-9 bg-amber-300 border-2 border-charcoal rounded-xl flex items-center justify-center text-charcoal shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] animate-pulse">
                      <Clock className="w-5 h-5 text-amber-900" />
                    </div>
                  ) : day.isPast ? (
                    <div className="w-9 h-9 bg-gray-200 border-2 border-charcoal rounded-xl flex items-center justify-center text-gray-400 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                      <X className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-9 h-9 bg-white border-2 border-charcoal/30 rounded-xl flex items-center justify-center text-gray-300">
                      <Gift className="w-4 h-4 text-gray-300" />
                    </div>
                  )}
                </div>

                {/* XP Label */}
                <div className="text-center w-full pt-1 border-t border-charcoal/10">
                  {day.isActive ? (
                    <span className="font-mono text-[9px] font-black text-emerald-800 uppercase block">
                      Active ✓
                    </span>
                  ) : (
                    <span className="font-mono text-[9px] font-extrabold text-gray-500 uppercase block">
                      +{day.potentialXp} XP
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Visual Calendar View 2: Full Month Grid View */}
      {viewMode === "month" && (
        <div className="bg-slate-50 border-3 border-charcoal rounded-2xl p-4 space-y-3">
          {/* Month Header Navigation */}
          <div className="flex items-center justify-between pb-2 border-b-2 border-charcoal/20">
            <button
              type="button"
              onClick={() => setMonthOffset((prev) => prev - 1)}
              className="p-1 bg-white hover:bg-slate-100 border-2 border-charcoal rounded-lg font-black text-charcoal cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="font-display font-black text-base text-charcoal uppercase tracking-wider">
              {monthData.monthName} {monthData.year}
            </span>

            <button
              type="button"
              onClick={() => setMonthOffset((prev) => prev + 1)}
              className="p-1 bg-white hover:bg-slate-100 border-2 border-charcoal rounded-lg font-black text-charcoal cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Month Days Grid */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((dName) => (
              <div key={dName} className="font-mono text-[9px] font-black text-gray-400 uppercase py-1">
                {dName}
              </div>
            ))}

            {monthData.days.map((day, idx) => {
              if (!day) {
                return <div key={`empty-${idx}`} className="h-10 bg-transparent" />;
              }

              return (
                <div
                  key={day.dateKey}
                  className={`h-11 border-2 border-charcoal rounded-xl flex flex-col items-center justify-between p-1 transition-all ${
                    day.isToday
                      ? "bg-amber-200 font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      : day.isActive
                      ? "bg-emerald-300/80 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                      : "bg-white"
                  }`}
                >
                  <span className="font-mono text-[10px] font-extrabold text-charcoal leading-none">
                    {day.dayNumber}
                  </span>

                  {day.isActive ? (
                    <Flame className="w-4 h-4 fill-tertiary-red text-tertiary-red" />
                  ) : day.isToday ? (
                    <span className="w-2 h-2 rounded-full bg-amber-600 animate-ping" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Visual Calendar View 3: 30-Day Activity Trend Bar Chart (Recharts) */}
      {viewMode === "chart" && (
        <div className="bg-slate-50 border-3 border-charcoal rounded-2xl p-5 space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          {/* Chart Header & Summary Metrics Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-charcoal/20 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-tertiary-red" />
              <div>
                <h4 className="font-display font-black text-base text-charcoal uppercase leading-tight">
                  30-Day Scholarly Activity Trend
                </h4>
                <p className="font-mono text-[10px] font-bold text-gray-500 uppercase">
                  Daily Check-Ins & Earned XP Consistency
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 bg-emerald-100 border-2 border-charcoal rounded-xl font-mono text-[10px] font-black text-emerald-950 uppercase shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
                <span>{consistencyRate}% Consistency</span>
              </span>
              <span className="px-3 py-1 bg-amber-100 border-2 border-charcoal rounded-xl font-mono text-[10px] font-black text-amber-950 uppercase shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                {totalActiveDays30} / 30 Active Days
              </span>
              <span className="px-3 py-1 bg-purple-100 border-2 border-charcoal rounded-xl font-mono text-[10px] font-black text-purple-950 uppercase shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                +{totalXpEarned30} Total XP
              </span>
            </div>
          </div>

          {/* Recharts Bar Chart Container */}
          <div className="w-full h-64 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activityData30Days}
                margin={{ top: 15, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 9, fontFamily: "monospace", fontWeight: 700, fill: "#334155" }}
                  interval={3}
                  tickLine={false}
                  axisLine={{ stroke: "#1e293b", strokeWidth: 2 }}
                />
                <YAxis
                  tick={{ fontSize: 9, fontFamily: "monospace", fontWeight: 700, fill: "#334155" }}
                  axisLine={{ stroke: "#1e293b", strokeWidth: 2 }}
                  tickLine={false}
                  unit=" XP"
                />
                <Tooltip content={<CustomChartTooltip />} cursor={{ fill: "rgba(226, 232, 240, 0.6)" }} />
                <ReferenceLine
                  y={50}
                  stroke="#3b82f6"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: "Base Check-In Threshold (+50 XP)",
                    fill: "#1e40af",
                    fontSize: 9,
                    fontWeight: 800,
                    position: "insideTopLeft",
                  }}
                />
                <Bar dataKey="xp" radius={[4, 4, 0, 0]}>
                  {activityData30Days.map((entry, index) => {
                    let fillColor = "#e2e8f0"; // off day bar fill
                    let strokeColor = "#94a3b8";

                    if (entry.isToday) {
                      fillColor = "#f59e0b"; // amber-500
                      strokeColor = "#1e293b";
                    } else if (entry.isActive) {
                      fillColor = "#10b981"; // emerald-500
                      strokeColor = "#064e3b";
                    }

                    return (
                      <Cell
                        key={`cell-${index}`}
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth={1.5}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Legend and Insights Footer */}
          <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-charcoal/10 font-mono text-[10px] text-gray-600">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-emerald-500 border border-charcoal rounded-sm inline-block" />
                <span className="font-bold">Active Check-In</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-amber-500 border border-charcoal rounded-sm inline-block" />
                <span className="font-bold">Today</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-slate-200 border border-gray-400 rounded-sm inline-block" />
                <span className="font-bold">Off Day</span>
              </div>
            </div>

            <span className="font-black text-charcoal uppercase">
              Max Streak in 30 Days: {maxStreakInWindow} Days
            </span>
          </div>
        </div>
      )}

      {/* Visual View 4: Streak Rewards & Ollie Badges Showcase */}
      {viewMode === "rewards" && (
        <StreakRewardsShowcase
          currentStreak={streakState.currentStreak}
          longestStreak={streakState.longestStreak}
          xp={xp}
          onAddXp={onAddXp}
          onSimulateStreak={handleSimulateStreak}
        />
      )}

      {/* Milestone Rewards Progress Row */}
      <div className="bg-amber-50/80 border-3 border-charcoal rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-amber-800" />
            <div>
              <span className="font-display font-black text-xs text-charcoal uppercase block leading-tight">
                NEXT MILESTONE UNLOCK: {nextMilestone.name}
              </span>
              <span className="font-mono text-[10px] text-gray-600 font-bold">
                {streakState.currentStreak} / {nextMilestone.target} Days • Bonus +{nextMilestone.xp} XP
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode("rewards")}
              className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-charcoal border-2 border-charcoal rounded-lg font-mono text-[10px] font-black uppercase shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1 cursor-pointer"
            >
              <Crown className="w-3 h-3 text-charcoal" />
              <span>View Badges</span>
            </button>
            <span className="font-mono text-xs font-black text-emerald-800 bg-emerald-100 border-2 border-charcoal px-2.5 py-0.5 rounded-lg shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
              {milestoneProgress}% Complete
            </span>
          </div>
        </div>

        {/* Milestone Bar */}
        <div className="w-full bg-white h-4 rounded-xl border-2 border-charcoal overflow-hidden p-0.5 shadow-[inset_1px_1px_3px_rgba(0,0,0,0.1)]">
          <div
            className="h-full bg-amber-400 rounded-lg border-r-2 border-charcoal transition-all duration-500"
            style={{ width: `${milestoneProgress}%` }}
          />
        </div>

        {/* Milestones Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-[10px]">
          {[
            { days: 3, xp: 100, label: "3 Days", badge: null },
            { days: 7, xp: 250, label: "7 Days", badge: "solar-7" as StreakBadgeTier },
            { days: 14, xp: 500, label: "14 Days", badge: "cosmic-14" as StreakBadgeTier },
            { days: 30, xp: 1000, label: "30 Days", badge: "titan-30" as StreakBadgeTier },
          ].map((m) => {
            const isUnlocked = streakState.currentStreak >= m.days;
            return (
              <button
                type="button"
                key={m.days}
                onClick={() => setViewMode("rewards")}
                className={`p-2 border-2 border-charcoal rounded-xl flex items-center justify-between cursor-pointer transition-all hover:scale-[1.02] ${
                  isUnlocked
                    ? "bg-emerald-300 text-charcoal shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] font-black"
                    : "bg-white text-gray-500 font-bold hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-1">
                  {m.badge && <Crown className="w-3 h-3 text-amber-700" />}
                  <span>{m.label}</span>
                </div>
                <span className="font-black">{isUnlocked ? "UNLOCKED ✓" : `+${m.xp} XP`}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Celebratory Reward Modal */}
      <AnimatePresence>
        {showRewardModal && rewardDetails && (
          <div
            className="fixed inset-0 z-50 bg-charcoal/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowRewardModal(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border-4 border-charcoal rounded-3xl p-6 max-w-md w-full shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] text-center space-y-4 relative overflow-hidden"
            >
              {/* Unlocked Ollie Streak Badge Visual if Milestone reached */}
              {rewardDetails.unlockedBadgeTier ? (
                <div className="space-y-3">
                  <div className="px-3 py-1 bg-amber-400 border-2 border-charcoal rounded-xl text-charcoal font-display font-black text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] inline-flex items-center gap-1.5 animate-bounce">
                    <Sparkles className="w-4 h-4 text-amber-900" />
                    <span>NEW OLLIE BADGE VARIATION UNLOCKED!</span>
                  </div>

                  <div className="py-2 flex justify-center">
                    <OllieStreakBadge
                      tier={rewardDetails.unlockedBadgeTier}
                      size={140}
                      unlocked={true}
                      isEquipped={false}
                      animated={true}
                    />
                  </div>

                  <div>
                    <h3 className="font-display font-black text-2xl text-charcoal uppercase tracking-tight">
                      {STREAK_BADGES_DATA[rewardDetails.unlockedBadgeTier]?.name}
                    </h3>
                    <p className="font-mono text-xs font-bold text-gray-500 uppercase mt-0.5">
                      {STREAK_BADGES_DATA[rewardDetails.unlockedBadgeTier]?.tierLabel}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-20 h-20 bg-amber-400 border-4 border-charcoal rounded-3xl flex items-center justify-center mx-auto shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-charcoal animate-bounce">
                    <Flame className="w-12 h-12 fill-tertiary-red text-tertiary-red" />
                  </div>

                  <div>
                    <h3 className="font-display font-black text-2xl text-charcoal uppercase tracking-tight">
                      Daily Streak Claimed!
                    </h3>
                    <p className="font-mono text-xs font-bold text-gray-500 uppercase mt-1">
                      {rewardDetails.streakDays} Consecutive Days Active
                    </p>
                  </div>
                </>
              )}

              <div className="bg-amber-100 border-3 border-charcoal rounded-2xl p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] space-y-1">
                <span className="font-mono text-xs font-black text-gray-500 uppercase block">
                  XP EARNED TODAY
                </span>
                <span className="font-display font-black text-4xl text-emerald-700">
                  +{rewardDetails.bonusXp} XP
                </span>
              </div>

              {rewardDetails.milestoneTitle && (
                <div className="p-3 bg-purple-100 border-2 border-charcoal rounded-xl text-purple-950 font-display font-black text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-1.5">
                  <Award className="w-4 h-4 text-purple-700" />
                  <span>{rewardDetails.milestoneTitle}</span>
                </div>
              )}

              <div className="space-y-2 pt-1">
                {rewardDetails.unlockedBadgeTier && (
                  <button
                    type="button"
                    onClick={() => {
                      if (rewardDetails.unlockedBadgeTier) {
                        localStorage.setItem(
                          "ollie-equipped-streak-badge",
                          rewardDetails.unlockedBadgeTier
                        );
                        window.dispatchEvent(
                          new CustomEvent("ollie-streak-badge-changed", {
                            detail: rewardDetails.unlockedBadgeTier,
                          })
                        );
                        const themeSkin = STREAK_BADGES_DATA[rewardDetails.unlockedBadgeTier]?.themeSkin;
                        if (themeSkin) {
                          localStorage.setItem("ollie-equipped-skin", themeSkin);
                          window.dispatchEvent(
                            new CustomEvent("ollie-skin-changed", { detail: themeSkin })
                          );
                        }
                      }
                      setShowRewardModal(false);
                      setViewMode("rewards");
                    }}
                    className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-charcoal border-3 border-charcoal rounded-2xl font-display font-black text-sm uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Equip Ollie Badge as Insignia</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowRewardModal(false)}
                  className="w-full py-3 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-2xl font-display font-black text-sm uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all"
                >
                  Awesome! Continue Research
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
