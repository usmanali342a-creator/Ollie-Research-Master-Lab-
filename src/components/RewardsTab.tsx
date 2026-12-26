import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import OllieLogo from "./OllieLogo";

interface RewardsTabProps {
  xp: number;
  onAddXp: (amount: number) => void;
  onNavigate: (tabId: string) => void;
  equippedSkin?: string;
  onSelectSkin?: (skinId: string) => void;
}

export interface BadgeItem {
  id: string;
  title: string;
  tier: "GOLD" | "SILVER" | "BRONZE" | "LOCKED";
  description: string;
  icon: string;
  unlocked: boolean;
  bgClass?: string;
  borderClass?: string;
}

export interface SkinItem {
  id: string;
  name: string;
  rarity: "RARE" | "EPIC" | "LEGENDARY" | "LOCKED";
  tags: string[];
  imageSrc?: string;
  equipped: boolean;
  locked: boolean;
  lockRequirement?: string;
  xpProgress?: { current: number; total: number };
}

export default function RewardsTab({
  xp,
  onAddXp,
  onNavigate,
  equippedSkin = "cyber",
  onSelectSkin,
}: RewardsTabProps) {
  const [hasClaimedMission, setHasClaimedMission] = useState(false);
  const [activeSkin, setActiveSkin] = useState<string>(equippedSkin);
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem | null>(null);
  const [showClaimSuccess, setShowClaimSuccess] = useState(false);

  // Badges matching the screenshot
  const [badges] = useState<BadgeItem[]>([
    {
      id: "neural-architect",
      title: "NEURAL ARCHITECT",
      tier: "LOCKED",
      description: "Complete Quest to Unlock",
      icon: "account_tree",
      unlocked: false,
    },
    {
      id: "night-owl",
      title: "NIGHT OWL",
      tier: "SILVER",
      description: "Completed 5 tasks after midnight",
      icon: "bedtime",
      unlocked: true,
    },
    {
      id: "source-master",
      title: "SOURCE MASTER",
      tier: "GOLD",
      description: "Cited 50 high-quality sources",
      icon: "menu_book",
      unlocked: true,
      bgClass: "bg-secondary-yellow",
    },
    {
      id: "quick-thinker",
      title: "QUICK THINKER",
      tier: "BRONZE",
      description: "Answered 10 quizzes in under 1min",
      icon: "electric_bolt",
      unlocked: true,
    },
    {
      id: "quantum-leap",
      title: "QUANTUM LEAP",
      tier: "LOCKED",
      description: "Reach Level 50 to unlock",
      icon: "lock",
      unlocked: false,
    },
  ]);

  // Skins matching customizer options
  const [skins, setSkins] = useState<SkinItem[]>([
    {
      id: "stealth",
      name: "STEALTH MODE",
      rarity: "LEGENDARY",
      tags: ["LEGENDARY", "ARMORED"],
      equipped: activeSkin === "stealth",
      locked: false,
    },
    {
      id: "golden",
      name: "GOLDEN SCHOLAR",
      rarity: "LEGENDARY",
      tags: ["LEGENDARY", "DIPLOMA"],
      equipped: activeSkin === "golden",
      locked: false,
    },
    {
      id: "cyber",
      name: "CYBER OLLIE",
      rarity: "RARE",
      tags: ["RARE", "ANIMATED"],
      equipped: activeSkin === "cyber",
      locked: false,
    },
    {
      id: "cosmic",
      name: "COSMIC EXPLORER",
      rarity: "LEGENDARY",
      tags: ["LEGENDARY", "GALAXY WINGS"],
      equipped: activeSkin === "cosmic",
      locked: false,
    },
    {
      id: "biohazard",
      name: "BIO-HAZARD",
      rarity: "EPIC",
      tags: ["EPIC", "NEW"],
      equipped: activeSkin === "biohazard",
      locked: false,
    },
    {
      id: "classic",
      name: "CLASSIC OLLIE",
      rarity: "LOCKED",
      tags: ["OG LAB STYLE"],
      equipped: activeSkin === "classic",
      locked: false,
    },
  ]);

  const handleClaim = () => {
    if (hasClaimedMission) return;
    onAddXp(1200);
    setHasClaimedMission(true);
    setShowClaimSuccess(true);
    setTimeout(() => setShowClaimSuccess(false), 4000);
  };

  const handleSelectSkin = (skinId: string) => {
    setActiveSkin(skinId);
    setSkins((prev) =>
      prev.map((s) => ({
        ...s,
        equipped: s.id === skinId,
      }))
    );
    if (onSelectSkin) {
      onSelectSkin(skinId);
    }
  };

  const currentLvl = Math.floor(xp / 1000) + 1;
  const xpIntoLevel = xp % 1000;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12 font-sans text-charcoal">
      {/* Header bar matching screenshot */}
      <div className="bg-white border-4 border-charcoal p-4 rounded-2xl flex items-center justify-between shadow-[4px_4px_0px_0px_var(--charcoal)]">
        <div className="flex items-center gap-3">
          <OllieLogo size={40} className="rotate-[-3deg]" />
          <div>
            <h2 className="font-display font-black text-xl tracking-tight uppercase text-primary-blue">
              RESEARCH LAB
            </h2>
            <p className="font-mono text-[10px] text-gray-500 font-bold uppercase tracking-wider">
              Quest Rewards & Ollie Skins
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-yellow-100 border-2 border-charcoal px-3 py-1 rounded-full text-xs font-black font-display text-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
          <span className="material-symbols-outlined text-amber-500 text-sm font-bold">star</span>
          +{xp} XP
        </div>
      </div>

      {/* OLLIE CUSTOMIZER DIRECT LINK BANNER */}
      <div className="bg-secondary-container border-4 border-charcoal p-5 rounded-2xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white border-3 border-charcoal rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_var(--charcoal)] shrink-0">
            <span className="material-symbols-outlined text-primary-blue text-2xl font-bold">
              smart_toy
            </span>
          </div>
          <div>
            <span className="bg-tertiary-red text-white font-mono text-[9px] font-black px-2 py-0.5 rounded border border-charcoal uppercase tracking-widest inline-block mb-1">
              LAB MODULE 02
            </span>
            <h3 className="font-display font-black text-lg text-charcoal uppercase leading-tight">
              OLLIE CUSTOMIZER STAGE
            </h3>
            <p className="font-mono text-xs font-bold text-gray-700">
              Configure chassis, swap legendary skins & calibrate haptics
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate("customizer")}
          className="bg-primary-blue text-white font-display font-black px-5 py-2.5 border-3 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_var(--charcoal)] hover:shadow-[5px_5px_0px_0px_var(--charcoal)] hover:-translate-y-0.5 active:translate-y-0.5 transition-all uppercase text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <span>OPEN CUSTOMIZER</span>
          <span className="material-symbols-outlined text-base">arrow_forward</span>
        </button>
      </div>

      {/* MISSION REWARD CARD (+1,200 XP) */}
      <div className="bg-white border-4 border-charcoal rounded-2xl p-6 text-center shadow-[6px_6px_0px_0px_var(--charcoal)] relative overflow-hidden">
        <span className="font-mono text-xs font-black uppercase text-primary-blue tracking-widest block mb-2">
          MISSION REWARD
        </span>
        <div className="flex items-center justify-center gap-4 my-2">
          <div className="w-14 h-14 bg-white border-4 border-charcoal rounded-full flex items-center justify-center shadow-[3px_3px_0px_0px_var(--charcoal)]">
            <span className="material-symbols-outlined text-secondary-yellow text-3xl font-black">
              star
            </span>
          </div>
          <span className="font-display font-black text-5xl md:text-6xl text-charcoal tracking-tight">
            +1,200 <span className="text-secondary-yellow drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">XP</span>
          </span>
        </div>
      </div>

      {/* CURRENT PROGRESS CARD */}
      <div className="bg-white border-4 border-charcoal rounded-2xl p-5 shadow-[4px_4px_0px_0px_var(--charcoal)]">
        <div className="flex justify-between items-center mb-3 font-mono text-xs font-black uppercase tracking-wider">
          <span className="text-gray-500">CURRENT PROGRESS</span>
          <span className="text-primary-blue font-display text-sm font-bold">
            LVL {currentLvl} → {currentLvl + 1}
          </span>
        </div>
        <div className="w-full bg-slate-100 border-3 border-charcoal rounded-full h-7 relative overflow-hidden p-0.5 shadow-[inset_0px_2px_4px_rgba(0,0,0,0.1)]">
          <div
            className="bg-primary-blue h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(10, (xpIntoLevel / 1000) * 100))}%` }}
          />
        </div>
        <div className="text-center font-mono text-[10px] font-black text-charcoal uppercase tracking-widest mt-2">
          {xpIntoLevel} / 1000 XP TO NEXT LEVEL
        </div>
      </div>

      {/* QUEST REWARDS OVERVIEW */}
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="font-display font-black text-2xl uppercase tracking-tight text-charcoal">
            QUEST REWARDS
          </h3>
          <p className="font-sans text-xs text-gray-500 font-semibold mt-0.5">
            Neural Network Optimization
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-secondary-yellow border-4 border-charcoal rounded-2xl p-4 text-center shadow-[4px_4px_0px_0px_var(--charcoal)] flex flex-col items-center justify-center">
            <span className="material-symbols-outlined text-charcoal text-2xl font-bold mb-1">
              stars
            </span>
            <span className="font-display font-black text-lg text-charcoal uppercase tracking-wider">
              12 BADGES
            </span>
          </div>

          <div className="bg-tertiary-red border-4 border-charcoal rounded-2xl p-4 text-center shadow-[4px_4px_0px_0px_var(--charcoal)] text-white flex flex-col items-center justify-center">
            <span className="material-symbols-outlined text-white text-2xl font-bold mb-1">
              palette
            </span>
            <span className="font-display font-black text-lg text-white uppercase tracking-wider">
              4 SKINS
            </span>
          </div>
        </div>
      </div>

      {/* COLLECTION PREVIEW: BADGES */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-1 bg-primary-blue rounded-full" />
          <h3 className="font-display font-black text-xl uppercase tracking-tight text-charcoal">
            COLLECTION PREVIEW: BADGES
          </h3>
        </div>

        <div className="space-y-3">
          {badges.map((badge) => {
            const isLocked = badge.tier === "LOCKED" || !badge.unlocked;
            return (
              <div
                key={badge.id}
                onClick={() => setSelectedBadge(badge)}
                className={`p-4 rounded-2xl border-4 transition-all cursor-pointer flex items-center gap-4 ${
                  isLocked
                    ? "border-dashed border-gray-400 bg-slate-50 opacity-80 hover:opacity-100"
                    : badge.bgClass
                    ? `${badge.bgClass} border-charcoal shadow-[4px_4px_0px_0px_var(--charcoal)]`
                    : "bg-white border-charcoal shadow-[4px_4px_0px_0px_var(--charcoal)] hover:-translate-y-0.5"
                }`}
              >
                {/* Badge Icon Circle */}
                <div
                  className={`w-14 h-14 rounded-full border-3 border-charcoal flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                    isLocked ? "bg-slate-200 text-gray-500" : "bg-white text-charcoal"
                  }`}
                >
                  <span className="material-symbols-outlined text-2xl font-bold">
                    {badge.icon}
                  </span>
                </div>

                {/* Badge Text */}
                <div className="flex-grow">
                  <span
                    className={`font-mono text-[9px] font-black uppercase tracking-widest block ${
                      isLocked
                        ? "text-gray-400"
                        : badge.tier === "GOLD"
                        ? "text-amber-900"
                        : badge.tier === "SILVER"
                        ? "text-blue-900 font-bold"
                        : "text-amber-800"
                    }`}
                  >
                    {badge.tier === "LOCKED" ? "LOCKED" : `${badge.tier} TIER`}
                  </span>
                  <h4 className="font-display font-black text-md text-charcoal uppercase leading-tight">
                    {badge.title}
                  </h4>
                  <p className="font-sans text-xs text-gray-600 mt-0.5">
                    {badge.description}
                  </p>
                </div>

                <span className="material-symbols-outlined text-gray-400">chevron_right</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* OLLIE SKINS SECTION */}
      <div className="space-y-6 pt-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-1 bg-tertiary-red rounded-full" />
          <h3 className="font-display font-black text-2xl uppercase tracking-tight text-charcoal">
            OLLIE SKINS
          </h3>
        </div>

        <div className="space-y-6">
          {skins.map((skin) => {
            const isSelected = activeSkin === skin.id;

            if (skin.locked) {
              return (
                <div
                  key={skin.id}
                  className="bg-slate-50 border-4 border-dashed border-gray-400 rounded-2xl p-6 text-center space-y-4 opacity-80"
                >
                  <div className="w-16 h-16 mx-auto bg-slate-200 border-3 border-gray-400 rounded-2xl flex items-center justify-center text-gray-400">
                    <span className="material-symbols-outlined text-3xl font-bold">checkroom</span>
                  </div>
                  <div>
                    <h4 className="font-display font-black text-xl text-gray-700 uppercase">
                      {skin.name}
                    </h4>
                    <p className="font-mono text-xs text-gray-500 font-bold uppercase mt-1">
                      {skin.lockRequirement}
                    </p>
                  </div>

                  {skin.xpProgress && (
                    <div className="space-y-1.5 max-w-md mx-auto">
                      <div className="w-full bg-gray-200 border-2 border-gray-400 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-gray-400 h-full rounded-full"
                          style={{
                            width: `${(skin.xpProgress.current / skin.xpProgress.total) * 100}%`,
                          }}
                        />
                      </div>
                      <p className="font-mono text-[9px] text-gray-500 font-bold uppercase tracking-widest">
                        {skin.xpProgress.current} / {skin.xpProgress.total} XP EARNED
                      </p>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div
                key={skin.id}
                className={`bg-white border-4 border-charcoal rounded-2xl overflow-hidden shadow-[6px_6px_0px_0px_var(--charcoal)] transition-all ${
                  isSelected ? "ring-4 ring-primary-blue/30" : ""
                }`}
              >
                {/* Banner Header Image */}
                <div
                  className={`h-40 relative flex items-center justify-center p-4 border-b-4 border-charcoal ${
                    skin.id === "cyber"
                      ? "bg-gradient-to-r from-blue-600 to-indigo-700"
                      : "bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500"
                  }`}
                >
                  {/* Badge sticker in header */}
                  {skin.id === "cyber" && (
                    <span className="absolute top-3 right-3 bg-charcoal text-white font-mono text-[9px] font-black uppercase px-2.5 py-1 rounded border border-white tracking-widest">
                      EQUIPPED
                    </span>
                  )}
                  {skin.id === "biohazard" && (
                    <span className="absolute top-3 right-3 bg-tertiary-red text-white font-mono text-[9px] font-black uppercase px-2.5 py-1 rounded border-2 border-charcoal tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      NEW
                    </span>
                  )}

                  {/* Character Illustration Placeholder */}
                  <div className="text-center text-white">
                    <OllieLogo
                      size={80}
                      className="mx-auto filter drop-shadow-[3px_3px_0px_rgba(0,0,0,1)]"
                    />
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-5 space-y-4">
                  <div>
                    <h4 className="font-display font-black text-2xl text-charcoal uppercase">
                      {skin.name}
                    </h4>
                    <div className="flex gap-2 mt-2">
                      {skin.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`font-mono text-[9px] font-black uppercase px-2.5 py-0.5 border-2 border-charcoal rounded-md shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] ${
                            tag === "RARE"
                              ? "bg-secondary-yellow text-amber-950"
                              : tag === "ANIMATED"
                              ? "bg-slate-200 text-charcoal"
                              : "bg-amber-300 text-amber-950"
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectSkin(skin.id)}
                    className={`w-full py-3.5 border-4 border-charcoal rounded-xl font-display text-sm font-black uppercase tracking-wider transition-all cursor-pointer shadow-[4px_4px_0px_0px_var(--charcoal)] active:translate-y-1 ${
                      isSelected
                        ? "bg-primary-blue text-white hover:bg-blue-600"
                        : "bg-white text-charcoal hover:bg-slate-50"
                    }`}
                  >
                    {isSelected ? "Skin Equipped" : "Select Skin"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ACTION BUTTONS: CLAIM REWARDS & RETURN TO QUEST */}
      <div className="space-y-3 pt-6">
        <button
          type="button"
          onClick={handleClaim}
          disabled={hasClaimedMission}
          className={`w-full py-4 border-4 border-charcoal rounded-2xl font-display text-lg font-black uppercase tracking-wider transition-all cursor-pointer shadow-[6px_6px_0px_0px_var(--charcoal)] active:translate-y-1 ${
            hasClaimedMission
              ? "bg-gray-200 text-gray-500 cursor-not-allowed shadow-[2px_2px_0px_0px_var(--charcoal)]"
              : "bg-primary-blue hover:bg-blue-600 text-white"
          }`}
        >
          {hasClaimedMission ? "Rewards Claimed (+1,200 XP)" : "Claim Rewards (+1,200 XP)"}
        </button>

        <button
          type="button"
          onClick={() => onNavigate("quests")}
          className="w-full py-4 bg-white hover:bg-slate-50 text-charcoal border-4 border-charcoal rounded-2xl font-display text-lg font-black uppercase tracking-wider transition-all cursor-pointer shadow-[6px_6px_0px_0px_var(--charcoal)] active:translate-y-1"
        >
          Return to Quest
        </button>
      </div>

      {/* MASCOT CELEBRATION FOOTER */}
      <div className="bg-amber-50 border-4 border-charcoal rounded-3xl p-6 text-center shadow-[6px_6px_0px_0px_var(--charcoal)] relative overflow-hidden mt-8">
        <div className="inline-block bg-secondary-yellow text-charcoal font-display font-black text-sm uppercase px-4 py-1.5 border-2 border-charcoal rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -rotate-2 mb-3">
          GREAT JOB!
        </div>
        <div className="flex justify-center items-center gap-3">
          <OllieLogo size={70} className="filter drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]" />
        </div>
        <p className="font-sans text-xs text-gray-600 max-w-sm mx-auto mt-3 font-semibold leading-relaxed">
          You've completed the Neural Network Optimization milestone! Keep completing daily quests to unlock exclusive animated skins.
        </p>
      </div>

      {/* NAVIGATION QUICK BAR (Matching screenshot bottom bar) */}
      <div className="bg-white border-4 border-charcoal rounded-2xl p-2 shadow-[4px_4px_0px_0px_var(--charcoal)] grid grid-cols-4 gap-2 text-center">
        <button
          onClick={() => onNavigate("quests")}
          className="p-2 rounded-xl border-2 border-transparent hover:border-charcoal hover:bg-slate-50 transition-all flex flex-col items-center cursor-pointer"
        >
          <span className="material-symbols-outlined text-gray-600 text-xl">emoji_events</span>
          <span className="font-mono text-[9px] font-bold uppercase text-gray-500 mt-1">Quests</span>
        </button>

        <button
          onClick={() => onNavigate("library")}
          className="p-2 rounded-xl border-2 border-transparent hover:border-charcoal hover:bg-slate-50 transition-all flex flex-col items-center cursor-pointer"
        >
          <span className="material-symbols-outlined text-gray-600 text-xl">folder_special</span>
          <span className="font-mono text-[9px] font-bold uppercase text-gray-500 mt-1">Projects</span>
        </button>

        <button
          onClick={() => onNavigate("rewards")}
          className="p-2 rounded-xl border-2 border-charcoal bg-secondary-yellow text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all flex flex-col items-center cursor-pointer"
        >
          <span className="material-symbols-outlined text-charcoal text-xl font-bold">card_giftcard</span>
          <span className="font-display text-[9px] font-black uppercase text-charcoal mt-1">Rewards</span>
        </button>

        <button
          onClick={() => onNavigate("profile")}
          className="p-2 rounded-xl border-2 border-transparent hover:border-charcoal hover:bg-slate-50 transition-all flex flex-col items-center cursor-pointer"
        >
          <span className="material-symbols-outlined text-gray-600 text-xl">account_circle</span>
          <span className="font-mono text-[9px] font-bold uppercase text-gray-500 mt-1">Profile</span>
        </button>
      </div>

      {/* BADGE DETAIL MODAL */}
      <AnimatePresence>
        {selectedBadge && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-charcoal/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedBadge(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border-4 border-charcoal rounded-3xl p-6 max-w-sm w-full neo-shadow-lg text-center space-y-4"
            >
              <div className="w-20 h-20 mx-auto bg-amber-100 border-3 border-charcoal rounded-full flex items-center justify-center text-amber-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <span className="material-symbols-outlined text-4xl font-bold">
                  {selectedBadge.icon}
                </span>
              </div>
              <div>
                <span className="font-mono text-[10px] font-black text-primary-blue uppercase tracking-widest">
                  {selectedBadge.tier} BADGE
                </span>
                <h3 className="font-display font-black text-2xl text-charcoal uppercase">
                  {selectedBadge.title}
                </h3>
                <p className="font-sans text-xs text-gray-600 mt-2 leading-relaxed">
                  {selectedBadge.description}
                </p>
              </div>

              <button
                onClick={() => setSelectedBadge(null)}
                className="w-full py-2.5 bg-secondary-yellow text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                Close Preview
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CLAIM SUCCESS TOAST */}
      <AnimatePresence>
        {showClaimSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 bg-secondary-yellow text-charcoal border-4 border-charcoal p-4 rounded-2xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex items-center gap-3"
          >
            <span className="material-symbols-outlined text-3xl font-black text-amber-900">
              celebration
            </span>
            <div>
              <h4 className="font-display font-black text-sm uppercase">Reward Claimed!</h4>
              <p className="font-sans text-xs text-amber-950 font-bold">
                +1,200 XP added to your Scholar Level!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
