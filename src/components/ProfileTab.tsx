import React, { useState } from "react";
import {
  User,
  Edit3,
  Bot,
  MailCheck,
  LogOut,
  Lock,
  ArrowUpRight,
  Palette,
  ArrowRight,
  Flag,
  FlaskConical,
  BookOpen,
  Star,
  GraduationCap,
  Trophy,
  Sparkles,
  Rocket,
  Save,
  ChevronRight,
  ZoomIn,
  RefreshCw,
  Cpu,
  Tv,
  QrCode,
  Award,
  BarChart3,
  CheckCircle2,
  Brain,
  ShieldCheck,
  FileEdit,
  Sliders,
} from "lucide-react";
import { initialSkills } from "../data";
import { SkillNode } from "../types";
import { THEMES } from "../themes";
import OllieLogo from "./OllieLogo";
import { useAuth } from "../context/AuthContext";

interface ProfileTabProps {
  xp: number;
  currentThemeId: string;
  onThemeChange: (themeId: string) => void;
  onNavigate?: (tabId: string) => void;
  onOpenAuthPortal?: () => void;
}

export type ProfileSubView = "PROFILE_VIEW" | "EDIT_BIO" | "CUSTOMIZER";

export default function ProfileTab({
  xp,
  currentThemeId,
  onThemeChange,
  onNavigate,
  onOpenAuthPortal,
}: ProfileTabProps) {
  const { user, userProfile, logout } = useAuth();
  const [subView, setSubView] = useState<ProfileSubView>("PROFILE_VIEW");

  // Profile Form States (Screen 1 - Academic Bio)
  const [researchInterests, setResearchInterests] = useState(
    "Quantum Robotics, Neural Ethics, High-Velocity Literature Synthesis"
  );
  const [affiliation, setAffiliation] = useState(
    "Ollie Kinetic Scholar Labs & MIT AI Ethics Dept"
  );
  const [academicGoals, setAcademicGoals] = useState(
    "Publishing the unified consensus model on autonomous lab robotics and neural verification algorithms."
  );
  const [bioSaveToast, setBioSaveToast] = useState(false);

  // Customizer States (Screen 2 - Ollie Customizer)
  const [selectedSkin, setSelectedSkin] = useState<"CYBER" | "BIO-HAZARD" | "CLASSIC">("CYBER");
  const [chassisSavedToast, setChassisSavedToast] = useState(false);

  // Skills & Themes States
  const [skills, setSkills] = useState<SkillNode[]>(initialSkills);
  const [points, setPoints] = useState(2);

  const currentLevel = Math.floor(xp / 1000) + 1;
  const levelXpProgress = xp % 1000;

  const handleUpgrade = (id: string, cost: number) => {
    if (points < cost) {
      alert("Insufficient Knowledge Points! Complete more Quests to earn points.");
      return;
    }
    setSkills((prev) =>
      prev.map((sk) => (sk.id === id ? { ...sk, status: "mastered" } : sk))
    );
    setPoints((p) => p - cost);
  };

  const handleSaveBio = (e: React.FormEvent) => {
    e.preventDefault();
    setBioSaveToast(true);
    setTimeout(() => {
      setBioSaveToast(false);
      setSubView("PROFILE_VIEW");
    }, 1200);
  };

  const handleSaveChassis = () => {
    setChassisSavedToast(true);
    setTimeout(() => {
      setChassisSavedToast(false);
      setSubView("PROFILE_VIEW");
    }, 1200);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12 font-sans text-charcoal">
      {/* Top Sub-Navigation Mode Switcher */}
      <div className="bg-white border-4 border-charcoal p-2 rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setSubView("PROFILE_VIEW")}
            className={`px-3.5 py-2 rounded-xl font-display text-xs font-black uppercase tracking-tight transition-all cursor-pointer flex items-center gap-1.5 ${
              subView === "PROFILE_VIEW"
                ? "bg-secondary-yellow text-charcoal border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)]"
                : "bg-slate-50 hover:bg-slate-100 text-gray-600 border border-transparent"
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>SCHOLAR BOT</span>
          </button>

          <button
            onClick={() => setSubView("EDIT_BIO")}
            className={`px-3.5 py-2 rounded-xl font-display text-xs font-black uppercase tracking-tight transition-all cursor-pointer flex items-center gap-1.5 ${
              subView === "EDIT_BIO"
                ? "bg-secondary-yellow text-charcoal border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)]"
                : "bg-slate-50 hover:bg-slate-100 text-gray-600 border border-transparent"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>ACADEMIC BIO</span>
          </button>

          <button
            onClick={() => setSubView("CUSTOMIZER")}
            className={`px-3.5 py-2 rounded-xl font-display text-xs font-black uppercase tracking-tight transition-all cursor-pointer flex items-center gap-1.5 ${
              subView === "CUSTOMIZER"
                ? "bg-secondary-yellow text-charcoal border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)]"
                : "bg-slate-50 hover:bg-slate-100 text-gray-600 border border-transparent"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>OLLIE CUSTOMIZER</span>
          </button>
        </div>

        {/* Auth State Button */}
        {user ? (
          <div className="flex items-center gap-2">
            {!user.emailVerified && onOpenAuthPortal && (
              <button
                onClick={onOpenAuthPortal}
                className="px-2.5 py-1.5 bg-amber-200 text-amber-900 border-2 border-charcoal rounded-xl font-mono text-[11px] font-black uppercase flex items-center gap-1 shadow-[2px_2px_0px_0px_var(--charcoal)] hover:bg-amber-300 transition-all cursor-pointer"
                title="Email unverified. Click to verify."
              >
                <MailCheck className="w-3.5 h-3.5 text-amber-800" />
                <span>VERIFY EMAIL</span>
              </button>
            )}
            <div className="px-3 py-1.5 bg-emerald-100 text-emerald-900 border-2 border-charcoal rounded-xl font-mono text-xs font-bold flex items-center gap-1.5 shadow-[2px_2px_0px_0px_var(--charcoal)]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="truncate max-w-[140px]">{user.email}</span>
            </div>
            <button
              onClick={() => logout()}
              className="px-3 py-1.5 bg-tertiary-red text-white border-2 border-charcoal rounded-xl font-display text-[11px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_var(--charcoal)] hover:bg-red-600 active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>LOG OUT</span>
            </button>
          </div>
        ) : (
          onOpenAuthPortal && (
            <button
              onClick={onOpenAuthPortal}
              className="px-3 py-1.5 bg-secondary-yellow text-charcoal border-2 border-charcoal rounded-xl font-display text-[11px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_var(--charcoal)] hover:bg-yellow-400 active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>SIGN IN / REGISTER</span>
            </button>
          )
        )}
      </div>

      {/* ================================================================== */}
      {/* SUBVIEW 1: SCREEN 3 - SCHOLAR BOT PROFILE VIEW                    */}
      {/* ================================================================== */}
      {subView === "PROFILE_VIEW" && (
        <div className="space-y-8">
          {/* Main Scholar Bot Header Card */}
          <section className="bg-white border-4 border-charcoal rounded-3xl p-6 md:p-8 shadow-[8px_8px_0px_0px_var(--charcoal)] relative overflow-hidden text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center gap-6">
              {/* Avatar Circle with Badge */}
              <div className="relative shrink-0">
                <div className="w-28 h-28 md:w-36 md:h-36 bg-gradient-to-br from-blue-100 via-indigo-100 to-yellow-100 border-4 border-charcoal rounded-full flex items-center justify-center neo-shadow-md relative overflow-hidden">
                  <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#0052FF_1px,transparent_1px)] [background-size:8px_8px]" />
                  <OllieLogo size={88} className="filter drop-shadow-[3px_3px_0px_rgba(0,0,0,1)]" />
                </div>
                <div className="absolute -bottom-2 right-1 bg-secondary-yellow text-charcoal border-2 border-charcoal px-3 py-1 rounded-lg font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_var(--charcoal)] rotate-3">
                  LVL {userProfile?.level || currentLevel}
                </div>
              </div>

              {/* Scholar Details */}
              <div className="flex-grow space-y-3">
                <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-3xl font-black uppercase tracking-tight text-charcoal">
                      {userProfile?.displayName || (user ? user.email?.split("@")[0] : "SCHOLAR BOT")}
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-block bg-tertiary-red text-white px-3 py-1 border-2 border-charcoal font-display text-[10px] font-black uppercase rounded-lg shadow-[2px_2px_0px_0px_var(--charcoal)] -rotate-1">
                        {userProfile?.role || "RESEARCH SCHOLAR"}
                      </span>
                      {user && (
                        <span
                          className={`inline-block px-2.5 py-0.5 border font-mono text-[10px] font-bold rounded ${
                            user.emailVerified
                              ? "bg-emerald-100 text-emerald-800 border-emerald-500"
                              : "bg-amber-100 text-amber-900 border-amber-500"
                          }`}
                        >
                          {user.emailVerified ? "EMAIL VERIFIED ✓" : "UNVERIFIED EMAIL ⏳"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="font-sans text-xs text-gray-600 leading-relaxed font-medium max-w-xl">
                  {user
                    ? `Registered account: ${user.email}. User ID: ${user.uid.slice(0, 12)}... Decoding literature and organizing research.`
                    : "Decoding the mysteries of the digital archive since v1.0. Collector of rare scripts and guardian of the Knowledge Core."}
                </p>

                {/* XP Progress Bar */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between font-mono text-[10px] font-black uppercase text-gray-500">
                    <span>CURRENT XP</span>
                    <span className="text-primary-blue font-bold">
                      {8450 + (xp % 1000)} / 10,000 XP
                    </span>
                  </div>
                  <div className="w-full h-5 bg-slate-100 border-3 border-charcoal rounded-full p-0.5 overflow-hidden shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]">
                    <div
                      className="h-full bg-secondary-yellow border-r-2 border-charcoal rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(15, (levelXpProgress / 1000) * 100))}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Action Cards (Screen 3) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customize Ollie Blue Card */}
            <div
              onClick={() => setSubView("CUSTOMIZER")}
              className="bg-primary-blue text-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between"
            >
              <div className="absolute top-4 right-4 w-8 h-8 bg-white/20 border-2 border-white rounded-full flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4 text-white" />
              </div>

              <div className="space-y-2">
                <div className="w-12 h-12 bg-white text-primary-blue border-3 border-charcoal rounded-2xl flex items-center justify-center shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  <Palette className="w-6 h-6" />
                </div>
                <h3 className="font-display font-black text-2xl uppercase tracking-tight text-white mt-3">
                  CUSTOMIZE OLLIE
                </h3>
                <p className="font-sans text-xs text-blue-100 leading-relaxed font-medium">
                  Equip new skins, antennas, and glowing cores to stand out in the Lab.
                </p>
              </div>

              <div className="flex items-center gap-2 pt-6">
                <div className="w-6 h-6 rounded-full bg-secondary-yellow border-2 border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]" />
                <div className="w-6 h-6 rounded-full bg-pink-300 border-2 border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]" />
                <div className="w-6 h-6 rounded-full bg-blue-300 border-2 border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]" />
                <span className="font-mono text-[10px] font-black text-white bg-white/20 px-2 py-0.5 rounded-full border border-white/40">
                  +12
                </span>
              </div>
            </div>

            {/* Edit Scholar Bio Card */}
            <div
              onClick={() => setSubView("EDIT_BIO")}
              className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 bg-secondary-yellow text-charcoal border-3 border-charcoal rounded-2xl flex items-center justify-center shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  <Edit3 className="w-6 h-6" />
                </div>
                <h3 className="font-display font-black text-2xl uppercase tracking-tight text-charcoal">
                  EDIT SCHOLAR BIO
                </h3>
                <div className="p-3 bg-slate-50 border-2 border-dashed border-gray-400 rounded-xl">
                  <p className="font-sans text-xs italic font-semibold text-gray-600">
                    "{academicGoals || "Ready to scan the universe for more data points..."}"
                  </p>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <span className="font-display text-xs font-black text-primary-blue uppercase tracking-wider flex items-center gap-1">
                  <span>UPDATE BIO</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </section>

          {/* Recent Quests List */}
          <section className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex justify-between items-center border-b-2 border-charcoal pb-3">
              <h3 className="font-display font-black text-xl uppercase tracking-tight text-charcoal flex items-center gap-2">
                <span>RECENT QUESTS</span>
                <Flag className="w-4 h-4 text-primary-blue" />
              </h3>
            </div>

            <div className="space-y-3">
              <div className="bg-slate-50 border-3 border-charcoal rounded-2xl p-4 flex items-center justify-between shadow-[3px_3px_0px_0px_var(--charcoal)]">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-secondary-yellow border-2 border-charcoal rounded-xl flex items-center justify-center text-charcoal shrink-0">
                    <FlaskConical className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-display font-black text-sm uppercase text-charcoal">
                      THE QUANTUM QUILL
                    </h4>
                    <p className="font-sans text-xs text-gray-500 font-semibold">
                      Completed Lab Experiment #82 • 2H AGO
                    </p>
                  </div>
                </div>
                <span className="font-display font-black text-sm text-primary-blue">
                  +450 XP
                </span>
              </div>

              <div className="bg-slate-50 border-3 border-charcoal rounded-2xl p-4 flex items-center justify-between shadow-[3px_3px_0px_0px_var(--charcoal)]">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-tertiary-red border-2 border-charcoal rounded-xl flex items-center justify-center text-white shrink-0">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-display font-black text-sm uppercase text-charcoal">
                      ARCHIVE DEEP DIVE
                    </h4>
                    <p className="font-sans text-xs text-gray-500 font-semibold">
                      Indexed 500 Lost Scrolls • YESTERDAY
                    </p>
                  </div>
                </div>
                <span className="font-display font-black text-sm text-primary-blue">
                  +200 XP
                </span>
              </div>

              <div className="bg-slate-50 border-3 border-charcoal rounded-2xl p-4 flex items-center justify-between shadow-[3px_3px_0px_0px_var(--charcoal)]">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-blue border-2 border-charcoal rounded-xl flex items-center justify-center text-white shrink-0">
                    <Star className="w-6 h-6 fill-white" />
                  </div>
                  <div>
                    <h4 className="font-display font-black text-sm uppercase text-charcoal">
                      LOGIC GATE MASTER
                    </h4>
                    <p className="font-sans text-xs text-gray-500 font-semibold">
                      Daily Challenge Streak (5 days) • 2D AGO
                    </p>
                  </div>
                </div>
                <span className="font-display font-black text-sm text-primary-blue">
                  +1.2k XP
                </span>
              </div>
            </div>

            <button
              onClick={() => onNavigate && onNavigate("quests")}
              className="w-full py-3.5 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer mt-2"
            >
              VIEW ALL ACTIVITY
            </button>
          </section>
        </div>
      )}

      {/* ================================================================== */}
      {/* SUBVIEW 2: SCREEN 1 - ACADEMIC BIO EDITOR                         */}
      {/* ================================================================== */}
      {subView === "EDIT_BIO" && (
        <form onSubmit={handleSaveBio} className="space-y-6">
          {/* Main Form Container */}
          <section className="bg-white border-4 border-charcoal rounded-3xl p-6 md:p-8 shadow-[8px_8px_0px_0px_var(--charcoal)] space-y-6">
            {/* Top Badge & Header */}
            <div>
              <div className="inline-block bg-secondary-yellow text-charcoal font-display text-[10px] font-black uppercase px-3 py-1 border-2 border-charcoal rounded-md shadow-[2px_2px_0px_0px_var(--charcoal)] -rotate-1 mb-2">
                PROFILE EDITOR
              </div>
              <h2 className="font-display text-3xl font-black uppercase tracking-tight text-primary-blue">
                ACADEMIC BIO
              </h2>
              <div className="h-1 w-full bg-charcoal mt-3" />
            </div>

            {/* Field 1: Research Interests */}
            <div className="space-y-2">
              <label className="font-display font-black text-sm uppercase tracking-wider text-charcoal block">
                RESEARCH INTERESTS
              </label>
              <div className="relative">
                <textarea
                  rows={3}
                  value={researchInterests}
                  onChange={(e) => setResearchInterests(e.target.value)}
                  placeholder="What drives your curiosity? (e.g. Quantum Robotics, Neural Ethics)"
                  className="w-full p-4 bg-slate-50 border-3 border-charcoal rounded-2xl font-sans text-sm font-semibold text-charcoal focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
                <FlaskConical className="w-5 h-5 absolute bottom-3 right-3 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Field 2: Institutional Affiliation */}
            <div className="space-y-2">
              <label className="font-display font-black text-sm uppercase tracking-wider text-charcoal block">
                INSTITUTIONAL AFFILIATION
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  placeholder="University, Lab, or Creative Studio"
                  className="w-full p-4 bg-slate-50 border-3 border-charcoal rounded-2xl font-sans text-sm font-semibold text-charcoal focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
                <GraduationCap className="w-5 h-5 absolute right-3 top-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Field 3: Academic Goals */}
            <div className="space-y-2">
              <label className="font-display font-black text-sm uppercase tracking-wider text-charcoal block">
                ACADEMIC GOALS
              </label>
              <div className="relative">
                <textarea
                  rows={3}
                  value={academicGoals}
                  onChange={(e) => setAcademicGoals(e.target.value)}
                  placeholder="What's your next big breakthrough?"
                  className="w-full p-4 bg-slate-50 border-3 border-charcoal rounded-2xl font-sans text-sm font-semibold text-charcoal focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
                <Trophy className="w-5 h-5 absolute bottom-3 right-3 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Save & Cancel Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <button
                type="submit"
                className="flex-grow py-4 bg-primary-blue hover:bg-blue-600 text-white border-4 border-charcoal rounded-2xl font-display text-lg font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_var(--charcoal)] active:translate-y-1 transition-all cursor-pointer"
              >
                SAVE PROFILE
              </button>
              <button
                type="button"
                onClick={() => setSubView("PROFILE_VIEW")}
                className="py-4 px-8 bg-slate-100 hover:bg-slate-200 text-charcoal border-4 border-charcoal rounded-2xl font-display text-lg font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_var(--charcoal)] active:translate-y-1 transition-all cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          </section>

          {/* Ollie Quote Banner Card (Screen 1) */}
          <section className="bg-secondary-yellow border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] relative overflow-hidden flex flex-col md:flex-row items-center gap-6">
            <div className="absolute top-4 right-4 w-9 h-9 bg-white border-2 border-charcoal rounded-full flex items-center justify-center text-primary-blue shadow-[2px_2px_0px_0px_var(--charcoal)]">
              <Sparkles className="w-4 h-4 text-primary-blue" />
            </div>

            <div className="w-32 h-32 bg-white border-3 border-charcoal rounded-2xl flex items-center justify-center p-2 shrink-0 neo-shadow-sm">
              <OllieLogo size={80} className="filter drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]" />
            </div>

            <div className="space-y-1 text-center md:text-left">
              <span className="font-display font-black text-xs italic text-primary-blue uppercase tracking-widest block">
                OLLIE SAYS:
              </span>
              <h3 className="font-display font-black text-2xl md:text-3xl text-charcoal tracking-tight">
                "Step closer to the Great Discovery!"
              </h3>
            </div>
          </section>

          {/* Research Level Bar (Screen 1) */}
          <section className="bg-tertiary-red text-white border-4 border-charcoal rounded-3xl p-5 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-2">
            <div className="flex items-center gap-2 font-display font-black text-lg uppercase tracking-wide">
              <Rocket className="w-5 h-5" />
              <span>RESEARCH LEVEL</span>
            </div>
            <div className="w-full bg-white border-3 border-charcoal rounded-full h-6 p-0.5 overflow-hidden">
              <div className="bg-secondary-yellow h-full border-r-2 border-charcoal rounded-full w-[75%]" />
            </div>
            <p className="font-mono text-[10px] font-black uppercase text-white tracking-widest text-center">
              75% TO LEVEL 43 SENIOR SCHOLAR
            </p>
          </section>
        </form>
      )}

      {/* ================================================================== */}
      {/* SUBVIEW 3: SCREEN 2 - OLLIE CUSTOMIZER (Scholar Bot Chassis)      */}
      {/* ================================================================== */}
      {subView === "CUSTOMIZER" && (
        <div className="space-y-6">
          {/* Header Card */}
          <section className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[8px_8px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="bg-tertiary-red text-white font-display text-[10px] font-black uppercase px-3 py-1 border-2 border-charcoal rounded-md shadow-[2px_2px_0px_0px_var(--charcoal)] -rotate-1 inline-block mb-1">
                  LAB MODULE 02
                </span>
                <h2 className="font-display text-3xl font-black uppercase tracking-tight text-charcoal">
                  OLLIE CUSTOMIZER
                </h2>
                <p className="font-sans text-xs text-gray-600 font-semibold mt-1 max-w-lg">
                  Configure your Scholar Bot's physical chassis and haptic feedback modules for the next research mission.
                </p>
              </div>

              <button
                onClick={handleSaveChassis}
                className="py-3 px-6 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Save className="w-4 h-4" />
                <span>SAVE CHASSIS</span>
              </button>
            </div>
          </section>

          {/* Grid Layout for Customizer */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left Column: Categories Panel */}
            <div className="bg-white border-4 border-charcoal rounded-3xl p-5 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-3">
              <h3 className="font-display font-black text-xs uppercase tracking-wider text-primary-blue flex items-center gap-2 border-b-2 border-charcoal pb-2">
                <Sliders className="w-4 h-4" />
                <span>CATEGORIES</span>
              </h3>

              <div className="space-y-2">
                <button
                  type="button"
                  className="w-full p-3 bg-secondary-yellow text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider flex justify-between items-center shadow-[2px_2px_0px_0px_var(--charcoal)]"
                >
                  <span>SKINS</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  disabled
                  className="w-full p-3 bg-slate-100 text-gray-400 border-2 border-gray-300 rounded-xl font-display text-xs font-black uppercase tracking-wider flex justify-between items-center opacity-70 cursor-not-allowed"
                >
                  <span>ACCESSORIES</span>
                  <Lock className="w-3.5 h-3.5 text-gray-400" />
                </button>

                <button
                  type="button"
                  disabled
                  className="w-full p-3 bg-slate-100 text-gray-400 border-2 border-gray-300 rounded-xl font-display text-xs font-black uppercase tracking-wider flex justify-between items-center opacity-70 cursor-not-allowed"
                >
                  <span>HAPTICS</span>
                  <Lock className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>

              {/* Pro Tip Box */}
              <div className="bg-primary-blue text-white border-3 border-charcoal rounded-2xl p-4 shadow-[3px_3px_0px_0px_var(--charcoal)] space-y-1 mt-4">
                <div className="font-display font-black text-xs uppercase tracking-wider flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-secondary-yellow fill-secondary-yellow" />
                  <span>PRO TIP</span>
                </div>
                <p className="font-sans text-[11px] font-semibold text-blue-100 leading-relaxed">
                  Bio-Hazard skins grant +15 resistance to academic burnout.
                </p>
              </div>
            </div>

            {/* Middle & Right Column: Stage & Skins */}
            <div className="md:col-span-2 space-y-6">
              {/* Chassis Preview Stage */}
              <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] relative overflow-hidden text-center">
                {/* Controls */}
                <div className="absolute top-4 right-4 flex gap-2 z-10">
                  <button className="p-2 bg-white border-2 border-charcoal rounded-xl shadow-[1px_1px_0px_0px_var(--charcoal)] hover:bg-slate-50 cursor-pointer">
                    <ZoomIn className="w-4 h-4 text-charcoal" />
                  </button>
                  <button className="p-2 bg-white border-2 border-charcoal rounded-xl shadow-[1px_1px_0px_0px_var(--charcoal)] hover:bg-slate-50 cursor-pointer">
                    <RefreshCw className="w-4 h-4 text-charcoal" />
                  </button>
                </div>

                {/* Stage Canvas Frame */}
                <div className="h-48 bg-gradient-to-br from-blue-50 via-slate-50 to-amber-50 border-3 border-charcoal rounded-2xl flex items-center justify-center p-4 relative shadow-[inset_0_2px_4px_rgba(0,0,0,0.08)]">
                  <OllieLogo size={110} className="filter drop-shadow-[4px_4px_0px_rgba(0,0,0,1)]" />
                </div>

                {/* Frame Tag */}
                <div className="mt-3 inline-block bg-charcoal text-white font-mono text-[10px] font-black uppercase px-4 py-1 rounded-md tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]">
                  CURRENT FRAME: CHASSIS_V2.4_{selectedSkin}
                </div>

                {/* Chassis Integrity */}
                <div className="mt-4 pt-3 border-t-2 border-charcoal space-y-1 text-left">
                  <div className="flex justify-between font-mono text-[10px] font-black uppercase text-gray-500">
                    <span>CHASSIS INTEGRITY</span>
                    <span className="text-green-600 font-bold">98%</span>
                  </div>
                  <div className="w-full bg-slate-100 border-2 border-charcoal rounded-full h-4 p-0.5 overflow-hidden">
                    <div className="bg-secondary-yellow h-full rounded-full w-[98%]" />
                  </div>
                </div>
              </div>

              {/* Skin Select Cards */}
              <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-4">
                <h3 className="font-display font-black text-xs uppercase tracking-wider text-primary-blue flex items-center gap-2 border-b-2 border-charcoal pb-2">
                  <Palette className="w-4 h-4" />
                  <span>SKIN SELECT</span>
                </h3>

                <div className="space-y-3">
                  {/* CYBER Skin */}
                  <div
                    onClick={() => setSelectedSkin("CYBER")}
                    className={`p-4 rounded-2xl border-3 transition-all cursor-pointer flex items-center gap-4 ${
                      selectedSkin === "CYBER"
                        ? "bg-blue-100 border-charcoal shadow-[4px_4px_0px_0px_var(--charcoal)] ring-2 ring-primary-blue"
                        : "bg-slate-50 border-charcoal hover:bg-slate-100 shadow-[2px_2px_0px_0px_var(--charcoal)]"
                    }`}
                  >
                    <div className="w-12 h-12 bg-primary-blue text-white rounded-xl border-2 border-charcoal flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                      <Cpu className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-display font-black text-sm uppercase text-charcoal">CYBER</h4>
                      <p className="font-mono text-[10px] text-gray-500 font-bold uppercase">Neon & Circuits</p>
                    </div>
                  </div>

                  {/* BIO-HAZARD Skin */}
                  <div
                    onClick={() => setSelectedSkin("BIO-HAZARD")}
                    className={`p-4 rounded-2xl border-3 transition-all cursor-pointer flex items-center gap-4 ${
                      selectedSkin === "BIO-HAZARD"
                        ? "bg-red-100 border-charcoal shadow-[4px_4px_0px_0px_var(--charcoal)] ring-2 ring-tertiary-red"
                        : "bg-slate-50 border-charcoal hover:bg-slate-100 shadow-[2px_2px_0px_0px_var(--charcoal)]"
                    }`}
                  >
                    <div className="w-12 h-12 bg-tertiary-red text-white rounded-xl border-2 border-charcoal flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                      <Tv className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-display font-black text-sm uppercase text-charcoal">BIO-HAZARD</h4>
                      <p className="font-mono text-[10px] text-gray-500 font-bold uppercase">Vivid Warning</p>
                    </div>
                  </div>

                  {/* CLASSIC Skin */}
                  <div
                    onClick={() => setSelectedSkin("CLASSIC")}
                    className={`p-4 rounded-2xl border-3 transition-all cursor-pointer flex items-center gap-4 ${
                      selectedSkin === "CLASSIC"
                        ? "bg-yellow-100 border-charcoal shadow-[4px_4px_0px_0px_var(--charcoal)] ring-2 ring-amber-500"
                        : "bg-slate-50 border-charcoal hover:bg-slate-100 shadow-[2px_2px_0px_0px_var(--charcoal)]"
                    }`}
                  >
                    <div className="w-12 h-12 bg-amber-700 text-white rounded-xl border-2 border-charcoal flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                      <Bot className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-display font-black text-sm uppercase text-charcoal">CLASSIC</h4>
                      <p className="font-mono text-[10px] text-gray-500 font-bold uppercase">OG Lab Style</p>
                    </div>
                  </div>
                </div>

                {/* Quick Accessories Grid */}
                <div className="pt-2 border-t-2 border-charcoal space-y-2">
                  <span className="font-mono text-[9px] font-black uppercase text-gray-400 block">
                    QUICK ACCESSORIES
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-16 bg-slate-50 border-2 border-charcoal rounded-xl flex items-center justify-center p-2 shadow-[2px_2px_0px_0px_var(--charcoal)] cursor-pointer hover:bg-slate-100">
                      <QrCode className="w-6 h-6 text-charcoal" />
                    </div>
                    <div className="h-16 bg-slate-50 border-2 border-charcoal rounded-xl flex items-center justify-center p-2 shadow-[2px_2px_0px_0px_var(--charcoal)] cursor-pointer hover:bg-slate-100">
                      <Award className="w-6 h-6 text-charcoal" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* BOTTOM NAVIGATION BAR (Screens 1, 2, 3)                           */}
      {/* ================================================================== */}
      <div className="bg-white border-4 border-charcoal rounded-2xl p-2 shadow-[4px_4px_0px_0px_var(--charcoal)] grid grid-cols-4 gap-2 text-center mt-8">
        <button
          onClick={() => onNavigate && onNavigate("search")}
          className="p-2.5 rounded-xl border-2 border-transparent hover:border-charcoal hover:bg-slate-50 transition-all flex flex-col items-center cursor-pointer"
        >
          <FlaskConical className="w-5 h-5 text-gray-600" />
          <span className="font-mono text-[9px] font-bold uppercase text-gray-500 mt-1">RESEARCH</span>
        </button>

        <button
          onClick={() => setSubView("CUSTOMIZER")}
          className={`p-2.5 rounded-xl border-2 transition-all flex flex-col items-center cursor-pointer ${
            subView === "CUSTOMIZER"
              ? "border-charcoal bg-secondary-yellow text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold"
              : "border-transparent hover:border-charcoal hover:bg-slate-50"
          }`}
        >
          <Bot className="w-5 h-5 text-charcoal" />
          <span className="font-display text-[9px] font-black uppercase text-charcoal mt-1">CUSTOMIZE</span>
        </button>

        <button
          onClick={() => setSubView("PROFILE_VIEW")}
          className={`p-2.5 rounded-xl border-2 transition-all flex flex-col items-center cursor-pointer ${
            subView === "PROFILE_VIEW" || subView === "EDIT_BIO"
              ? "border-charcoal bg-secondary-yellow text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold"
              : "border-transparent hover:border-charcoal hover:bg-slate-50"
          }`}
        >
          <User className="w-5 h-5 text-charcoal" />
          <span className="font-display text-[9px] font-black uppercase text-charcoal mt-1">PROFILE</span>
        </button>

        <button
          onClick={() => onNavigate && onNavigate("rewards")}
          className="p-2.5 rounded-xl border-2 border-transparent hover:border-charcoal hover:bg-slate-50 transition-all flex flex-col items-center cursor-pointer"
        >
          <BarChart3 className="w-5 h-5 text-gray-600" />
          <span className="font-mono text-[9px] font-bold uppercase text-gray-500 mt-1">RANKINGS</span>
        </button>
      </div>

      {/* ================================================================== */}
      {/* LAB THEMES & EVOLUTION TREE (Preserved functionality)             */}
      {/* ================================================================== */}
      <section className="space-y-6 pt-6">
        <div className="flex flex-col gap-1 px-1">
          <h3 className="font-display text-2xl font-black uppercase text-charcoal">
            Lab Themes & Palette Layouts
          </h3>
          <p className="font-sans text-xs text-gray-500 font-bold uppercase tracking-wide">
            Switch between experimental neobrutalist color layouts to reconfigure your study environment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {THEMES.map((theme) => {
            const isActive = currentThemeId === theme.id;
            return (
              <div
                key={theme.id}
                className={`bg-white border-4 border-charcoal rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 ${
                  isActive
                    ? "shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] ring-4 ring-offset-2 ring-primary-blue"
                    : "neo-shadow-md hover:neo-shadow-lg"
                }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-display text-xl font-black uppercase tracking-tight text-charcoal">
                      {theme.name}
                    </h4>
                    {isActive && (
                      <span className="bg-green-100 text-green-800 border border-green-800 font-mono text-[9px] font-black uppercase px-2 py-0.5 rounded flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-green-700" />
                        <span>Active</span>
                      </span>
                    )}
                  </div>
                  <p className="font-sans text-xs text-gray-500 leading-relaxed mb-4 min-h-[32px]">
                    {theme.description}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 bg-slate-50 border-2 border-charcoal p-2 rounded-xl">
                    <span className="font-mono text-[9px] text-gray-400 font-bold uppercase tracking-wider mr-1 select-none">
                      PALETTE:
                    </span>
                    <div className="flex gap-1.5">
                      {theme.previewColors.map((color, idx) => (
                        <div
                          key={idx}
                          className="w-6 h-6 rounded border-2 border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-transform hover:scale-110"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => onThemeChange(theme.id)}
                    className={`w-full py-2.5 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wide transition-all duration-150 cursor-pointer active:translate-y-0.5 ${
                      isActive
                        ? "bg-secondary-yellow text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                        : "bg-white hover:bg-slate-50 text-charcoal hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    }`}
                  >
                    {isActive ? "Theme Active" : "Apply Layout"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Evolution Tree */}
      <section className="space-y-6 pt-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-display text-2xl font-black uppercase text-charcoal">
            Evolution Tree
          </h3>
          <span className="font-mono text-xs bg-slate-100 border border-charcoal px-2.5 py-1 rounded uppercase text-gray-500 font-bold">
            Spend KP Points to Unlock Perks ({points} KP)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(["DATA SYNTHESIS", "SOURCE EVALUATION", "SPEED WRITING"] as const).map((cat) => {
            const catSkills = skills.filter((sk) => sk.category === cat);
            return (
              <div key={cat} className="bg-slate-50 border-3 border-charcoal rounded-2xl p-5 space-y-4 shadow-[3px_3px_0px_0px_var(--charcoal)]">
                <h4 className="font-display font-black text-sm text-charcoal border-b-2 border-slate-200 pb-2 flex justify-between items-center">
                  <span>{cat}</span>
                  {cat === "DATA SYNTHESIS" ? (
                    <Brain className="w-4 h-4 text-gray-400" />
                  ) : cat === "SOURCE EVALUATION" ? (
                    <ShieldCheck className="w-4 h-4 text-gray-400" />
                  ) : (
                    <FileEdit className="w-4 h-4 text-gray-400" />
                  )}
                </h4>

                <div className="space-y-3">
                  {catSkills.map((sk) => {
                    const isMastered = sk.status === "mastered";
                    const isLocked = sk.status === "locked";
                    return (
                      <div
                        key={sk.id}
                        className={`bg-white border-2 border-charcoal rounded-xl p-3.5 flex flex-col justify-between h-36 ${
                          isMastered ? "shadow-[3px_3px_0px_0px_#0050cb]" : ""
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-start">
                            <h5 className="font-display font-extrabold text-xs leading-tight text-charcoal">
                              {sk.title}
                            </h5>
                            {isMastered && (
                              <span className="font-mono text-[8px] bg-blue-100 text-primary-blue px-1.5 py-0.5 rounded font-bold border border-blue-400 uppercase tracking-widest">
                                Mastered
                              </span>
                            )}
                          </div>
                          <p className="font-sans text-[11px] text-gray-500 mt-1">{sk.perk}</p>
                        </div>

                        <div className="mt-2 flex justify-between items-center pt-2 border-t border-slate-100">
                          {isMastered ? (
                            <span className="text-[10px] font-mono text-green-600 uppercase font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-green-600" />
                              <span>Active</span>
                            </span>
                          ) : isLocked ? (
                            <span className="text-[9px] font-mono text-gray-400 uppercase">
                              {sk.requirement}
                            </span>
                          ) : (
                            <>
                              <span className="font-display font-bold text-[10px] text-primary-blue uppercase">
                                Cost: {sk.cost} KP
                              </span>
                              <button
                                onClick={() => handleUpgrade(sk.id, sk.cost)}
                                className="px-2.5 py-1 bg-secondary-yellow text-charcoal border border-charcoal rounded font-display text-[10px] font-bold uppercase hover:bg-yellow-400 cursor-pointer shadow-[1px_1px_0px_0px_var(--charcoal)]"
                              >
                                Unlock
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Save Toasts */}
      {bioSaveToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-secondary-yellow text-charcoal border-4 border-charcoal p-4 rounded-2xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-charcoal" />
          <div>
            <h4 className="font-display font-black text-sm uppercase">Academic Bio Saved!</h4>
            <p className="font-sans text-xs font-bold text-gray-800">Your profile records have been synced.</p>
          </div>
        </div>
      )}

      {chassisSavedToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-primary-blue text-white border-4 border-charcoal p-4 rounded-2xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex items-center gap-3">
          <Bot className="w-6 h-6 text-white" />
          <div>
            <h4 className="font-display font-black text-sm uppercase">Chassis Configuration Saved!</h4>
            <p className="font-sans text-xs font-semibold text-blue-100">Scholar Bot equipped with {selectedSkin} chassis.</p>
          </div>
        </div>
      )}
    </div>
  );
}
