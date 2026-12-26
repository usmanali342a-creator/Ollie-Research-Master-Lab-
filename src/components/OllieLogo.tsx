import React, { useState, useEffect } from "react";

interface OllieLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  withContainer?: boolean;
  skin?: string;
}

interface SkinStyle {
  bodyGrad: [string, string, string];
  screenGrad: [string, string];
  earFill: string;
  earInner: string;
  eyeColor: string;
  eyeGlowColor: string;
  antennaBulb: string;
  antennaGlow: string;
  textColor: string;
  accentElement?: "mortarboard" | "visor" | "circuit" | "stars" | "biohazard" | "none";
}

const SKIN_STYLES: Record<string, SkinStyle> = {
  stealth: {
    bodyGrad: ["#334155", "#1e293b", "#0f172a"],
    screenGrad: ["#090d16", "#1a0f2e"],
    earFill: "#581c87",
    earInner: "#3b0764",
    eyeColor: "#d8b4fe",
    eyeGlowColor: "#a855f7",
    antennaBulb: "#c084fc",
    antennaGlow: "#a855f7",
    textColor: "#a855f7",
    accentElement: "visor",
  },
  golden: {
    bodyGrad: ["#fef08a", "#f59e0b", "#b45309"],
    screenGrad: ["#1c1303", "#331f02"],
    earFill: "#d97706",
    earInner: "#92400e",
    eyeColor: "#fde047",
    eyeGlowColor: "#eab308",
    antennaBulb: "#fef08a",
    antennaGlow: "#facc15",
    textColor: "#d97706",
    accentElement: "mortarboard",
  },
  cyber: {
    bodyGrad: ["#38bdf8", "#0284c7", "#0f172a"],
    screenGrad: ["#02131d", "#062033"],
    earFill: "#0284c7",
    earInner: "#0369a1",
    eyeColor: "#00f5ff",
    eyeGlowColor: "#06b6d4",
    antennaBulb: "#00f5ff",
    antennaGlow: "#06b6d4",
    textColor: "#0284c7",
    accentElement: "circuit",
  },
  cosmic: {
    bodyGrad: ["#a855f7", "#6366f1", "#312e81"],
    screenGrad: ["#0b0a26", "#1a0e38"],
    earFill: "#4f46e5",
    earInner: "#3730a3",
    eyeColor: "#f472b6",
    eyeGlowColor: "#ec4899",
    antennaBulb: "#f43f5e",
    antennaGlow: "#f43f5e",
    textColor: "#ec4899",
    accentElement: "stars",
  },
  biohazard: {
    bodyGrad: ["#ef4444", "#b91c1c", "#7f1d1d"],
    screenGrad: ["#1f0404", "#2e0808"],
    earFill: "#dc2626",
    earInner: "#991b1b",
    eyeColor: "#a3e635",
    eyeGlowColor: "#84cc16",
    antennaBulb: "#a3e635",
    antennaGlow: "#22c55e",
    textColor: "#dc2626",
    accentElement: "biohazard",
  },
  classic: {
    bodyGrad: ["#8cc8ff", "#4da3ff", "#1a73e8"],
    screenGrad: ["#0a0e17", "#151b26"],
    earFill: "#2979ff",
    earInner: "#1565c0",
    eyeColor: "#00e5ff",
    eyeGlowColor: "#00b0ff",
    antennaBulb: "#ffca28",
    antennaGlow: "#fbc02d",
    textColor: "#1a73e8",
    accentElement: "none",
  },
};

