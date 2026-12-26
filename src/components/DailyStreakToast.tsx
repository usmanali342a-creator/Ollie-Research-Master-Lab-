import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Flame,
  X,
  Sparkles,
  Calendar,
  Bell,
  BellRing,
  ArrowRight,
  Award,
  CheckCircle2,
} from "lucide-react";
import OllieStreakBadge, { StreakBadgeTier, STREAK_BADGES_DATA } from "./OllieStreakBadge";

export interface StreakToastData {
  streak: number;
  longestStreak: number;
  bonusXp: number;
  isNewDayCheckIn?: boolean;
  milestoneTitle?: string;
  unlockedBadgeTier?: StreakBadgeTier;
}

interface DailyStreakToastProps {
  setActiveTab?: (tab: string) => void;
}

function formatDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function DailyStreakToast({ setActiveTab }: DailyStreakToastProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [toastData, setToastData] = useState<StreakToastData>({
    streak: 4,
    longestStreak: 7,
    bonusXp: 110,
  });
  const [browserNotificationEnabled, setBrowserNotificationEnabled] = useState<boolean>(() => {
    return (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    );
  });
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(100);

  const durationMs = 7000;
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const remainingTimeRef = useRef<number>(durationMs);

  // Trigger browser web notification if allowed
  const sendBrowserNotification = (data: StreakToastData) => {
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      try {
        const title = `🔥 Day ${data.streak} Streak Maintained!`;
        const body = data.milestoneTitle
          ? `Milestone Reached! ${data.milestoneTitle}. You have maintained your daily research streak!`
          : `Awesome! You have logged in consecutively for ${data.streak} days. +${data.bonusXp} XP streak bonus active!`;
        
        new Notification(title, {
          body,
          icon: "/favicon.ico",
          badge: "/favicon.ico",
          tag: "ollie-streak-daily",
        });
      } catch (err) {
        console.warn("Could not dispatch Web Notification:", err);
      }
    }
  };

  const requestNotificationPermission = async () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === "granted") {
          setBrowserNotificationEnabled(true);
          sendBrowserNotification(toastData);
        } else {
          setBrowserNotificationEnabled(false);
        }
      } catch (e) {
        console.error("Error requesting notification permission:", e);
      }
    }
  };

  const showToastWithData = (data: StreakToastData) => {
    setToastData(data);
    setIsOpen(true);
    setProgress(100);
    remainingTimeRef.current = durationMs;
    startTimeRef.current = Date.now();

    // Also send browser notification if enabled
    sendBrowserNotification(data);
  };

  // Check login streak on mount (App load)
  useEffect(() => {
    const todayKey = formatDateKey(new Date());
    const lastNotifiedDate = localStorage.getItem("ollie-streak-login-toast-date");

    // Read stored streak data
    const saved = localStorage.getItem("ollie-scholarly-streak");
    let currentStreak = 4;
    let longestStreak = 7;
    let lastAccessDate = "";

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        currentStreak = parsed.currentStreak ?? 4;
        longestStreak = parsed.longestStreak ?? 7;
        lastAccessDate = parsed.lastAccessDate || "";
      } catch (e) {
        console.error("Failed to parse streak in toast:", e);
      }
    }

    // Determine if streak is maintained
    // If today hasn't been notified yet:
    if (lastNotifiedDate !== todayKey) {
      // Calculate bonus XP preview
      const bonusXp = 50 + Math.min(currentStreak * 15, 150);

      // Check if current streak corresponds to an Ollie badge milestone
      let unlockedBadgeTier: StreakBadgeTier | undefined = undefined;
      let milestoneTitle: string | undefined = undefined;
      if (currentStreak >= 30) {
        unlockedBadgeTier = "titan-30";
        milestoneTitle = "Grand Arcanum Titan (30-Day Milestone)";
      } else if (currentStreak >= 14) {
        unlockedBadgeTier = "cosmic-14";
        milestoneTitle = "Cosmic Vanguard (14-Day Milestone)";
      } else if (currentStreak >= 7) {
        unlockedBadgeTier = "solar-7";
        milestoneTitle = "Solar Scholar (7-Day Milestone)";
      }

      // Natural delay of 1.2s after app loads before popping subtle toast
      const timeout = setTimeout(() => {
        showToastWithData({
          streak: currentStreak,
          longestStreak,
          bonusXp,
          milestoneTitle,
          unlockedBadgeTier,
        });
        localStorage.setItem("ollie-streak-login-toast-date", todayKey);
      }, 1200);

      return () => clearTimeout(timeout);
    }
  }, []);

  // Listen to custom events for manual / real-time triggers
  useEffect(() => {
    const handleCustomTrigger = (e: CustomEvent<StreakToastData>) => {
      if (e.detail) {
        showToastWithData(e.detail);
      }
    };

    window.addEventListener(
      "ollie-show-streak-toast" as any,
      handleCustomTrigger as EventListener
    );

    return () => {
      window.removeEventListener(
        "ollie-show-streak-toast" as any,
        handleCustomTrigger as EventListener
      );
    };
  }, []);

  // Auto-dismiss countdown timer with pause on hover
  useEffect(() => {
    if (!isOpen || isPaused) return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, remainingTimeRef.current - elapsed);
      const newProgress = (remaining / durationMs) * 100;
      setProgress(newProgress);

      if (remaining <= 0) {
        setIsOpen(false);
        clearInterval(interval);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isOpen, isPaused]);

  const handleMouseEnter = () => {
    setIsPaused(true);
    remainingTimeRef.current = (progress / 100) * durationMs;
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
    startTimeRef.current = Date.now();
  };

  const handleViewStreak = () => {
    setIsOpen(false);
    if (setActiveTab) {
      setActiveTab("dashboard");
    }
    // Scroll to streak component if present
    setTimeout(() => {
      const el = document.getElementById("daily-scholarly-streak-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 150);
  };

  // Next milestone calculation
  const nextMilestone =
    toastData.streak < 7
      ? { target: 7, name: "Solar Scholar", remaining: 7 - toastData.streak }
      : toastData.streak < 14
      ? { target: 14, name: "Cosmic Vanguard", remaining: 14 - toastData.streak }
      : toastData.streak < 30
      ? { target: 30, name: "Grand Arcanum Titan", remaining: 30 - toastData.streak }
      : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="daily-streak-login-toast"
          initial={{ opacity: 0, y: -30, scale: 0.9, x: 0 }}
          animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
          exit={{ opacity: 0, y: -20, scale: 0.92, transition: { duration: 0.2 } }}
          transition={{ type: "spring", stiffness: 450, damping: 28 }}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[99999] max-w-[410px] w-[calc(100vw-32px)] sm:w-[410px]"
        >
          <div className="bg-white dark:bg-slate-900 border-3 border-charcoal rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.9)] overflow-hidden transition-all">
            {/* Top header ribbon */}
            <div className="bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 border-b-2 border-charcoal px-3.5 py-1.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                </span>
                <span className="font-display text-[11px] font-black text-charcoal uppercase tracking-wider flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 fill-tertiary-red text-tertiary-red" />
                  <span>Daily Login Streak Maintained!</span>
                </span>
              </div>

              <div className="flex items-center gap-1">
                <span className="bg-charcoal text-white text-[9px] font-mono font-black px-1.5 py-0.5 rounded leading-none">
                  DAY {toastData.streak}
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-charcoal hover:bg-black/10 rounded-md p-0.5 transition-colors cursor-pointer"
                  title="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Main content body */}
            <div className="p-3.5 space-y-2.5">
              <div className="flex items-start gap-3">
                {/* Visual Avatar / Badge */}
                <div className="shrink-0 relative">
                  {toastData.unlockedBadgeTier ? (
                    <div className="w-12 h-12 bg-amber-100 border-2 border-charcoal rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                      <OllieStreakBadge
                        tier={toastData.unlockedBadgeTier}
                        size={40}
                        unlocked={true}
                        animated={false}
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 bg-amber-400 border-2 border-charcoal rounded-xl flex flex-col items-center justify-center text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] relative">
                      <Flame className="w-6 h-6 fill-tertiary-red text-tertiary-red animate-pulse" />
                      <span className="text-[9px] font-mono font-black -mt-1 leading-tight">
                        {toastData.streak}d
                      </span>
                    </div>
                  )}
                </div>

                {/* Text Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="font-display text-sm font-black text-charcoal dark:text-white tracking-tight">
                      {toastData.streak}-Day Scholarly Momentum
                    </h4>
                  </div>

                  <p className="font-sans text-xs text-gray-600 dark:text-gray-300 leading-snug mt-0.5">
                    Your consecutive research attendance is active. Keep reading, synthesizing, and querying scrolls to retain your streak!
                  </p>

                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-black bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-600/40 px-2 py-0.5 rounded-md">
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      +{toastData.bonusXp} XP Boost Active
                    </span>

                    {nextMilestone && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-gray-500 dark:text-gray-400">
                        <span>{nextMilestone.remaining}d to {nextMilestone.name}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons & Desktop Notification toggle */}
              <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                {/* Browser alert permission button if not enabled */}
                {!browserNotificationEnabled && "Notification" in window && (
                  <button
                    type="button"
                    onClick={requestNotificationPermission}
                    className="text-[10px] font-mono font-bold text-gray-500 hover:text-charcoal dark:hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                    title="Enable desktop notifications for daily streak updates"
                  >
                    <Bell className="w-3 h-3 text-amber-500" />
                    <span>Desktop Alerts</span>
                  </button>
                )}

                {browserNotificationEnabled && (
                  <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <BellRing className="w-3 h-3" />
                    <span>Alerts On</span>
                  </span>
                )}

                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    onClick={handleViewStreak}
                    className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-charcoal border-2 border-charcoal rounded-lg font-display text-[11px] font-black uppercase shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all flex items-center gap-1"
                  >
                    <Calendar className="w-3 h-3 text-charcoal" />
                    <span>View Streak</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Countdown Progress Bar (Auto-dismiss) */}
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-tertiary-red transition-all ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
