import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Award,
  Sparkles,
  Lock,
  CheckCircle2,
  Zap,
  Info,
  ChevronRight,
  Flame,
  Star,
  Shield,
  Crown,
  Eye,
  X,
  Share2,
  Check,
  RefreshCw,
  Gift,
} from "lucide-react";
import OllieStreakBadge, {
  STREAK_BADGES_DATA,
  StreakBadgeTier,
} from "./OllieStreakBadge";

interface StreakRewardsShowcaseProps {
  currentStreak: number;
  longestStreak: number;
  xp?: number;
  onAddXp?: (amount: number) => void;
  onSimulateStreak?: (days: number) => void;
}

export default function StreakRewardsShowcase({
  currentStreak,
  longestStreak,
  xp = 14500,
  onAddXp,
  onSimulateStreak,
}: StreakRewardsShowcaseProps) {
  const [equippedBadge, setEquippedBadge] = useState<StreakBadgeTier | null>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("ollie-equipped-streak-badge") as StreakBadgeTier) || null;
    }
    return null;
  });

  const [selectedBadgeTier, setSelectedBadgeTier] = useState<StreakBadgeTier | null>(null);
  const [celebrationBadge, setCelebrationBadge] = useState<StreakBadgeTier | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  // Sync equipped badge to localStorage
  const handleEquipBadge = (tier: StreakBadgeTier) => {
    setEquippedBadge(tier);
    localStorage.setItem("ollie-equipped-streak-badge", tier);
    window.dispatchEvent(new CustomEvent("ollie-streak-badge-changed", { detail: tier }));

    // Also optionally sync with Ollie skin if matching
    const badgeConfig = STREAK_BADGES_DATA[tier];
    if (badgeConfig?.themeSkin) {
      localStorage.setItem("ollie-equipped-skin", badgeConfig.themeSkin);
      window.dispatchEvent(new CustomEvent("ollie-skin-changed", { detail: badgeConfig.themeSkin }));
    }
  };

  const handleUnequipBadge = () => {
    setEquippedBadge(null);
    localStorage.removeItem("ollie-equipped-streak-badge");
    window.dispatchEvent(new CustomEvent("ollie-streak-badge-changed", { detail: null }));
  };

  // Badge list in order
  const badgeTiers: StreakBadgeTier[] = ["solar-7", "cosmic-14", "titan-30"];

  return (
    <div className="bg-slate-900 border-4 border-charcoal rounded-3xl p-6 shadow-[8px_8px_0px_0px_var(--charcoal)] text-white relative overflow-hidden space-y-6">
      {/* Background Starlight & Ambient Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none" />
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b-2 border-slate-700/60 pb-5 relative z-10">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 bg-gradient-to-tr from-amber-500 to-yellow-300 border-3 border-charcoal rounded-2xl flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-charcoal shrink-0">
            <Crown className="w-8 h-8 text-charcoal fill-amber-700" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-black text-2xl md:text-3xl text-white uppercase tracking-tight">
                Streak Rewards & Ollie Badges
              </h3>
              <span className="px-3 py-0.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-charcoal border-2 border-charcoal rounded-lg font-mono text-[10px] font-black uppercase tracking-wider shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                Milestone Exclusives
              </span>
            </div>
            <p className="font-sans text-xs text-slate-300 font-bold mt-1">
              Unlock distinct aesthetic Ollie Badge variations and massive bonus XP for reaching 7, 14, and 30-day streak milestones.
            </p>
          </div>
        </div>

        {/* Status / Active Insignia Badge Pill */}
        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
          {equippedBadge ? (
            <div className="bg-slate-800/90 border-2 border-amber-400/80 rounded-2xl p-2.5 px-4 flex items-center gap-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <div className="w-9 h-9 shrink-0">
                <OllieStreakBadge
                  tier={equippedBadge}
                  size={36}
                  unlocked={true}
                  isEquipped={false}
                  showRibbon={false}
                  animated={false}
                />
              </div>
              <div className="text-left">
                <span className="font-mono text-[9px] font-black text-amber-300 uppercase block leading-tight">
                  ACTIVE SCHOLAR INSIGNIA
                </span>
                <span className="font-display font-black text-xs text-white uppercase">
                  {STREAK_BADGES_DATA[equippedBadge]?.name}
                </span>
              </div>
              <button
                type="button"
                onClick={handleUnequipBadge}
                className="ml-2 text-slate-400 hover:text-red-400 cursor-pointer p-1"
                title="Unequip badge"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="bg-slate-800/80 border-2 border-slate-700 rounded-2xl p-2.5 px-4 flex items-center gap-2 font-mono text-[11px] text-slate-300">
              <Shield className="w-4 h-4 text-slate-400" />
              <span>No Streak Badge Equipped</span>
            </div>
          )}

          {/* Quick Simulator / Test Controls for Reviewers */}
          {onSimulateStreak && (
            <div className="flex items-center gap-1.5 bg-slate-800/90 border-2 border-slate-700 rounded-2xl p-1.5">
              <span className="font-mono text-[9px] font-black text-slate-400 uppercase px-1.5">
                Simulate:
              </span>
              <button
                type="button"
                onClick={() => onSimulateStreak(7)}
                className="px-2 py-1 bg-amber-400 text-charcoal border border-charcoal rounded-lg font-mono text-[10px] font-black hover:bg-amber-300 cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                title="Simulate 7-Day Streak"
              >
                7d
              </button>
              <button
                type="button"
                onClick={() => onSimulateStreak(14)}
                className="px-2 py-1 bg-purple-500 text-white border border-charcoal rounded-lg font-mono text-[10px] font-black hover:bg-purple-400 cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                title="Simulate 14-Day Streak"
              >
                14d
              </button>
              <button
                type="button"
                onClick={() => onSimulateStreak(30)}
                className="px-2 py-1 bg-red-600 text-white border border-charcoal rounded-lg font-mono text-[10px] font-black hover:bg-red-500 cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                title="Simulate 30-Day Streak"
              >
                30d
              </button>
              <button
                type="button"
                onClick={() => onSimulateStreak(4)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
                title="Reset to 4 Days"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3 Milestone Badges Showcase Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        {badgeTiers.map((tier) => {
          const config = STREAK_BADGES_DATA[tier];
          const isUnlocked = currentStreak >= config.milestoneDays;
          const isEquippedThis = equippedBadge === tier;
          const progressPercent = Math.min(
            100,
            Math.floor((currentStreak / config.milestoneDays) * 100)
          );
          const daysRemaining = Math.max(0, config.milestoneDays - currentStreak);

          return (
            <motion.div
              key={tier}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className={`border-4 border-charcoal rounded-3xl p-5 flex flex-col justify-between relative transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] ${
                isUnlocked
                  ? tier === "solar-7"
                    ? "bg-gradient-to-b from-slate-900 to-amber-950/40 border-amber-500/80"
                    : tier === "cosmic-14"
                    ? "bg-gradient-to-b from-slate-900 to-purple-950/40 border-purple-500/80"
                    : "bg-gradient-to-b from-slate-900 to-red-950/40 border-red-500/80"
                  : "bg-slate-800/90 border-slate-700 opacity-90"
              }`}
            >
              {/* Milestone Days Corner Tag */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className={`px-3 py-1 border-2 border-charcoal rounded-xl font-mono text-[10px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                    isUnlocked
                      ? tier === "solar-7"
                        ? "bg-amber-400 text-charcoal"
                        : tier === "cosmic-14"
                        ? "bg-purple-500 text-white"
                        : "bg-red-600 text-white"
                      : "bg-slate-700 text-slate-300"
                  }`}
                >
                  {config.milestoneDays} Days Milestone
                </span>

                {isUnlocked ? (
                  <span className="flex items-center gap-1 font-mono text-[10px] font-black text-emerald-400 bg-emerald-950/80 border border-emerald-500/50 px-2.5 py-0.5 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>UNLOCKED</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 font-mono text-[10px] font-bold text-slate-400 bg-slate-900/80 border border-slate-700 px-2.5 py-0.5 rounded-lg">
                    <Lock className="w-3 h-3 text-slate-400" />
                    <span>{daysRemaining} Days Left</span>
                  </span>
                )}
              </div>

              {/* Large Aesthetic Ollie Badge Visual */}
              <div className="my-3 py-4 flex items-center justify-center relative">
                <OllieStreakBadge
                  tier={tier}
                  size={150}
                  unlocked={isUnlocked}
                  isEquipped={isEquippedThis}
                  animated={isUnlocked}
                  onClick={() => setSelectedBadgeTier(tier)}
                />
              </div>

              {/* Badge Details & Perks */}
              <div className="space-y-3 pt-2">
                <div>
                  <h4 className="font-display font-black text-xl text-white uppercase leading-tight tracking-tight">
                    {config.name}
                  </h4>
                  <span
                    className={`font-mono text-[10px] font-black uppercase tracking-wider block mt-0.5 ${
                      tier === "solar-7"
                        ? "text-amber-400"
                        : tier === "cosmic-14"
                        ? "text-purple-400"
                        : "text-red-400"
                    }`}
                  >
                    {config.tierLabel} • +{config.bonusXp} Bonus XP
                  </span>
                </div>

                <p className="font-sans text-xs text-slate-300 leading-relaxed line-clamp-2">
                  {config.lore}
                </p>

                {/* Progress Bar towards Milestone */}
                <div className="space-y-1 bg-slate-900/80 border border-slate-700 p-2.5 rounded-2xl">
                  <div className="flex items-center justify-between font-mono text-[9px] font-black">
                    <span className="text-slate-400">Streak Progress:</span>
                    <span className={isUnlocked ? "text-emerald-400" : "text-amber-400"}>
                      {currentStreak} / {config.milestoneDays} Days ({progressPercent}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full border border-slate-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isUnlocked
                          ? "bg-emerald-400"
                          : tier === "solar-7"
                          ? "bg-amber-400"
                          : tier === "cosmic-14"
                          ? "bg-purple-500"
                          : "bg-red-500"
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedBadgeTier(tier)}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-white border-2 border-charcoal rounded-xl font-display text-[11px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-1 cursor-pointer transition-all active:translate-y-0.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect</span>
                  </button>

                  {isUnlocked ? (
                    isEquippedThis ? (
                      <button
                        type="button"
                        onClick={handleUnequipBadge}
                        className="py-2.5 px-3 bg-emerald-500 text-charcoal border-2 border-charcoal rounded-xl font-display text-[11px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-1 cursor-pointer transition-all"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Equipped</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleEquipBadge(tier)}
                        className={`py-2.5 px-3 border-2 border-charcoal rounded-xl font-display text-[11px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-1 cursor-pointer transition-all active:translate-y-0.5 text-charcoal ${
                          tier === "solar-7"
                            ? "bg-amber-400 hover:bg-amber-300"
                            : tier === "cosmic-14"
                            ? "bg-purple-400 hover:bg-purple-300"
                            : "bg-red-400 hover:bg-red-300"
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Equip Badge</span>
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="py-2.5 px-3 bg-slate-800/50 text-slate-500 border-2 border-slate-700/60 rounded-xl font-display text-[11px] font-black uppercase flex items-center justify-center gap-1 cursor-not-allowed"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Locked</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* High-Resolution Badge Lore & 3D Inspection Lightbox Modal */}
      <AnimatePresence>
        {selectedBadgeTier && (
          <div
            className="fixed inset-0 z-50 bg-charcoal/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedBadgeTier(null)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border-4 border-charcoal rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] text-white space-y-6 relative"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedBadgeTier(null)}
                className="absolute top-5 right-5 p-2 bg-slate-800 hover:bg-slate-700 border-2 border-charcoal rounded-xl text-slate-300 hover:text-white cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Modal Header */}
              {(() => {
                const config = STREAK_BADGES_DATA[selectedBadgeTier];
                const isUnlocked = currentStreak >= config.milestoneDays;
                const isEquippedThis = equippedBadge === selectedBadgeTier;

                return (
                  <>
                    <div className="flex items-center gap-3 pr-10">
                      <div className="p-2.5 bg-amber-400/20 border-2 border-amber-400 rounded-2xl text-amber-400">
                        <Award className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="font-mono text-[10px] font-black uppercase text-amber-400 tracking-wider">
                          Ollie Streak Insignia Lore & Visual Spec
                        </span>
                        <h3 className="font-display font-black text-2xl md:text-3xl text-white uppercase tracking-tight">
                          {config.name}
                        </h3>
                      </div>
                    </div>

                    {/* Centered Large Vector Insignia Display */}
                    <div className="p-8 bg-slate-950 border-3 border-charcoal rounded-3xl flex flex-col items-center justify-center relative overflow-hidden shadow-[inset_0px_0px_20px_rgba(0,0,0,0.8)]">
                      <div className="absolute inset-0 bg-[radial-gradient(#475569_1px,transparent_1px)] [background-size:12px_12px] opacity-30" />
                      <OllieStreakBadge
                        tier={selectedBadgeTier}
                        size={200}
                        unlocked={isUnlocked}
                        isEquipped={isEquippedThis}
                        animated={true}
                        showRibbon={true}
                      />
                    </div>

                    {/* Philosophical Quote Card */}
                    <div className="bg-slate-800/80 border-2 border-slate-700 rounded-2xl p-4 text-center">
                      <p className="font-serif italic text-sm text-amber-200 leading-relaxed">
                        {config.quote}
                      </p>
                      <span className="font-mono text-[10px] text-slate-400 uppercase font-black block mt-1">
                        — Ollie Laboratory Codex, Vol. {config.milestoneDays}
                      </span>
                    </div>

                    {/* Lore Story */}
                    <div className="space-y-2">
                      <h5 className="font-display font-black text-sm uppercase text-white tracking-wider flex items-center gap-2">
                        <Info className="w-4 h-4 text-primary-blue" />
                        <span>Academic Distinction & Significance</span>
                      </h5>
                      <p className="font-sans text-sm text-slate-300 leading-relaxed">
                        {config.lore}
                      </p>
                    </div>

                    {/* Unlocked Perks List */}
                    <div className="space-y-2.5">
                      <h5 className="font-display font-black text-sm uppercase text-white tracking-wider flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-yellow-400" />
                        <span>Special Scholar Perks & Attribute Enhancements</span>
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {config.perks.map((perk, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 bg-slate-800/90 border border-slate-700 rounded-xl flex items-center gap-2 font-mono text-xs text-slate-200"
                          >
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>{perk}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800">
                      <div className="font-mono text-xs text-slate-400">
                        Milestone Requirement:{" "}
                        <span className="text-white font-bold">{config.milestoneDays} Days</span> (Current:{" "}
                        <span className="text-amber-400 font-bold">{currentStreak} Days</span>)
                      </div>

                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(
                              `Check out my Ollie Streak Badge: ${config.name} (${config.milestoneDays}-Day Milestone) on Ollie Research Lab!`
                            );
                            setCopiedShare(true);
                            setTimeout(() => setCopiedShare(false), 2500);
                          }}
                          className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1.5 cursor-pointer"
                        >
                          <Share2 className="w-4 h-4" />
                          <span>{copiedShare ? "Copied Link!" : "Share Badge"}</span>
                        </button>

                        {isUnlocked ? (
                          isEquippedThis ? (
                            <button
                              type="button"
                              onClick={handleUnequipBadge}
                              className="py-3 px-5 bg-emerald-500 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                              <span>Equipped on Avatar</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                handleEquipBadge(selectedBadgeTier);
                                setSelectedBadgeTier(null);
                              }}
                              className="py-3 px-5 bg-amber-400 hover:bg-amber-300 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1.5 cursor-pointer"
                            >
                              <Sparkles className="w-4 h-4" />
                              <span>Equip Badge as Insignia</span>
                            </button>
                          )
                        ) : (
                          <div className="py-3 px-5 bg-slate-800 text-slate-400 border-2 border-slate-700 rounded-xl font-display text-xs font-black uppercase flex items-center gap-1.5">
                            <Lock className="w-4 h-4" />
                            <span>Unlock at {config.milestoneDays} Days</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
