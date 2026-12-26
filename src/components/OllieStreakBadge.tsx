import React from "react";
import { motion } from "motion/react";

export type StreakBadgeTier = "solar-7" | "cosmic-14" | "titan-30";

export interface StreakBadgeConfig {
  id: StreakBadgeTier;
  milestoneDays: number;
  name: string;
  shortTitle: string;
  tierLabel: string;
  tierColor: string;
  bgGradient: string;
  borderClass: string;
  bonusXp: number;
  lore: string;
  quote: string;
  perks: string[];
  themeSkin: string;
}

export const STREAK_BADGES_DATA: Record<StreakBadgeTier, StreakBadgeConfig> = {
  "solar-7": {
    id: "solar-7",
    milestoneDays: 7,
    name: "Solar Scholar Ollie",
    shortTitle: "7-Day Solar",
    tierLabel: "Solar Radiant Tier",
    tierColor: "#d97706",
    bgGradient: "from-amber-400 via-yellow-500 to-orange-500",
    borderClass: "border-amber-600",
    bonusXp: 250,
    lore: "Awarded to researchers who ignite their scholarly discipline through 7 consecutive days of rigorous laboratory inquiry.",
    quote: "“The mind that burns with steady curiosity outshines the brightest stellar forge.”",
    perks: [
      "+250 Instant Milestone Bonus XP",
      "Solar Scholar Profile Insignia Aura",
      "Gilded Sunburst Ollie Avatar Variation",
      "1.25x Research Synth Particle Multiplier",
    ],
    themeSkin: "golden",
  },
  "cosmic-14": {
    id: "cosmic-14",
    milestoneDays: 14,
    name: "Cosmic Vanguard Ollie",
    shortTitle: "14-Day Cosmic",
    tierLabel: "Celestial Plasma Tier",
    tierColor: "#9333ea",
    bgGradient: "from-indigo-500 via-purple-600 to-pink-500",
    borderClass: "border-purple-700",
    bonusXp: 500,
    lore: "Granted to dedicated lab pioneers who have mapped intellectual orbits across 14 unbroken days of neural discovery.",
    quote: "“Across deep spacetime, constant dedication curves the very fabric of knowledge.”",
    perks: [
      "+500 Instant Milestone Bonus XP",
      "Cosmic Vanguard Orbit Ring Insignia",
      "Nebula Plasma Visor Ollie Avatar Variation",
      "Planetary Citation Resonance Glow",
    ],
    themeSkin: "cosmic",
  },
  "titan-30": {
    id: "titan-30",
    milestoneDays: 30,
    name: "Grand Arcanum Titan Ollie",
    shortTitle: "30-Day Titan",
    tierLabel: "Grand Master Legendary Tier",
    tierColor: "#dc2626",
    bgGradient: "from-yellow-400 via-red-500 to-purple-800",
    borderClass: "border-red-600",
    bonusXp: 1000,
    lore: "The pinnacle of academic endurance. Reserved for legendary titans who maintain 30 continuous days of peerless scholarly excellence.",
    quote: "“He who masters the 30-day continuum commands the keys to the Grand Arcanum.”",
    perks: [
      "+1,000 Instant Milestone Bonus XP",
      "Grand Titan Imperial Crown & Laurels",
      "Prismatic Hologram Ollie Avatar Variation",
      "Exclusive Mythic Arcanum Lab Watermark",
    ],
    themeSkin: "cyber",
  },
};

interface OllieStreakBadgeProps {
  tier: StreakBadgeTier;
  size?: number;
  unlocked?: boolean;
  isEquipped?: boolean;
  animated?: boolean;
  className?: string;
  showRibbon?: boolean;
  onClick?: () => void;
}

