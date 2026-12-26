import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface OllieCustomizerTabProps {
  xp: number;
  onAddXp: (amount: number) => void;
  onNavigate: (tabId: string) => void;
  equippedSkin?: string;
  onSelectSkin?: (skinId: string) => void;
}

export interface CustomSkinOption {
  id: string;
  name: string;
  subtitle: string;
  rarity: "LEGENDARY" | "EPIC" | "RARE" | "COMMON";
  frameCode: string;
  proTip: string;
  imageSrc: string;
  badgeBg: string;
  accentColor: string;
  unlocked: boolean;
  lockRequirement?: string;
}

export const OLLIE_SKINS: CustomSkinOption[] = [
  {
    id: "stealth",
    name: "STEALTH MODE",
    subtitle: "Dark Armored Scholar",
    rarity: "LEGENDARY",
    frameCode: "CHASSIS_V3.0_STEALTH",
    proTip: "Stealth Mode grants +25% Dark Index and +15 resistance to academic burnout.",
    imageSrc: "https://lh3.googleusercontent.com/aida-public/AB6AXuBxZhpRWoFpouk4_0N3-YhpGn1zeh2nYF3vzrRDfojTpPojgMsVhuqlYcrM0mZlutGYhj87JyGKkJagAQgkBiGhXOKVo-jm7Y4zEe724SJQHsEKpVIfAFS8IfnDIZ6ahN76ZXwvxxDYQX2HFf-L2RimpLp4bKrtlA-sTes4LFs4f01Gskvp6RtaT4F76pmrx1kt0cAUuPuva66yRVC78PHWFmtszEy6wfO2bmVh0T13UC0VDU7urNPcW274THlr08lRB0IOqoxSJLA",
    badgeBg: "bg-slate-900 border-purple-500 text-purple-300",
    accentColor: "#9333ea",
    unlocked: true,
  },
  {
    id: "golden",
    name: "GOLDEN SCHOLAR",
    subtitle: "Graduation Mortarboard & Scroll",
    rarity: "LEGENDARY",
    frameCode: "CHASSIS_V4.2_GOLDEN",
    proTip: "Golden Scholar grants +30% XP boost on dissertation notes and literature citations.",
    imageSrc: "https://lh3.googleusercontent.com/aida-public/AB6AXuBxZhpRWoFpouk4_0N3-YhpGn1zeh2nYF3vzrRDfojTpPojgMsVhuqlYcrM0mZlutGYhj87JyGKkJagAQgkBiGhXOKVo-jm7Y4zEe724SJQHsEKpVIfAFS8IfnDIZ6ahN76ZXwvxxDYQX2HFf-L2RimpLp4bKrtlA-sTes4LFs4f01Gskvp6RtaT4F76pmrx1kt0cAUuPuva66yRVC78PHWFmtszEy6wfO2bmVh0T13UC0VDU7urNPcW274THlr08lRB0IOqoxSJLA",
    badgeBg: "bg-amber-100 border-amber-500 text-amber-900",
    accentColor: "#f59e0b",
    unlocked: true,
  },
  {
    id: "cyber",
    name: "CYBER",
    subtitle: "Neon & Circuits",
    rarity: "RARE",
    frameCode: "CHASSIS_V2.1_CYBER",
    proTip: "Cyber chassis overclocked for +20% faster LLM synthesis throughput.",
    imageSrc: "https://lh3.googleusercontent.com/aida-public/AB6AXuCtaR-U8gSG_sZD8qzqozeqqGIywACXn6sWLyuLO7W0ofN0j4WeBdRsKZ3_HTqcrL04aFt1-bG5roKXIhBya4FIEdiyrYs6yzEVxxaMFBI_rFmR3uPia_KqIJ5OoQWGsF3DO0UtG_ed2v26QCBPv2YlhDSpCyTMUSet385gnXTcuEAAKJ348gCsDjfV6XOzsrma4L4PoulFx-_dsq68sywe5q6fXmIoeMuM6V0dF86DhmS2rDTd_jjeH2m_GDUdWU-jN9tL963BVKc",
    badgeBg: "bg-blue-100 border-blue-500 text-blue-900",
    accentColor: "#0066ff",
    unlocked: true,
  },
  {
    id: "cosmic",
    name: "COSMIC EXPLORER",
    subtitle: "Galaxy Wings & Rocket",
    rarity: "LEGENDARY",
    frameCode: "CHASSIS_V5.0_COSMIC",
    proTip: "Cosmic Explorer expands deep research radar range by 500 light-years.",
    imageSrc: "https://lh3.googleusercontent.com/aida-public/AB6AXuBxZhpRWoFpouk4_0N3-YhpGn1zeh2nYF3vzrRDfojTpPojgMsVhuqlYcrM0mZlutGYhj87JyGKkJagAQgkBiGhXOKVo-jm7Y4zEe724SJQHsEKpVIfAFS8IfnDIZ6ahN76ZXwvxxDYQX2HFf-L2RimpLp4bKrtlA-sTes4LFs4f01Gskvp6RtaT4F76pmrx1kt0cAUuPuva66yRVC78PHWFmtszEy6wfO2bmVh0T13UC0VDU7urNPcW274THlr08lRB0IOqoxSJLA",
    badgeBg: "bg-indigo-900 border-pink-500 text-pink-300",
    accentColor: "#ec4899",
    unlocked: true,
  },
  {
    id: "biohazard",
    name: "BIO-HAZARD",
    subtitle: "Vivid Warning Unit",
    rarity: "EPIC",
    frameCode: "CHASSIS_V1.9_BIOHAZARD",
    proTip: "Bio-Hazard skins grant +15 resistance to toxic peer reviews and harsh revisions.",
    imageSrc: "https://lh3.googleusercontent.com/aida-public/AB6AXuCtaR-U8gSG_sZD8qzqozeqqGIywACXn6sWLyuLO7W0ofN0j4WeBdRsKZ3_HTqcrL04aFt1-bG5roKXIhBya4FIEdiyrYs6yzEVxxaMFBI_rFmR3uPia_KqIJ5OoQWGsF3DO0UtG_ed2v26QCBPv2YlhDSpCyTMUSet385gnXTcuEAAKJ348gCsDjfV6XOzsrma4L4PoulFx-_dsq68sywe5q6fXmIoeMuM6V0dF86DhmS2rDTd_jjeH2m_GDUdWU-jN9tL963BVKc",
    badgeBg: "bg-red-100 border-red-500 text-red-900",
    accentColor: "#ef4444",
    unlocked: true,
  },
  {
    id: "classic",
    name: "CLASSIC OLLIE",
    subtitle: "OG Lab Style",
    rarity: "COMMON",
    frameCode: "CHASSIS_V1.0_CLASSIC",
    proTip: "Classic OG Lab chassis provides 100% nostalgia and timeless structural reliability.",
    imageSrc: "https://lh3.googleusercontent.com/aida-public/AB6AXuBuxq_PAtQEoZ1Feprx5TPdHbqFXxovgLprYgZHtXPAKKC9GuueuzpTIzJtgWkMcCeRPBJTvuJG8wqe4mnOxEMS6h5TE8nmU7DsylRRtyka8BmLxjwjkwPUf1YMTaqjw0QK_-YmmfVFOGW3BjSxBqvYvewl_PIIAUbPFsPf-xxAQp25A3o05PpoSO26hNdKt8DGu3HbO_D5C9GEu-d9Kkrj4w3DJEu1LmjZKTLhbXCHEPxKi4bZkHv5eF-1RJiPUhCfb23UpHEb81A",
    badgeBg: "bg-yellow-100 border-charcoal text-charcoal",
    accentColor: "#fdd400",
    unlocked: true,
  },
];