export default function OllieLogo({
  className = "",
  size = 64,
  showText = false,
  withContainer = false,
  skin,
}: OllieLogoProps) {
  const [currentSkinKey, setCurrentSkinKey] = useState<string>(() => {
    if (skin) return skin;
    if (typeof window !== "undefined") {
      return localStorage.getItem("ollie-equipped-skin") || "stealth";
    }
    return "stealth";
  });

  useEffect(() => {
    if (skin) {
      setCurrentSkinKey(skin);
      return;
    }

    const updateSkin = (e?: any) => {
      const skinVal = e?.detail || localStorage.getItem("ollie-equipped-skin") || "stealth";
      setCurrentSkinKey(skinVal);
    };

    window.addEventListener("ollie-skin-changed", updateSkin);
    window.addEventListener("storage", updateSkin);
    return () => {
      window.removeEventListener("ollie-skin-changed", updateSkin);
      window.removeEventListener("storage", updateSkin);
    };
  }, [skin]);

  const skinStyle = SKIN_STYLES[currentSkinKey] || SKIN_STYLES.stealth;

  const content = (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="select-none"
    >
      <defs>
        {/* Dynamic Robot Body Gradient */}
        <linearGradient id={`robotBodyGrad_${currentSkinKey}`} x1="256" y1="100" x2="256" y2="400" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={skinStyle.bodyGrad[0]} />
          <stop offset="40%" stopColor={skinStyle.bodyGrad[1]} />
          <stop offset="100%" stopColor={skinStyle.bodyGrad[2]} />
        </linearGradient>

        {/* Dynamic Screen Gradient */}
        <linearGradient id={`screenGrad_${currentSkinKey}`} x1="256" y1="180" x2="256" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={skinStyle.screenGrad[0]} />
          <stop offset="100%" stopColor={skinStyle.screenGrad[1]} />
        </linearGradient>

        {/* Dynamic Antenna Glow */}
        <radialGradient id={`antennaGlow_${currentSkinKey}`} cx="370" cy="90" r="45" fx="370" fy="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={skinStyle.antennaBulb} />
          <stop offset="40%" stopColor={skinStyle.antennaGlow} />
          <stop offset="100%" stopColor={skinStyle.antennaGlow} stopOpacity="0" />
        </radialGradient>

        <linearGradient id="antennaPole" x1="330" y1="130" x2="365" y2="95" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#b0bec5" />
          <stop offset="100%" stopColor="#78909c" />
        </linearGradient>

        {/* Dynamic Eye Glow */}
        <radialGradient id={`eyeGlow_${currentSkinKey}`} cx="205" cy="235" r="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor={skinStyle.eyeGlowColor} stopOpacity="0.7" />
          <stop offset="100%" stopColor={skinStyle.eyeGlowColor} stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`eyeGlowRight_${currentSkinKey}`} cx="307" cy="235" r="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor={skinStyle.eyeGlowColor} stopOpacity="0.7" />
          <stop offset="100%" stopColor={skinStyle.eyeGlowColor} stopOpacity="0" />
        </radialGradient>

        <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="16" stdDeviation="16" floodColor="#000000" floodOpacity="0.08" />
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.04" />
        </filter>
      </defs>

      {/* Background container if withContainer is true */}
      {withContainer && (
        <rect
          x="20"
          y="20"
          width="472"
          height="472"
          rx="105"
          fill="#ffffff"
          stroke="#1b1b1b"
          strokeWidth="16"
          filter="url(#shadow)"
        />
      )}

      {/* Antenna Pole */}
      <line
        x1="325"
        y1="140"
        x2="365"
        y2="100"
        stroke="#1b1b1b"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <line
        x1="325"
        y1="140"
        x2="365"
        y2="100"
        stroke="url(#antennaPole)"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* Antenna Joint/Base */}
      <path
        d="M310 135 C315 125, 335 130, 340 142"
        stroke="#1b1b1b"
        strokeWidth="10"
        strokeLinecap="round"
      />

      {/* Antenna Glow */}
      <circle cx="370" cy="90" r="45" fill={`url(#antennaGlow_${currentSkinKey})`} />
      
      {/* Antenna Bulb */}
      <circle cx="370" cy="90" r="18" fill={skinStyle.antennaBulb} stroke="#1b1b1b" strokeWidth="10" />
      <circle cx="365" cy="85" r="5" fill="#ffffff" />

      {/* Ears/Side Bolts */}
      {/* Left Ear */}
      <rect x="76" y="215" width="40" height="90" rx="20" fill={skinStyle.earFill} stroke="#1b1b1b" strokeWidth="12" />
      <rect x="88" y="235" width="16" height="50" rx="8" fill={skinStyle.earInner} />
      
      {/* Right Ear */}
      <rect x="396" y="215" width="40" height="90" rx="20" fill={skinStyle.earFill} stroke="#1b1b1b" strokeWidth="12" />
      <rect x="408" y="235" width="16" height="50" rx="8" fill={skinStyle.earInner} />

      {/* Main Robot Head Outline */}
      <rect
        x="100"
        y="110"
        width="312"
        height="290"
        rx="135"
        fill={`url(#robotBodyGrad_${currentSkinKey})`}
        stroke="#1b1b1b"
        strokeWidth="16"
      />

      {/* Head Highlight */}
      <path
        d="M135 190 C150 135, 362 135, 377 190 C340 155, 172 155, 135 190 Z"
        fill="#ffffff"
        opacity="0.25"
      />

      {/* Screen Frame/Inner Faceplate */}
      <rect
        x="134"
        y="164"
        width="244"
        height="182"
        rx="80"
        fill={`url(#screenGrad_${currentSkinKey})`}
        stroke="#1b1b1b"
        strokeWidth="14"
      />

      {/* Special Skin Accent Overlays */}
      {skinStyle.accentElement === "mortarboard" && (
        <g id="mortarboard_cap">
          {/* Graduation Mortarboard Hat sitting on top of Ollie's head */}
          <polygon points="256,40 140,85 256,130 372,85" fill="#1e293b" stroke="#1b1b1b" strokeWidth="10" />
          <polygon points="256,48 155,85 256,120 357,85" fill="#334155" />
          {/* Gold Tassel */}
          <line x1="256" y1="85" x2="160" y2="105" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
          <circle cx="160" cy="115" r="7" fill="#fde047" stroke="#1b1b1b" strokeWidth="3" />
        </g>
      )}

      {skinStyle.accentElement === "visor" && (
        <g id="stealth_visor">
          {/* Sleek Stealth Visor diagonal highlight across screen */}
          <path d="M150 180 L362 210 L342 225 L150 195 Z" fill="#a855f7" opacity="0.3" />
        </g>
      )}

      {skinStyle.accentElement === "circuit" && (
        <g id="cyber_circuits">
          {/* Cyber Neon Matrix Grid Lines */}
          <path d="M150 200 H170 V240" stroke="#00f5ff" strokeWidth="3" opacity="0.6" />
          <path d="M360 200 H340 V240" stroke="#00f5ff" strokeWidth="3" opacity="0.6" />
          <circle cx="170" cy="240" r="3" fill="#00f5ff" />
          <circle cx="340" cy="240" r="3" fill="#00f5ff" />
        </g>
      )}

      {skinStyle.accentElement === "stars" && (
        <g id="cosmic_stars">
          {/* Sparkling Stars */}
          <path d="M160 140 L163 148 L171 151 L163 154 L160 162 L157 154 L149 151 L157 148 Z" fill="#f472b6" />
          <path d="M350 145 L352 151 L358 153 L352 155 L350 161 L348 155 L342 153 L348 151 Z" fill="#fde047" />
        </g>
      )}

      {skinStyle.accentElement === "biohazard" && (
        <g id="biohazard_symbol">
          {/* Biohazard ear warning stripes */}
          <line x1="82" y1="230" x2="110" y2="250" stroke="#facc15" strokeWidth="5" />
          <line x1="82" y1="260" x2="110" y2="280" stroke="#facc15" strokeWidth="5" />
          <line x1="402" y1="230" x2="430" y2="250" stroke="#facc15" strokeWidth="5" />
          <line x1="402" y1="260" x2="430" y2="280" stroke="#facc15" strokeWidth="5" />
        </g>
      )}

      {/* Eye Glow Effects */}
      <circle cx="205" cy="235" r="30" fill={`url(#eyeGlow_${currentSkinKey})`} />
      <circle cx="307" cy="235" r="30" fill={`url(#eyeGlowRight_${currentSkinKey})`} />

      {/* Pixelated Eye Left */}
      <rect x="189" y="223" width="8" height="24" rx="2" fill={skinStyle.eyeColor} />
      <rect x="213" y="223" width="8" height="24" rx="2" fill={skinStyle.eyeColor} />
      <rect x="197" y="215" width="16" height="8" rx="2" fill={skinStyle.eyeColor} />
      <rect x="197" y="247" width="16" height="8" rx="2" fill={skinStyle.eyeColor} />
      {/* Eye shine pixel */}
      <rect x="201" y="227" width="8" height="8" rx="1.5" fill="#ffffff" />

      {/* Pixelated Eye Right */}
      <rect x="291" y="223" width="8" height="24" rx="2" fill={skinStyle.eyeColor} />
      <rect x="315" y="223" width="8" height="24" rx="2" fill={skinStyle.eyeColor} />
      <rect x="299" y="215" width="16" height="8" rx="2" fill={skinStyle.eyeColor} />
      <rect x="299" y="247" width="16" height="8" rx="2" fill={skinStyle.eyeColor} />
      {/* Eye shine pixel */}
      <rect x="303" y="227" width="8" height="8" rx="1.5" fill="#ffffff" />

      {/* Pixelated Digital Smile */}
      <rect x="226" y="278" width="8" height="8" rx="2" fill={skinStyle.eyeColor} />
      <rect x="278" y="278" width="8" height="2" fill={skinStyle.eyeColor} />
      <rect x="234" y="286" width="44" height="8" rx="3" fill={skinStyle.eyeColor} />

      {/* Ollie text under the icon */}
      {showText && (
        <text
          x="256"
          y="464"
          textAnchor="middle"
          fill={skinStyle.textColor}
          stroke="#1b1b1b"
          strokeWidth="12"
          paintOrder="stroke"
          style={{
            fontFamily: '"Inter", "Space Grotesk", sans-serif',
            fontSize: '88px',
            fontWeight: 900,
            letterSpacing: '-2px',
          }}
        >
          Ollie
        </text>
      )}
    </svg>
  );

  return (
    <div
      className={`relative select-none flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {content}
    </div>
  );
}