export default function OllieStreakBadge({
  tier,
  size = 120,
  unlocked = false,
  isEquipped = false,
  animated = true,
  className = "",
  showRibbon = true,
  onClick,
}: OllieStreakBadgeProps) {
  const badge = STREAK_BADGES_DATA[tier];

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex flex-col items-center justify-center select-none ${
        onClick ? "cursor-pointer group" : ""
      } ${className}`}
      style={{ width: size, height: showRibbon ? size * 1.25 : size }}
    >
      {/* SVG Medallion Canvas */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 400 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full transition-transform duration-300 ${
          animated && unlocked ? "group-hover:scale-105" : ""
        } ${!unlocked ? "filter grayscale contrast-75 opacity-70" : ""}`}
      >
        <defs>
          {/* Gradients */}
          <linearGradient id={`goldGrad_${tier}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="35%" stopColor="#f59e0b" />
            <stop offset="70%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>

          <linearGradient id={`cosmicGrad_${tier}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="35%" stopColor="#9333ea" />
            <stop offset="70%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>

          <linearGradient id={`titanGrad_${tier}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="25%" stopColor="#ef4444" />
            <stop offset="60%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          <radialGradient id={`auraGlow_${tier}`} cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={
                tier === "solar-7"
                  ? "#fbbf24"
                  : tier === "cosmic-14"
                  ? "#a855f7"
                  : "#ef4444"
              }
              stopOpacity="0.85"
            />
            <stop
              offset="60%"
              stopColor={
                tier === "solar-7"
                  ? "#f59e0b"
                  : tier === "cosmic-14"
                  ? "#6366f1"
                  : "#7c3aed"
              }
              stopOpacity="0.3"
            />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>

          {/* Robot Gradients */}
          <linearGradient id={`robotGrad_${tier}`} x1="0%" y1="0%" x2="0%" y2="100%">
            {tier === "solar-7" && (
              <>
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </>
            )}
            {tier === "cosmic-14" && (
              <>
                <stop offset="0%" stopColor="#e879f9" />
                <stop offset="50%" stopColor="#9333ea" />
                <stop offset="100%" stopColor="#3b0764" />
              </>
            )}
            {tier === "titan-30" && (
              <>
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="30%" stopColor="#fbbf24" />
                <stop offset="70%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#1e1b4b" />
              </>
            )}
          </linearGradient>
        </defs>

        {/* Ambient Aura Disc */}
        {unlocked && (
          <circle cx="200" cy="200" r="185" fill={`url(#auraGlow_${tier})`} />
        )}

        {/* ========================================================= */}
        {/* TIER 1: 7-DAY SOLAR SCHOLAR (Sunburst, Laurel, Solar Flare) */}
        {/* ========================================================= */}
        {tier === "solar-7" && (
          <g>
            {/* Sunburst Rays (12 Petals) */}
            <g className={animated && unlocked ? "origin-center animate-[spin_24s_linear_infinite]" : ""}>
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <path
                  key={deg}
                  d="M 200 45 L 216 115 L 184 115 Z"
                  fill="#fbbf24"
                  stroke="#1c1917"
                  strokeWidth="8"
                  transform={`rotate(${deg} 200 200)`}
                />
              ))}
            </g>

            {/* Outer Laurel Shield Ring */}
            <circle
              cx="200"
              cy="200"
              r="135"
              fill={`url(#goldGrad_${tier})`}
              stroke="#1c1917"
              strokeWidth="14"
            />
            <circle
              cx="200"
              cy="200"
              r="115"
              fill="#1c1917"
              stroke="#fbbf24"
              strokeWidth="6"
            />

            {/* Laurel Wreath Leaves (Left & Right) */}
            <g fill="#fde047" stroke="#1c1917" strokeWidth="4">
              {/* Left Leaves */}
              <ellipse cx="110" cy="160" rx="14" ry="24" transform="rotate(-30 110 160)" />
              <ellipse cx="98" cy="200" rx="14" ry="24" transform="rotate(-10 98 200)" />
              <ellipse cx="110" cy="240" rx="14" ry="24" transform="rotate(15 110 240)" />
              <ellipse cx="135" cy="275" rx="14" ry="22" transform="rotate(40 135 275)" />

              {/* Right Leaves */}
              <ellipse cx="290" cy="160" rx="14" ry="24" transform="rotate(30 290 160)" />
              <ellipse cx="302" cy="200" rx="14" ry="24" transform="rotate(10 302 200)" />
              <ellipse cx="290" cy="240" rx="14" ry="24" transform="rotate(-15 290 240)" />
              <ellipse cx="265" cy="275" rx="14" ry="22" transform="rotate(-40 265 275)" />
            </g>

            {/* Center Disc Canvas */}
            <circle cx="200" cy="200" r="92" fill="#292524" stroke="#f59e0b" strokeWidth="6" />

            {/* Mini Ollie Avatar Head (Solar) */}
            <g transform="translate(130, 125) scale(0.7)">
              {/* Antenna */}
              <line x1="100" y1="50" x2="100" y2="15" stroke="#1c1917" strokeWidth="12" strokeLinecap="round" />
              <circle cx="100" cy="12" r="16" fill="#fde047" stroke="#1c1917" strokeWidth="8" />
              <circle cx="100" cy="12" r="6" fill="#ffffff" />
              {/* Ears */}
              <rect x="10" y="70" width="18" height="40" rx="8" fill="#d97706" stroke="#1c1917" strokeWidth="8" />
              <rect x="172" y="70" width="18" height="40" rx="8" fill="#d97706" stroke="#1c1917" strokeWidth="8" />
              {/* Head Box */}
              <rect
                x="25"
                y="45"
                width="150"
                height="115"
                rx="30"
                fill={`url(#robotGrad_${tier})`}
                stroke="#1c1917"
                strokeWidth="12"
              />
              {/* Screen Face */}
              <rect x="42" y="65" width="116" height="75" rx="18" fill="#1c1917" stroke="#fbbf24" strokeWidth="6" />
              {/* Glowing Solar Eyes */}
              <circle cx="75" cy="100" r="15" fill="#fde047" stroke="#d97706" strokeWidth="4" />
              <circle cx="75" cy="100" r="5" fill="#ffffff" />
              <circle cx="125" cy="100" r="15" fill="#fde047" stroke="#d97706" strokeWidth="4" />
              <circle cx="125" cy="100" r="5" fill="#ffffff" />
              {/* Mortarboard Hat on Ollie */}
              <polygon points="100,20 160,38 100,52 40,38" fill="#d97706" stroke="#1c1917" strokeWidth="8" />
              <polygon points="100,28 150,40 100,50 50,40" fill="#fde047" />
              <circle cx="100" cy="35" r="4" fill="#ffffff" />
              <path d="M 150 40 Q 155 60 152 75" stroke="#f59e0b" strokeWidth="4" fill="none" />
            </g>

            {/* Little Star Badges */}
            <polygon points="200,85 204,95 215,95 206,102 209,112 200,105 191,112 194,102 185,95 196,95" fill="#fef08a" stroke="#1c1917" strokeWidth="2" />
          </g>
        )}

        {/* ========================================================= */}
        {/* TIER 2: 14-DAY COSMIC VANGUARD (Orbit Rings, Nebula Shield) */}
        {/* ========================================================= */}
        {tier === "cosmic-14" && (
          <g>
            {/* Celestial Orbit Ring 1 (Rotated) */}
            <ellipse
              cx="200"
              cy="200"
              rx="175"
              ry="75"
              fill="none"
              stroke="#a855f7"
              strokeWidth="10"
              transform="rotate(-25 200 200)"
              strokeDasharray="24 12"
              className={animated && unlocked ? "animate-pulse" : ""}
            />
            {/* Planetary satellite orb on ring */}
            <circle cx="65" cy="140" r="14" fill="#38bdf8" stroke="#1c1917" strokeWidth="6" />
            <circle cx="335" cy="260" r="16" fill="#ec4899" stroke="#1c1917" strokeWidth="6" />

            {/* Outer Cosmic Shield (Hexagon / Shield shape) */}
            <polygon
              points="200,35 345,100 345,260 200,365 55,260 55,100"
              fill={`url(#cosmicGrad_${tier})`}
              stroke="#1c1917"
              strokeWidth="14"
            />
            <polygon
              points="200,55 325,112 325,248 200,340 75,248 75,112"
              fill="#0f172a"
              stroke="#c084fc"
              strokeWidth="6"
            />

            {/* Distant Stars in Nebula */}
            <circle cx="120" cy="130" r="4" fill="#ffffff" />
            <circle cx="280" cy="130" r="5" fill="#38bdf8" />
            <circle cx="110" cy="230" r="3" fill="#f472b6" />
            <circle cx="290" cy="230" r="4" fill="#ffffff" />

            {/* Twin Plasma Torches */}
            <path d="M 90 280 Q 70 320 95 335 Q 110 300 90 280 Z" fill="#ec4899" stroke="#1c1917" strokeWidth="4" />
            <path d="M 310 280 Q 330 320 305 335 Q 290 300 310 280 Z" fill="#38bdf8" stroke="#1c1917" strokeWidth="4" />

            {/* Mini Ollie Avatar Head (Cosmic Plasma) */}
            <g transform="translate(130, 115) scale(0.7)">
              {/* Twin Cosmic Antennas */}
              <line x1="80" y1="50" x2="60" y2="15" stroke="#1c1917" strokeWidth="12" strokeLinecap="round" />
              <circle cx="58" cy="12" r="14" fill="#38bdf8" stroke="#1c1917" strokeWidth="6" />
              <line x1="120" y1="50" x2="140" y2="15" stroke="#1c1917" strokeWidth="12" strokeLinecap="round" />
              <circle cx="142" cy="12" r="14" fill="#ec4899" stroke="#1c1917" strokeWidth="6" />

              {/* Ears */}
              <rect x="8" y="70" width="20" height="42" rx="10" fill="#6366f1" stroke="#1c1917" strokeWidth="8" />
              <rect x="172" y="70" width="20" height="42" rx="10" fill="#6366f1" stroke="#1c1917" strokeWidth="8" />

              {/* Head Box */}
              <rect
                x="25"
                y="45"
                width="150"
                height="115"
                rx="32"
                fill={`url(#robotGrad_${tier})`}
                stroke="#1c1917"
                strokeWidth="12"
              />
              {/* Cosmic Visor */}
              <rect x="42" y="65" width="116" height="75" rx="18" fill="#090514" stroke="#c084fc" strokeWidth="6" />
              {/* Cosmic Waveform / Starlight Visor Eyes */}
              <ellipse cx="75" cy="100" rx="16" ry="12" fill="#00f5ff" stroke="#0284c7" strokeWidth="4" />
              <ellipse cx="125" cy="100" rx="16" ry="12" fill="#f43f5e" stroke="#be123c" strokeWidth="4" />
              <circle cx="75" cy="98" r="5" fill="#ffffff" />
              <circle cx="125" cy="98" r="5" fill="#ffffff" />
            </g>

            {/* Vanguard 14 Chevron Badge */}
            <polygon points="200,285 225,305 200,325 175,305" fill="#c084fc" stroke="#1c1917" strokeWidth="5" />
          </g>
        )}

        {/* ========================================================= */}
        {/* TIER 3: 30-DAY GRAND ARCANUM TITAN (Imperial Crown & Seals) */}
        {/* ========================================================= */}
        {tier === "titan-30" && (
          <g>
            {/* Prismatic Hyper-Matrix Shimmer Radiance */}
            <g className={animated && unlocked ? "origin-center animate-[spin_40s_linear_infinite]" : ""}>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <polygon
                  key={deg}
                  points="200,20 220,70 200,60 180,70"
                  fill="#ef4444"
                  stroke="#1c1917"
                  strokeWidth="6"
                  transform={`rotate(${deg} 200 200)`}
                />
              ))}
            </g>

            {/* Grand Octagonal Titan Shield */}
            <polygon
              points="200,30 320,80 370,200 320,320 200,370 80,320 30,200 80,80"
              fill={`url(#titanGrad_${tier})`}
              stroke="#1c1917"
              strokeWidth="16"
            />
            <polygon
              points="200,50 305,95 348,200 305,305 200,350 95,305 52,200 95,95"
              fill="#090d16"
              stroke="#fbbf24"
              strokeWidth="8"
            />

            {/* Diamond Laurel Accents */}
            <g fill="#fde047" stroke="#1c1917" strokeWidth="4">
              <polygon points="85,150 100,165 85,180 70,165" />
              <polygon points="75,200 90,215 75,230 60,215" />
              <polygon points="85,250 100,265 85,280 70,265" />

              <polygon points="315,150 330,165 315,180 300,165" />
              <polygon points="325,200 340,215 325,230 310,215" />
              <polygon points="315,250 330,265 315,280 300,265" />
            </g>

            {/* Inner Sacred Matrix Seal */}
            <circle cx="200" cy="205" r="96" fill="#18181b" stroke="#dc2626" strokeWidth="6" />

            {/* Imperial Crown on Top */}
            <g transform="translate(125, 42)">
              <polygon
                points="0,40 30,10 75,30 120,10 150,40 140,55 10,55"
                fill="#fbbf24"
                stroke="#1c1917"
                strokeWidth="10"
              />
              <circle cx="30" cy="10" r="7" fill="#ef4444" stroke="#1c1917" strokeWidth="4" />
              <circle cx="75" cy="30" r="8" fill="#3b82f6" stroke="#1c1917" strokeWidth="4" />
              <circle cx="120" cy="10" r="7" fill="#10b981" stroke="#1c1917" strokeWidth="4" />
            </g>

            {/* Mini Ollie Avatar Head (Grand Titan) */}
            <g transform="translate(130, 130) scale(0.7)">
              {/* Grand Antenna */}
              <line x1="100" y1="50" x2="100" y2="10" stroke="#1c1917" strokeWidth="14" strokeLinecap="round" />
              <circle cx="100" cy="8" r="18" fill="#ef4444" stroke="#1c1917" strokeWidth="8" />
              <polygon points="100,0 106,6 100,12 94,6" fill="#ffffff" />

              {/* Ears */}
              <rect x="4" y="65" width="24" height="48" rx="12" fill="#ef4444" stroke="#1c1917" strokeWidth="8" />
              <rect x="172" y="65" width="24" height="48" rx="12" fill="#ef4444" stroke="#1c1917" strokeWidth="8" />

              {/* Head Box */}
              <rect
                x="25"
                y="45"
                width="150"
                height="115"
                rx="30"
                fill={`url(#robotGrad_${tier})`}
                stroke="#1c1917"
                strokeWidth="12"
              />
              {/* Screen Face */}
              <rect x="42" y="65" width="116" height="75" rx="18" fill="#000000" stroke="#ef4444" strokeWidth="6" />
              {/* Prismatic Master Visor Eyes */}
              <polygon points="75,85 90,100 75,115 60,100" fill="#a855f7" stroke="#f43f5e" strokeWidth="4" />
              <polygon points="125,85 140,100 125,115 110,100" fill="#10b981" stroke="#fbbf24" strokeWidth="4" />
              <circle cx="75" cy="100" r="4" fill="#ffffff" />
              <circle cx="125" cy="100" r="4" fill="#ffffff" />
            </g>

            {/* Legendary '30' Master Emblem */}
            <polygon points="200,305 220,318 212,340 188,340 180,318" fill="#fbbf24" stroke="#1c1917" strokeWidth="4" />
          </g>
        )}

        {/* Lock Overlay Icon if Locked */}
        {!unlocked && (
          <g>
            <circle cx="200" cy="200" r="60" fill="#1c1917" stroke="#ffffff" strokeWidth="8" />
            {/* Lock Shackle */}
            <path
              d="M 180 185 L 180 165 C 180 150, 220 150, 220 165 L 220 185"
              fill="none"
              stroke="#ffffff"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Lock Body */}
            <rect x="170" y="185" width="60" height="45" rx="10" fill="#f59e0b" stroke="#1c1917" strokeWidth="6" />
            <circle cx="200" cy="205" r="6" fill="#1c1917" />
            <line x1="200" y1="205" x2="200" y2="218" stroke="#1c1917" strokeWidth="4" />
          </g>
        )}
      </svg>

      {/* Ribbon Banner at Bottom */}
      {showRibbon && (
        <div className="w-full -mt-4 relative z-10 flex flex-col items-center">
          <div
            className={`px-3 py-1 border-3 border-charcoal rounded-xl text-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] max-w-full truncate ${
              unlocked
                ? tier === "solar-7"
                  ? "bg-amber-400 text-charcoal"
                  : tier === "cosmic-14"
                  ? "bg-purple-600 text-white"
                  : "bg-red-600 text-white"
                : "bg-gray-300 text-gray-700"
            }`}
          >
            <span className="font-display font-black text-[11px] uppercase tracking-wider block leading-tight truncate">
              {badge.shortTitle}
            </span>
          </div>

          {/* Equipped Status Indicator */}
          {isEquipped && unlocked && (
            <motion.span
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="mt-1 px-2 py-0.5 bg-emerald-400 text-charcoal border-2 border-charcoal rounded-md font-mono text-[8px] font-black uppercase tracking-wider shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1"
            >
              <span>EQUIPPED</span>
            </motion.span>
          )}
        </div>
      )}
    </div>
  );
}