export default function OllieCustomizerTab({
  xp,
  onAddXp,
  onNavigate,
  equippedSkin = "stealth",
  onSelectSkin,
}: OllieCustomizerTabProps) {
  const [activeSkinId, setActiveSkinId] = useState<string>(equippedSkin);
  const [activeCategory, setActiveCategory] = useState<"SKINS" | "ACCESSORIES" | "HAPTICS">("SKINS");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isRotating, setIsRotating] = useState<boolean>(false);
  const [showSavedToast, setShowSavedToast] = useState<boolean>(false);
  const [chassisIntegrity, setChassisIntegrity] = useState<number>(98);
  const [activeAccessories, setActiveAccessories] = useState<Record<string, boolean>>({
    qr: false,
    medal: true,
  });

  const selectedSkin = OLLIE_SKINS.find((s) => s.id === activeSkinId) || OLLIE_SKINS[0];

  const handleSelectSkin = (skinId: string) => {
    setActiveSkinId(skinId);
    if (typeof window !== "undefined") {
      localStorage.setItem("ollie-equipped-skin", skinId);
      window.dispatchEvent(new CustomEvent("ollie-skin-changed", { detail: skinId }));
    }
    if (onSelectSkin) {
      onSelectSkin(skinId);
    }
    // Animate stage refresh
    setIsRotating(true);
    setTimeout(() => setIsRotating(false), 500);
  };

  const handleSaveChassis = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ollie-equipped-skin", activeSkinId);
      window.dispatchEvent(new CustomEvent("ollie-skin-changed", { detail: activeSkinId }));
    }
    if (onSelectSkin) {
      onSelectSkin(activeSkinId);
    }
    onAddXp(100);
    setChassisIntegrity(100);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3500);
  };

  const toggleAccessory = (accKey: string) => {
    setActiveAccessories((prev) => ({ ...prev, [accKey]: !prev[accKey] }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-28 font-sans text-charcoal">
      {/* Toast Notification */}
      <AnimatePresence>
        {showSavedToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-24 right-6 z-50 bg-secondary-container border-4 border-charcoal p-4 rounded-2xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex items-center gap-3"
          >
            <span className="material-symbols-outlined text-green-700 font-bold text-2xl">
              check_circle
            </span>
            <div>
              <p className="font-display font-black text-sm uppercase">Chassis Saved & Calibrated!</p>
              <p className="font-mono text-xs text-charcoal font-bold">+100 XP awarded • {selectedSkin.name} equipped</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)]">
        <div className="space-y-2">
          <div className="inline-block bg-tertiary-red text-white font-mono text-xs font-black px-3 py-1 border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] uppercase tracking-widest rounded-lg">
            LAB MODULE 02
          </div>
          <h2 className="font-display font-black text-3xl md:text-5xl uppercase italic tracking-tight text-primary-blue">
            OLLIE CUSTOMIZER
          </h2>
          <p className="font-body text-sm md:text-base text-gray-600 max-w-xl font-medium">
            Configure your Scholar Bot's physical chassis and haptic feedback modules for the next research mission.
          </p>
        </div>

        <button
          onClick={handleSaveChassis}
          className="bg-primary-blue text-white font-display font-black px-8 py-4 border-4 border-charcoal rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] hover:shadow-[8px_8px_0px_0px_var(--charcoal)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all uppercase flex items-center gap-2 cursor-pointer text-sm shrink-0"
        >
          <span className="material-symbols-outlined text-xl">save</span> Save Chassis
        </button>
      </div>

      {/* Main Customizer Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Sidebar: Categories & Pro Tip */}
        <div className="md:col-span-3 flex flex-col gap-6">
          {/* Categories Card */}
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)]">
            <h3 className="font-display font-black text-xs uppercase tracking-wider text-primary-blue mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-base font-bold">palette</span>
              CATEGORIES
            </h3>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => setActiveCategory("SKINS")}
                className={`flex items-center justify-between p-3.5 border-3 border-charcoal rounded-2xl font-display font-black text-xs uppercase transition-all cursor-pointer ${
                  activeCategory === "SKINS"
                    ? "bg-secondary-container shadow-[3px_3px_0px_0px_var(--charcoal)]"
                    : "bg-slate-50 hover:bg-slate-100"
                }`}
              >
                <span>SKINS</span>
                <span className="material-symbols-outlined text-sm font-bold">arrow_forward_ios</span>
              </button>

              <button
                onClick={() => setActiveCategory("ACCESSORIES")}
                className={`flex items-center justify-between p-3.5 border-3 border-charcoal rounded-2xl font-display font-black text-xs uppercase transition-all cursor-pointer ${
                  activeCategory === "ACCESSORIES"
                    ? "bg-secondary-container shadow-[3px_3px_0px_0px_var(--charcoal)]"
                    : "bg-slate-50 hover:bg-slate-100"
                }`}
              >
                <span>ACCESSORIES</span>
                <span className="material-symbols-outlined text-sm font-bold">tune</span>
              </button>

              <button
                onClick={() => setActiveCategory("HAPTICS")}
                className={`flex items-center justify-between p-3.5 border-3 border-charcoal rounded-2xl font-display font-black text-xs uppercase transition-all cursor-pointer ${
                  activeCategory === "HAPTICS"
                    ? "bg-secondary-container shadow-[3px_3px_0px_0px_var(--charcoal)]"
                    : "bg-slate-50 hover:bg-slate-100"
                }`}
              >
                <span>HAPTICS</span>
                <span className="material-symbols-outlined text-sm font-bold">vibration</span>
              </button>
            </div>
          </div>

          {/* Pro Tip Box */}
          <div className="bg-primary-blue text-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] relative overflow-hidden">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-yellow-300 text-lg font-bold">star</span>
              <span className="font-display font-black text-xs uppercase tracking-wider text-yellow-300">
                PRO TIP
              </span>
            </div>
            <p className="font-mono text-xs font-bold leading-relaxed">{selectedSkin.proTip}</p>
          </div>
        </div>

        {/* Center: Stage Preview */}
        <div className="md:col-span-6 flex flex-col gap-6">
          <div className="relative aspect-square bg-slate-100 border-4 border-charcoal rounded-3xl shadow-[8px_8px_0px_0px_var(--charcoal)] overflow-hidden flex items-center justify-center group">
            {/* Background Kinetic Elements */}
            <div className="absolute inset-0 opacity-15 pointer-events-none">
              <div className="absolute top-8 left-8 w-24 h-24 border-4 border-charcoal rounded-full"></div>
              <div className="absolute bottom-16 right-8 w-44 h-44 border-8 border-charcoal rotate-45"></div>
              <div className="absolute top-1/2 left-10 w-36 h-1 bg-charcoal"></div>
            </div>

            {/* Mascot Stage Container */}
            <motion.div
              animate={{
                scale: zoomLevel,
                rotate: isRotating ? 360 : 0,
              }}
              transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
              className="relative z-10 w-4/5 h-4/5 flex items-center justify-center p-4"
            >
              <img
                src={selectedSkin.imageSrc}
                alt={selectedSkin.name}
                className="max-w-full max-h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.25)] filter transition-all duration-300 animate-bounce-slow"
              />

              {/* Active Accessory Overlays */}
              {activeAccessories.medal && (
                <div className="absolute top-4 right-4 bg-yellow-300 border-2 border-charcoal p-1.5 rounded-full shadow-[2px_2px_0px_0px_var(--charcoal)] animate-pulse">
                  <span className="material-symbols-outlined text-charcoal text-base font-bold">
                    workspace_premium
                  </span>
                </div>
              )}
              {activeAccessories.qr && (
                <div className="absolute bottom-4 left-4 bg-white border-2 border-charcoal p-1 rounded-lg shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  <span className="material-symbols-outlined text-charcoal text-base font-bold">
                    qr_code_2
                  </span>
                </div>
              )}
            </motion.div>

            {/* HUD Stage Controls */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
              <button
                onClick={() => setZoomLevel((z) => (z === 1 ? 1.25 : z === 1.25 ? 1.5 : 1))}
                className="w-10 h-10 bg-white border-3 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] flex items-center justify-center hover:bg-secondary-container transition-colors cursor-pointer"
                title="Zoom Stage"
              >
                <span className="material-symbols-outlined text-charcoal font-bold text-lg">
                  {zoomLevel > 1 ? "zoom_out" : "zoom_in"}
                </span>
              </button>
              <button
                onClick={() => {
                  setIsRotating(true);
                  setTimeout(() => setIsRotating(false), 500);
                }}
                className="w-10 h-10 bg-white border-3 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] flex items-center justify-center hover:bg-secondary-container transition-colors cursor-pointer"
                title="Refresh Pose"
              >
                <span className="material-symbols-outlined text-charcoal font-bold text-lg">
                  refresh
                </span>
              </button>
            </div>

            {/* Frame Code Badge */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-charcoal text-white px-5 py-1.5 border-2 border-white rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider z-20 shadow-lg">
              Current Frame: <span className="text-secondary-container">{selectedSkin.frameCode}</span>
            </div>
          </div>

          {/* Chassis Integrity Status Bar */}
          <div className="bg-white border-4 border-charcoal p-5 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex justify-between font-display font-black text-xs mb-2 uppercase">
                <span>Chassis Integrity</span>
                <span className="font-mono text-tertiary-red">{chassisIntegrity}%</span>
              </div>
              <div className="h-5 w-full border-3 border-charcoal bg-slate-100 rounded-xl overflow-hidden p-0.5">
                <div
                  className="h-full bg-secondary-container rounded-lg transition-all duration-500"
                  style={{ width: `${chassisIntegrity}%` }}
                ></div>
              </div>
            </div>
            <button
              onClick={() => setChassisIntegrity(100)}
              className="px-3 py-2 bg-slate-100 hover:bg-yellow-200 border-2 border-charcoal rounded-xl font-mono text-[10px] font-bold text-charcoal uppercase cursor-pointer transition-colors"
            >
              Re-Calibrate
            </button>
          </div>
        </div>

        {/* Right Column: Skin Selection List & Quick Accessories */}
        <div className="md:col-span-3 flex flex-col gap-6">
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col h-full">
            <h3 className="font-display font-black text-xs uppercase tracking-wider text-primary-blue mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-base font-bold">checkroom</span>
              SKIN SELECT
            </h3>

            {/* Skin List */}
            <div className="flex flex-col gap-3 max-h-[440px] overflow-y-auto pr-1">
              {OLLIE_SKINS.map((skin) => {
                const isSelected = skin.id === activeSkinId;
                return (
                  <button
                    key={skin.id}
                    onClick={() => handleSelectSkin(skin.id)}
                    className={`group relative w-full border-3 border-charcoal p-3 rounded-2xl text-left transition-all cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? "bg-secondary-container shadow-[4px_4px_0px_0px_var(--charcoal)] font-black"
                        : "bg-slate-50 hover:bg-slate-100"
                    }`}
                  >
                    <div className="w-14 h-14 bg-white border-2 border-charcoal rounded-xl overflow-hidden shrink-0 flex items-center justify-center p-1">
                      <img
                        src={skin.imageSrc}
                        alt={skin.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-black text-xs uppercase truncate text-charcoal">
                        {skin.name}
                      </p>
                      <p className="font-mono text-[9px] font-bold text-primary-blue uppercase truncate">
                        {skin.rarity} SKIN
                      </p>
                    </div>
                    {isSelected && (
                      <span className="material-symbols-outlined text-charcoal text-base font-bold shrink-0">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick Accessories */}
            <div className="mt-6 border-t-3 border-charcoal pt-4">
              <h4 className="font-display font-bold text-[10px] uppercase text-gray-400 mb-3 tracking-wider">
                Quick Accessories
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => toggleAccessory("qr")}
                  className={`p-3 border-2 border-charcoal rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    activeAccessories.qr
                      ? "bg-secondary-container shadow-[2px_2px_0px_0px_var(--charcoal)]"
                      : "bg-slate-50 hover:bg-slate-100"
                  }`}
                  title="Toggle QR Code Chip"
                >
                  <span className="material-symbols-outlined text-charcoal text-xl">qr_code_2</span>
                </button>
                <button
                  onClick={() => toggleAccessory("medal")}
                  className={`p-3 border-2 border-charcoal rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    activeAccessories.medal
                      ? "bg-secondary-container shadow-[2px_2px_0px_0px_var(--charcoal)]"
                      : "bg-slate-50 hover:bg-slate-100"
                  }`}
                  title="Toggle Premium Medal"
                >
                  <span className="material-symbols-outlined text-charcoal text-xl">workspace_premium</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Bottom Navigation Bar matching screenshot */}
      <nav className="fixed bottom-0 left-0 w-full h-20 flex justify-around items-center bg-white border-t-4 border-charcoal px-4 z-50 shadow-[0px_-4px_0px_0px_rgba(0,0,0,1)]">
        <button
          onClick={() => onNavigate("search")}
          className="flex flex-col items-center justify-center text-charcoal hover:scale-110 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl font-bold">science</span>
          <span className="font-display font-black text-[10px] uppercase tracking-wider">RESEARCH</span>
        </button>

        <button
          onClick={() => onNavigate("customizer")}
          className="flex flex-col items-center justify-center bg-secondary-container text-charcoal border-2 border-charcoal rounded-2xl px-5 py-1.5 shadow-[2px_2px_0px_0px_var(--charcoal)] hover:scale-105 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl font-bold">smart_toy</span>
          <span className="font-display font-black text-[10px] uppercase tracking-wider">CUSTOMIZE</span>
        </button>

        <button
          onClick={() => onNavigate("profile")}
          className="flex flex-col items-center justify-center text-charcoal hover:scale-110 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl font-bold">person_search</span>
          <span className="font-display font-black text-[10px] uppercase tracking-wider">PROFILE</span>
        </button>

        <button
          onClick={() => onNavigate("quests")}
          className="flex flex-col items-center justify-center text-charcoal hover:scale-110 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl font-bold">leaderboard</span>
          <span className="font-display font-black text-[10px] uppercase tracking-wider">RANKINGS</span>
        </button>
      </nav>
    </div>
  );
}
