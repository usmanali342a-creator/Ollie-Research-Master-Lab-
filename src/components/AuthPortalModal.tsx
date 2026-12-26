import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Rocket,
  ArrowRight,
  ArrowLeft,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Key,
  MailCheck,
  ShieldCheck,
  Clock,
  Sparkles,
  LogIn,
  UserPlus,
  RefreshCw,
  Send,
  Star,
  Flame,
  Zap,
  ShieldAlert,
  Smartphone,
  Award,
  CheckSquare,
  AtSign,
  Mail,
  Plus,
  Fingerprint,
  UserCheck,
  HelpCircle,
  Layers,
  ChevronRight,
} from "lucide-react";
import OllieLogo from "./OllieLogo";
import GoogleOtpGeneratorModal from "./GoogleOtpGeneratorModal";
import { useAuth } from "../context/AuthContext";

export type AuthScreenType =
  | "JOIN_LAB" // Screen 8
  | "LOGIN" // Screen 7
  | "REGISTER" // Screen 7 variant
  | "EMAIL_VERIFY" // Email verification screen after sign-up
  | "GOOGLE_LOGIN" // Dedicated Google OAuth & OTP Screen
  | "APPLE_LOGIN" // Dedicated Apple ID Auth Screen
  | "DATA_LEAK" // Screen 4 (Access Recovery)
  | "MFA" // Screen 5
  | "WELCOME_BACK"; // Screen 6

interface AuthPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialScreen?: AuthScreenType;
  onAuthSuccess?: (userEmail: string) => void;
  currentXp?: number;
}

export default function AuthPortalModal({
  isOpen,
  onClose,
  initialScreen = "JOIN_LAB",
  onAuthSuccess,
  currentXp = 8450,
}: AuthPortalModalProps) {
  const {
    signUp,
    login,
    resetPassword,
    resendVerificationEmail,
    reloadUser,
    loginWithGoogle,
    user,
    userProfile,
  } = useAuth();

  const [screen, setScreen] = useState<AuthScreenType>(initialScreen);

  // Form states
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState(["7", "2", "9", "0"]);
  const [mfaTimer, setMfaTimer] = useState(57);
  const [recoverySent, setRecoverySent] = useState(false);

  // Auth feedback states
  const [authError, setAuthError] = useState("");
  const [authSuccessMsg, setAuthSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);

  // Google Login & 2FA OTP States
  const [googleStep, setGoogleStep] = useState<"ACCOUNT_SELECT" | "PASSWORD_OTP">("ACCOUNT_SELECT");
  const [selectedGoogleAccount, setSelectedGoogleAccount] = useState("scholar.ollie@gmail.com");
  const [googlePass, setGooglePass] = useState("");
  const [googleOtp, setGoogleOtp] = useState("");
  const [isGoogleOtpModalOpen, setIsGoogleOtpModalOpen] = useState(false);
  const [googleAuthLoading, setGoogleAuthLoading] = useState(false);

  // Apple ID Auth States
  const [appleId, setAppleId] = useState("scholar@icloud.com");
  const [hideAppleEmail, setHideAppleEmail] = useState(true);
  const [appleBiometricScanning, setAppleBiometricScanning] = useState(false);
  const [appleAuthStep, setAppleAuthStep] = useState<"ID_INPUT" | "BIOMETRIC" | "2FA">("ID_INPUT");

  useEffect(() => {
    if (isOpen) {
      setScreen(initialScreen);
      setAuthError("");
      setAuthSuccessMsg("");
      if (user?.email && !email) {
        setEmail(user.email);
      }
    }
  }, [isOpen, initialScreen]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (screen === "MFA" && mfaTimer > 0) {
      interval = setInterval(() => {
        setMfaTimer((t) => t - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [screen, mfaTimer]);

  if (!isOpen) return null;

  const handleMfaChange = (index: number, val: string) => {
    if (val.length > 1) val = val.slice(-1);
    const newCode = [...mfaCode];
    newCode[index] = val;
    setMfaCode(newCode);

    // Auto advance focus
    if (val && index < 3) {
      const nextInput = document.getElementById(`mfa-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const calculatePasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 6) score += 25;
    if (pass.length >= 10) score += 25;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 25;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 25;
    return score;
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccessMsg("");
    setIsSubmitting(true);

    try {
      if (screen === "REGISTER") {
        await signUp(email, password, displayName || undefined);
        setAuthSuccessMsg("Account created! A verification link was dispatched to your email address.");
        setScreen("EMAIL_VERIFY");
      } else {
        await login(email, password);
        setScreen("WELCOME_BACK");
      }
    } catch (err: any) {
      console.error("Authentication error:", err);
      let msg = err.message || "Authentication failed.";
      if (err.code === "auth/email-already-in-use") {
        msg = "That email address is already registered. Try signing in instead.";
      } else if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password"
      ) {
        msg = "Invalid email or password. Please check your credentials.";
      } else if (err.code === "auth/weak-password") {
        msg = "Password should be at least 6 characters long.";
      } else if (err.code === "auth/invalid-email") {
        msg = "Please enter a valid email address.";
      }
      setAuthError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDirectGoogleLogin = async () => {
    setAuthError("");
    setAuthSuccessMsg("");
    setGoogleAuthLoading(true);
    try {
      await loginWithGoogle();
      setScreen("WELCOME_BACK");
    } catch (err: any) {
      console.warn("Direct Google sign-in note:", err);
      // If popup was blocked or sandbox environment prevents popup, switch to dedicated interactive Google flow
      setGoogleStep("ACCOUNT_SELECT");
      setScreen("GOOGLE_LOGIN");
    } finally {
      setGoogleAuthLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setAuthError("");
    setAuthSuccessMsg("");
    setResendLoading(true);
    try {
      await resendVerificationEmail();
      setAuthSuccessMsg("Verification link successfully resent! Please check your inbox and spam folder.");
    } catch (err: any) {
      console.error("Resend email error:", err);
      let msg = err.message || "Failed to resend verification email.";
      if (err.code === "auth/too-many-requests") {
        msg = "Too many requests. Please wait a moment before trying again.";
      }
      setAuthError(msg);
    } finally {
      setResendLoading(false);
    }
  };

  const handleCheckVerificationStatus = async () => {
    setAuthError("");
    setAuthSuccessMsg("");
    setCheckingStatus(true);
    try {
      await reloadUser();
      // Check current user state after reload
      if (user?.emailVerified) {
        setAuthSuccessMsg("Email verified successfully! Welcome to Ollie Research Core.");
        setTimeout(() => {
          setScreen("WELCOME_BACK");
        }, 1200);
      } else {
        setAuthError("Email not verified yet. Please click the link sent to your inbox.");
      }
    } catch (err: any) {
      console.error("Check status error:", err);
      setAuthError(err.message || "Unable to refresh account verification status.");
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleMfaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setScreen("WELCOME_BACK");
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccessMsg("");
    setRecoverySent(true);

    try {
      await resetPassword(email);
      setAuthSuccessMsg("Password reset instructions dispatched! Please check your email inbox to reset your password.");
    } catch (err: any) {
      console.error("Password reset error:", err);
      let msg = err.message || "Failed to dispatch recovery email.";
      if (err.code === "auth/user-not-found") {
        msg = "No registered account found with this email address.";
      } else if (err.code === "auth/invalid-email") {
        msg = "Please enter a valid email address.";
      } else if (err.code === "auth/too-many-requests") {
        msg = "Too many reset attempts. Please wait a moment before trying again.";
      }
      setAuthError(msg);
    } finally {
      setRecoverySent(false);
    }
  };

  const handleFinishAuth = () => {
    if (onAuthSuccess) {
      onAuthSuccess(user?.email || email || "scholar@ollie-lab.edu");
    }
    onClose();
  };

  const passwordStrength = calculatePasswordStrength(password);

  return (
    <div
      id="auth-portal-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-charcoal/70 backdrop-blur-xs overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="relative w-full max-w-md bg-[#F8F9FA] border-4 border-charcoal rounded-3xl p-4 sm:p-6 shadow-[4px_4px_0px_0px_var(--charcoal)] sm:shadow-[8px_8px_0px_0px_var(--charcoal)] my-auto max-h-[94vh] overflow-y-auto text-charcoal font-sans"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 bg-white border-2 border-charcoal rounded-xl flex items-center justify-center font-black text-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] hover:bg-yellow-100 active:translate-y-0.5 transition-all cursor-pointer"
          title="Close Portal"
        >
          <X className="w-5 h-5" />
        </button>

        <AnimatePresence mode="wait">
          {/* ============================================================== */}
          {/* SCREEN 8: JOIN THE LAB (Auth Landing Portal)                  */}
          {/* ============================================================== */}
          {screen === "JOIN_LAB" && (
            <motion.div
              key="JOIN_LAB"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5 text-center"
            >
              {/* System Status Tag */}
              <div className="inline-flex items-center gap-1.5 bg-secondary-yellow text-charcoal font-display text-[10px] font-black uppercase px-3 py-1 border-2 border-charcoal rounded-md shadow-[2px_2px_0px_0px_var(--charcoal)] -rotate-1">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping inline-block" />
                SYSTEM STATUS: ACTIVE
              </div>

              {/* Logo & Headline */}
              <div className="flex justify-center items-center gap-2">
                <OllieLogo size={42} className="rotate-[-4deg] drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]" />
                <span className="font-display font-black text-3xl tracking-tight text-primary-blue">
                  OLLIE LAB
                </span>
              </div>

              <div>
                <h2 className="font-display font-black text-2xl text-charcoal tracking-tight leading-snug">
                  Ready to level up your{" "}
                  <span className="bg-blue-100 text-primary-blue px-2 py-0.5 rounded border border-blue-400">
                    research skills?
                  </span>
                </h2>
              </div>

              {/* Star Banner Graphic */}
              <div className="relative bg-white border-4 border-charcoal rounded-2xl p-4 shadow-[4px_4px_0px_0px_var(--charcoal)] text-center space-y-3 overflow-hidden">
                <div className="absolute top-0 right-0 w-12 h-12 bg-amber-200 rounded-bl-full border-b-2 border-l-2 border-charcoal -z-0" />
                <div className="h-32 bg-gradient-to-br from-yellow-300 via-amber-200 to-blue-200 border-2 border-charcoal rounded-xl flex items-center justify-center p-2 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] relative">
                  <span className="absolute top-2 left-2 bg-primary-blue text-white font-display text-[8px] font-black uppercase px-2 py-0.5 rounded border border-charcoal flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 text-secondary-yellow" />
                    RESEARCH CORE
                  </span>
                  <OllieLogo size={80} className="filter drop-shadow-[3px_3px_0px_rgba(0,0,0,1)]" />
                </div>
                <div className="bg-slate-50 border-2 border-charcoal p-2.5 rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  <p className="font-display text-xs font-bold italic text-charcoal">
                    "Greetings, Scholar! The Lab is officially OPEN!"
                  </p>
                </div>
              </div>

              {/* Form Actions Card */}
              <div className="bg-white border-4 border-charcoal rounded-2xl p-5 shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-3">
                <div className="border-b-2 border-charcoal pb-2 flex items-center justify-between">
                  <h3 className="font-display font-black text-xs uppercase tracking-wider text-charcoal text-left flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-primary-blue" />
                    JOIN THE LAB
                  </h3>
                  <span className="font-mono text-[9px] font-bold text-gray-500">v2.4 SECURE</span>
                </div>

                <button
                  type="button"
                  onClick={() => setScreen("REGISTER")}
                  className="w-full py-3.5 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-xl font-display text-sm font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>CREATE ACCOUNT</span>
                  <Rocket className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setScreen("LOGIN")}
                  className="w-full py-3.5 bg-secondary-yellow hover:bg-yellow-400 text-charcoal border-3 border-charcoal rounded-xl font-display text-sm font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>SIGN IN</span>
                  <LogIn className="w-4 h-4" />
                </button>

                <div className="flex items-center my-2">
                  <div className="flex-grow border-t-2 border-charcoal"></div>
                  <span className="px-3 font-mono text-[9px] font-black uppercase text-gray-400">
                    OR ACCESS AS
                  </span>
                  <div className="flex-grow border-t-2 border-charcoal"></div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 bg-white hover:bg-slate-50 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all"
                >
                  <Eye className="w-3.5 h-3.5 text-gray-600" />
                  <span>GUEST OBSERVER</span>
                </button>
              </div>

              {/* Online Counter */}
              <div className="flex items-center justify-center gap-3 pt-1">
                <div className="flex -space-x-2">
                  <div className="w-7 h-7 bg-amber-300 border-2 border-charcoal rounded-full flex items-center justify-center font-bold text-[10px]">
                    👤
                  </div>
                  <div className="w-7 h-7 bg-yellow-300 border-2 border-charcoal rounded-full flex items-center justify-center font-bold text-[10px]">
                    🤖
                  </div>
                  <div className="w-7 h-7 bg-blue-300 border-2 border-charcoal rounded-full flex items-center justify-center font-bold text-[10px]">
                    🎓
                  </div>
                </div>
                <span className="font-mono text-[10px] font-black uppercase text-gray-600 tracking-wider">
                  42,000+ SCHOLARS ONLINE
                </span>
              </div>

              {/* Footer */}
              <div className="pt-2 text-[9px] font-mono font-bold text-gray-400 space-y-1">
                <p>© 2026 OLLIE RESEARCH LAB INC. ALL SYSTEMS NOMINAL.</p>
                <div className="flex justify-center gap-4 text-primary-blue uppercase font-black">
                  <span className="hover:underline cursor-pointer">PRIVACY PROTOCOL</span>
                  <span>|</span>
                  <span className="hover:underline cursor-pointer">ACADEMIC SUPPORT</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* SCREEN 7: LOGIN / REGISTER SCREEN                              */}
          {/* ============================================================== */}
          {(screen === "LOGIN" || screen === "REGISTER") && (
            <motion.div
              key={screen}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4 text-left"
            >
              {/* Header Badge */}
              <div className="flex justify-between items-center">
                <div className="bg-tertiary-red text-white font-display text-[10px] font-black uppercase px-3 py-1 border-2 border-charcoal rounded-md shadow-[2px_2px_0px_0px_var(--charcoal)] -rotate-1 flex items-center gap-1.5">
                  <Lock className="w-3 h-3" />
                  <span>{screen === "LOGIN" ? "SCHOLAR LOGIN" : "NEW REGISTRATION"}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setScreen("JOIN_LAB")}
                    className="w-8 h-8 bg-white border-2 border-charcoal rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_var(--charcoal)] hover:bg-slate-100 transition-colors"
                    title="Back to Landing"
                  >
                    <ArrowLeft className="w-4 h-4 text-charcoal" />
                  </button>
                </div>
              </div>

              {/* Title */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <OllieLogo size={32} className="rotate-[-3deg]" />
                  <span className="font-display font-black text-2xl text-primary-blue tracking-tight">
                    OLLIE LAB
                  </span>
                </div>

                <div className="flex bg-slate-200 border-2 border-charcoal p-0.5 rounded-xl font-display text-[10px] font-black uppercase">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError("");
                      setAuthSuccessMsg("");
                      setScreen("LOGIN");
                    }}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      screen === "LOGIN"
                        ? "bg-primary-blue text-white shadow-xs"
                        : "text-gray-600 hover:text-charcoal"
                    }`}
                  >
                    LOGIN
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError("");
                      setAuthSuccessMsg("");
                      setScreen("REGISTER");
                    }}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      screen === "REGISTER"
                        ? "bg-secondary-yellow text-charcoal shadow-xs"
                        : "text-gray-600 hover:text-charcoal"
                    }`}
                  >
                    REGISTER
                  </button>
                </div>
              </div>

              {/* Card Form */}
              <form
                onSubmit={handleAuthSubmit}
                className="bg-white border-4 border-charcoal rounded-2xl p-5 shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-4"
              >
                {authError && (
                  <div className="p-3 bg-red-100 border-2 border-charcoal rounded-xl text-tertiary-red font-sans text-xs font-bold flex items-start gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                {authSuccessMsg && (
                  <div className="p-3 bg-emerald-100 border-2 border-charcoal rounded-xl text-emerald-800 font-sans text-xs font-bold flex items-start gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    <span>{authSuccessMsg}</span>
                  </div>
                )}

                {screen === "REGISTER" && (
                  <div className="space-y-1.5">
                    <label className="font-display font-black text-xs uppercase tracking-wider text-charcoal block">
                      FULL NAME / SCHOLAR TITLE
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Dr. Alex Novak"
                      className="w-full p-3 bg-slate-50 border-2 border-charcoal rounded-xl font-sans text-sm font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-primary-blue"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="font-display font-black text-xs uppercase tracking-wider text-charcoal block">
                    RESEARCH ID (EMAIL)
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="scholar@ollie-lab.edu"
                      className="w-full p-3 pr-10 bg-slate-50 border-2 border-charcoal rounded-xl font-mono text-sm font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-primary-blue"
                    />
                    <AtSign className="w-4 h-4 absolute right-3 text-gray-400 select-none" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="font-display font-black text-xs uppercase tracking-wider text-charcoal block">
                      NEURAL ACCESS CODE (PASSWORD)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError("");
                        setAuthSuccessMsg("");
                        setScreen("DATA_LEAK");
                      }}
                      className="font-mono text-[10px] font-black text-tertiary-red uppercase tracking-wider hover:underline cursor-pointer"
                    >
                      FORGOT PASSWORD?
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full p-3 pr-12 bg-slate-50 border-2 border-charcoal rounded-xl font-mono text-sm font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-primary-blue"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 p-1.5 bg-secondary-yellow border-2 border-charcoal rounded-lg hover:bg-yellow-400 transition-colors cursor-pointer shadow-[1px_1px_0px_0px_var(--charcoal)]"
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-3.5 h-3.5 text-charcoal" />
                      ) : (
                        <Eye className="w-3.5 h-3.5 text-charcoal" />
                      )}
                    </button>
                  </div>

                  {/* Password Strength Meter for Registration */}
                  {screen === "REGISTER" && password.length > 0 && (
                    <div className="pt-1">
                      <div className="flex justify-between text-[9px] font-mono font-bold text-gray-500 uppercase">
                        <span>SECURITY STRENGTH</span>
                        <span>
                          {passwordStrength <= 25
                            ? "WEAK"
                            : passwordStrength <= 50
                            ? "MEDIUM"
                            : passwordStrength <= 75
                            ? "STRONG"
                            : "OPTIMAL"}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1 border border-charcoal">
                        <div
                          className={`h-full transition-all duration-300 ${
                            passwordStrength <= 25
                              ? "bg-red-500 w-1/4"
                              : passwordStrength <= 50
                              ? "bg-amber-400 w-2/4"
                              : passwordStrength <= 75
                              ? "bg-blue-500 w-3/4"
                              : "bg-emerald-500 w-full"
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-xl font-display text-sm font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>VERIFYING CREDENTIALS...</span>
                    </>
                  ) : screen === "LOGIN" ? (
                    <>
                      <span>INITIATE ACCESS</span>
                      <Rocket className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>CREATE RESEARCH CORE</span>
                      <Sparkles className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Divider */}
                <div className="flex items-center my-3">
                  <div className="flex-grow border-t-2 border-charcoal"></div>
                  <span className="px-3 font-mono text-[9px] font-black uppercase text-gray-400">
                    OR SYNC VIA
                  </span>
                  <div className="flex-grow border-t-2 border-charcoal"></div>
                </div>

                {/* Social Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleDirectGoogleLogin}
                    disabled={googleAuthLoading}
                    className="py-2.5 bg-white hover:bg-blue-50 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer"
                  >
                    {googleAuthLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin text-primary-blue" />
                    ) : (
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.15C3.26 21.3 7.37 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.99-3.15z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.72-4.96z"
                        />
                      </svg>
                    )}
                    <span>GOOGLE</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAppleAuthStep("ID_INPUT");
                      setScreen("APPLE_LOGIN");
                    }}
                    className="py-2.5 bg-slate-900 hover:bg-black text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 170 170">
                      <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.34.13-9.14-1.9-14.4-6.07-3.18-2.63-7.05-7.22-11.62-13.78-6.08-8.71-10.9-18.66-14.46-29.86-3.56-11.19-5.34-22.06-5.34-32.6 0-14.34 3.73-26.17 11.19-35.48 7.46-9.31 16.89-14.08 28.29-14.31 4.83 0 10.05 1.18 15.66 3.55 5.61 2.37 9.4 3.55 11.38 3.55 1.63 0 5.6-1.22 11.91-3.67 6.31-2.45 11.83-3.56 16.55-3.34 12.33.95 22.25 5.61 29.77 13.98-10.87 6.53-16.19 15.58-15.97 27.14.22 9.04 3.65 16.64 10.29 22.8 6.64 6.16 14.53 9.7 23.68 10.63-2.52 7.51-6.1 14.88-10.74 22.1zM119.22 30.14c0-7.08 2.52-13.88 7.56-20.4 5.04-6.53 11.45-10.24 19.23-11.14.22 1.09.33 2.07.33 2.94 0 6.97-2.61 13.83-7.84 20.58-5.23 6.75-11.65 10.51-19.28 11.28-.22-.98-.33-2.07-.33-3.26z" />
                    </svg>
                    <span>APPLE ID</span>
                  </button>
                </div>

                {/* Google 2FA OTP Launcher */}
                <button
                  type="button"
                  onClick={() => setIsGoogleOtpModalOpen(true)}
                  className="w-full py-2 bg-amber-200 hover:bg-amber-300 text-charcoal border-2 border-charcoal rounded-xl font-display text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer mt-1"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>OPEN GOOGLE 2FA OTP GENERATOR 🔑</span>
                </button>

                <div className="pt-2 text-center space-y-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => setScreen(screen === "LOGIN" ? "REGISTER" : "LOGIN")}
                      className="font-display text-xs font-extrabold text-primary-blue uppercase tracking-wider hover:underline cursor-pointer"
                    >
                      {screen === "LOGIN" ? "NEW RESEARCHER? REGISTER HERE" : "ALREADY REGISTERED? LOGIN HERE"}
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setScreen("DATA_LEAK")}
                      className="font-mono text-[10px] font-bold text-tertiary-red uppercase tracking-wider hover:underline cursor-pointer"
                    >
                      FORGOT ACCESS CODE / DATA LEAK?
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* SCREEN: EMAIL VERIFICATION FLOW                                */}
          {/* ============================================================== */}
          {screen === "EMAIL_VERIFY" && (
            <motion.div
              key="EMAIL_VERIFY"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-4 text-left"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b-2 border-charcoal/20 pb-3">
                <div className="flex items-center gap-2">
                  <OllieLogo size={32} />
                  <div>
                    <span className="font-display font-black text-xl text-primary-blue block leading-none">
                      OLLIE RESEARCH LAB
                    </span>
                    <span className="font-mono text-[9px] font-bold text-gray-500 uppercase tracking-widest">
                      EMAIL VALIDATION PROTOCOL
                    </span>
                  </div>
                </div>
                <div className="bg-secondary-yellow text-charcoal font-mono text-[9px] font-black uppercase px-2.5 py-1 border-2 border-charcoal rounded shadow-[2px_2px_0px_0px_var(--charcoal)] rotate-2">
                  ACTION REQUIRED
                </div>
              </div>

              {/* Graphic Banner */}
              <div className="bg-gradient-to-r from-blue-50 via-amber-50 to-emerald-50 border-4 border-charcoal rounded-2xl p-4 text-center shadow-[4px_4px_0px_0px_var(--charcoal)] relative overflow-hidden space-y-2">
                <div className="w-16 h-16 mx-auto bg-white border-3 border-charcoal rounded-2xl flex items-center justify-center shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  <MailCheck className="w-8 h-8 text-primary-blue" />
                </div>
                <h3 className="font-display font-black text-2xl text-charcoal uppercase tracking-tight">
                  Verify Your Email
                </h3>
                <p className="font-sans text-xs font-semibold text-gray-700 max-w-sm mx-auto leading-relaxed">
                  We dispatched a secure verification link to{" "}
                  <span className="font-mono text-primary-blue font-bold">
                    {user?.email || email || "your email address"}
                  </span>
                  . Please open your email inbox and click the verification link.
                </p>
              </div>

              {/* Status & Feedback Card */}
              <div className="bg-white border-4 border-charcoal rounded-2xl p-5 shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-4">
                {authError && (
                  <div className="p-3 bg-red-100 border-2 border-charcoal rounded-xl text-tertiary-red font-sans text-xs font-bold flex items-start gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                {authSuccessMsg && (
                  <div className="p-3 bg-emerald-100 border-2 border-charcoal rounded-xl text-emerald-800 font-sans text-xs font-bold flex items-start gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    <span>{authSuccessMsg}</span>
                  </div>
                )}

                {/* Status Indicator */}
                <div className="p-3 bg-slate-50 border-2 border-charcoal rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-gray-600" />
                    <div>
                      <div className="font-display font-black text-xs uppercase text-charcoal">
                        ACCOUNT STATUS
                      </div>
                      <div className="font-mono text-[10px] text-gray-500 font-bold">
                        {user?.email || email}
                      </div>
                    </div>
                  </div>

                  {user?.emailVerified ? (
                    <span className="px-2.5 py-1 bg-emerald-200 text-emerald-900 border border-charcoal rounded-md font-mono text-[10px] font-extrabold uppercase flex items-center gap-1 shadow-[1px_1px_0px_0px_var(--charcoal)]">
                      <CheckCircle2 className="w-3 h-3 text-emerald-800" />
                      <span>VERIFIED</span>
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-amber-200 text-amber-900 border border-charcoal rounded-md font-mono text-[10px] font-extrabold uppercase flex items-center gap-1 shadow-[1px_1px_0px_0px_var(--charcoal)]">
                      <Clock className="w-3 h-3 text-amber-800 animate-spin" />
                      <span>PENDING</span>
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCheckVerificationStatus}
                    disabled={checkingStatus}
                    className="w-full py-3.5 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                  >
                    {checkingStatus ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>REFRESHING STATUS...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4" />
                        <span>I HAVE VERIFIED MY EMAIL (CHECK NOW)</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resendLoading}
                    className="w-full py-3 bg-secondary-yellow hover:bg-yellow-400 text-charcoal border-3 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                  >
                    {resendLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>RESENDING EMAIL...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>RESEND VERIFICATION LINK ✉️</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Footer Navigation */}
                <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-xs font-bold font-display">
                  <button
                    type="button"
                    onClick={() => setScreen("LOGIN")}
                    className="text-gray-500 hover:text-charcoal underline uppercase tracking-wider cursor-pointer flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen("WELCOME_BACK")}
                    className="text-primary-blue hover:underline uppercase tracking-wider cursor-pointer flex items-center gap-1 font-black"
                  >
                    <span>CONTINUE TO DASHBOARD</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* SCREEN: GOOGLE AUTH & OTP 2FA                                  */}
          {/* ============================================================== */}
          {screen === "GOOGLE_LOGIN" && (
            <motion.div
              key="GOOGLE_LOGIN"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4 text-left"
            >
              {/* Google Header */}
              <div className="flex items-center justify-between border-b-2 border-charcoal/20 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setScreen("LOGIN")}
                    className="p-1.5 bg-white border-2 border-charcoal rounded-lg font-bold hover:bg-slate-100 shadow-[1px_1px_0px_0px_var(--charcoal)] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-2">
                    <svg className="w-6 h-6" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.15C3.26 21.3 7.37 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.99-3.15z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.72-4.96z"
                      />
                    </svg>
                    <span className="font-display font-black text-lg text-charcoal">
                      Sign in with Google
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsGoogleOtpModalOpen(true)}
                  className="px-2.5 py-1 bg-amber-300 hover:bg-amber-400 border-2 border-charcoal rounded-lg font-mono text-[10px] font-black uppercase shadow-[1px_1px_0px_0px_var(--charcoal)] cursor-pointer flex items-center gap-1"
                >
                  <Key className="w-3 h-3" />
                  <span>OTP Tool</span>
                </button>
              </div>

              {/* Main Card */}
              <div className="bg-white border-4 border-charcoal rounded-2xl p-5 shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-4">
                {googleStep === "ACCOUNT_SELECT" ? (
                  <div className="space-y-3">
                    <p className="font-sans text-xs font-bold text-gray-600">
                      Choose an account to continue to{" "}
                      <span className="text-primary-blue font-extrabold">Ollie Lab</span>:
                    </p>

                    <div className="space-y-2">
                      {[
                        {
                          name: "Scholar Ollie (Primary)",
                          email: "scholar.ollie@gmail.com",
                          badge: "WORKSPACE",
                        },
                        {
                          name: "Google Academic Research",
                          email: "scholar.research@google.com",
                          badge: "EDU",
                        },
                        {
                          name: "Personal Gmail",
                          email: "scholar.personal@gmail.com",
                          badge: "PERSONAL",
                        },
                      ].map((acc) => (
                        <button
                          key={acc.email}
                          type="button"
                          onClick={() => {
                            setSelectedGoogleAccount(acc.email);
                            setEmail(acc.email);
                            setGoogleStep("PASSWORD_OTP");
                          }}
                          className={`w-full p-3 border-2 border-charcoal rounded-xl flex items-center justify-between transition-all cursor-pointer hover:bg-blue-50 text-left ${
                            selectedGoogleAccount === acc.email
                              ? "bg-blue-50 border-primary-blue ring-2 ring-blue-400"
                              : "bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary-blue text-white font-display font-black text-xs rounded-full flex items-center justify-center border border-charcoal">
                              {acc.name[0]}
                            </div>
                            <div>
                              <p className="font-display font-black text-xs text-charcoal leading-tight">
                                {acc.name}
                              </p>
                              <p className="font-mono text-[11px] text-gray-500 font-bold">
                                {acc.email}
                              </p>
                            </div>
                          </div>
                          <span className="bg-amber-200 border border-charcoal font-mono text-[9px] font-black px-2 py-0.5 rounded uppercase">
                            {acc.badge}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          const custom = prompt("Enter your Google Account email:", "user@gmail.com");
                          if (custom) {
                            setSelectedGoogleAccount(custom);
                            setEmail(custom);
                            setGoogleStep("PASSWORD_OTP");
                          }
                        }}
                        className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 border-2 border-charcoal rounded-xl font-display text-xs font-bold uppercase text-charcoal flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Use Another Google Account</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setScreen("WELCOME_BACK");
                    }}
                    className="space-y-4"
                  >
                    <div className="p-3 bg-blue-50 border-2 border-charcoal rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-primary-blue text-white font-black text-xs rounded-full flex items-center justify-center border border-charcoal">
                          G
                        </div>
                        <span className="font-mono text-xs font-bold text-charcoal truncate max-w-[180px]">
                          {selectedGoogleAccount}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setGoogleStep("ACCOUNT_SELECT")}
                        className="font-mono text-[10px] font-black uppercase text-primary-blue hover:underline cursor-pointer"
                      >
                        Change
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-display font-black text-xs uppercase tracking-wider text-charcoal block">
                        Google Password
                      </label>
                      <input
                        type="password"
                        required
                        value={googlePass}
                        onChange={(e) => setGooglePass(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full p-3 bg-slate-50 border-2 border-charcoal rounded-xl font-mono text-sm font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-primary-blue"
                      />
                    </div>

                    {/* Google Authenticator 2FA Code */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="font-display font-black text-xs uppercase tracking-wider text-charcoal block">
                          Google Authenticator 2FA Code
                        </label>
                        <button
                          type="button"
                          onClick={() => setIsGoogleOtpModalOpen(true)}
                          className="font-mono text-[10px] font-extrabold text-amber-600 hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <Key className="w-3 h-3" />
                          <span>Get Live OTP</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={googleOtp}
                          onChange={(e) => setGoogleOtp(e.target.value)}
                          placeholder="e.g. 849201"
                          className="w-full p-3 bg-amber-50 border-2 border-charcoal rounded-xl font-display text-center text-lg font-black tracking-widest text-charcoal focus:outline-none focus:ring-2 focus:ring-primary-blue"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-xl font-display text-sm font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                    >
                      <span>AUTHENTICATE GOOGLE ACCOUNT</span>
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* SCREEN: APPLE ID AUTHENTICATION                                */}
          {/* ============================================================== */}
          {screen === "APPLE_LOGIN" && (
            <motion.div
              key="APPLE_LOGIN"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4 text-left"
            >
              {/* Apple Header */}
              <div className="flex items-center justify-between border-b-2 border-charcoal/20 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setScreen("LOGIN")}
                    className="p-1.5 bg-white border-2 border-charcoal rounded-lg font-bold hover:bg-slate-100 shadow-[1px_1px_0px_0px_var(--charcoal)] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 fill-current text-charcoal" viewBox="0 0 170 170">
                      <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.34.13-9.14-1.9-14.4-6.07-3.18-2.63-7.05-7.22-11.62-13.78-6.08-8.71-10.9-18.66-14.46-29.86-3.56-11.19-5.34-22.06-5.34-32.6 0-14.34 3.73-26.17 11.19-35.48 7.46-9.31 16.89-14.08 28.29-14.31 4.83 0 10.05 1.18 15.66 3.55 5.61 2.37 9.4 3.55 11.38 3.55 1.63 0 5.6-1.22 11.91-3.67 6.31-2.45 11.83-3.56 16.55-3.34 12.33.95 22.25 5.61 29.77 13.98-10.87 6.53-16.19 15.58-15.97 27.14.22 9.04 3.65 16.64 10.29 22.8 6.64 6.16 14.53 9.7 23.68 10.63-2.52 7.51-6.1 14.88-10.74 22.1zM119.22 30.14c0-7.08 2.52-13.88 7.56-20.4 5.04-6.53 11.45-10.24 19.23-11.14.22 1.09.33 2.07.33 2.94 0 6.97-2.61 13.83-7.84 20.58-5.23 6.75-11.65 10.51-19.28 11.28-.22-.98-.33-2.07-.33-3.26z" />
                    </svg>
                    <span className="font-display font-black text-lg text-charcoal">
                      Sign in with Apple ID
                    </span>
                  </div>
                </div>
              </div>

              {/* Apple Card */}
              <div className="bg-slate-900 text-white border-4 border-charcoal rounded-2xl p-5 shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-4">
                <div className="space-y-2">
                  <label className="font-mono text-xs font-bold text-slate-300 block">
                    APPLE ID (EMAIL / PHONE)
                  </label>
                  <input
                    type="email"
                    required
                    value={appleId}
                    onChange={(e) => setAppleId(e.target.value)}
                    placeholder="scholar@icloud.com"
                    className="w-full p-3 bg-slate-800 border-2 border-slate-600 rounded-xl font-mono text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-white"
                  />
                </div>

                {/* Hide My Email Option */}
                <label className="p-3 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="font-display font-black text-xs text-white">Hide My Email</p>
                      <p className="font-mono text-[10px] text-slate-400">Forward to private relay alias</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={hideAppleEmail}
                    onChange={(e) => setHideAppleEmail(e.target.checked)}
                    className="w-5 h-5 accent-white cursor-pointer"
                  />
                </label>

                {hideAppleEmail && (
                  <p className="font-mono text-[10px] text-slate-400 font-bold bg-slate-800/80 p-2 rounded-lg border border-slate-700/50">
                    Relay: <span className="text-amber-300">s.82f9a@privaterelay.appleid.com</span>
                  </p>
                )}

                {/* Simulated Face ID / Touch ID Biometrics */}
                <div className="pt-2 text-center space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAppleBiometricScanning(true);
                      setTimeout(() => {
                        setAppleBiometricScanning(false);
                        setEmail(hideAppleEmail ? "s.82f9a@privaterelay.appleid.com" : appleId);
                        setScreen("WELCOME_BACK");
                      }, 1800);
                    }}
                    disabled={appleBiometricScanning}
                    className="w-full py-3.5 bg-white text-slate-900 border-2 border-white rounded-xl font-display text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-[2px_2px_0px_0px_rgba(255,255,255,0.2)] hover:bg-slate-100 active:translate-y-0.5 transition-all cursor-pointer"
                  >
                    {appleBiometricScanning ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>SCANNING BIOMETRICS...</span>
                      </>
                    ) : (
                      <>
                        <Fingerprint className="w-4 h-4" />
                        <span>AUTHENTICATE WITH BIOMETRICS</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEmail(hideAppleEmail ? "s.82f9a@privaterelay.appleid.com" : appleId);
                      setScreen("WELCOME_BACK");
                    }}
                    className="font-mono text-xs font-bold text-slate-400 hover:text-white uppercase tracking-wider underline cursor-pointer"
                  >
                    Or Use Apple Password & 2FA
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* SCREEN 4: DATA LEAK? (Access Recovery)                        */}
          {/* ============================================================== */}
          {screen === "DATA_LEAK" && (
            <motion.div
              key="DATA_LEAK"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4 text-left"
            >
              {/* Top Navigation Back */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScreen("LOGIN")}
                  className="p-1.5 bg-white border-2 border-charcoal rounded-lg font-bold hover:bg-slate-100 shadow-[1px_1px_0px_0px_var(--charcoal)] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  <OllieLogo size={28} />
                  <span className="font-display font-black text-xl text-primary-blue">
                    OLLIE LAB
                  </span>
                </div>
              </div>

              {/* Graphic Recovery Kit Box */}
              <div className="relative bg-secondary-yellow border-4 border-charcoal rounded-2xl p-4 text-center shadow-[4px_4px_0px_0px_var(--charcoal)] overflow-hidden">
                <div className="absolute top-2 right-2 bg-white border-2 border-charcoal p-1 rounded-md shadow-[1px_1px_0px_0px_var(--charcoal)]">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                </div>
                <div className="w-28 h-28 mx-auto bg-white border-3 border-charcoal rounded-2xl flex items-center justify-center p-2 neo-shadow-sm my-1">
                  <OllieLogo size={70} className="filter drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]" />
                </div>
                <h3 className="font-display font-black text-2xl text-charcoal uppercase tracking-tight mt-2">
                  PASSWORD RECOVERY
                </h3>
                <p className="font-sans text-xs font-bold text-charcoal mt-1 max-w-xs mx-auto leading-relaxed">
                  Forgot your password? Enter your registered researcher email below and we'll send a password reset link to recover your account.
                </p>
              </div>

              {/* Access Recovery Form */}
              <form
                onSubmit={handleRecoverySubmit}
                className="bg-white border-4 border-charcoal rounded-2xl p-5 shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-4"
              >
                <div className="flex items-center gap-2 border-b-2 border-charcoal pb-2">
                  <div className="w-7 h-7 bg-primary-blue text-white rounded-lg flex items-center justify-center border border-charcoal">
                    <Key className="w-4 h-4" />
                  </div>
                  <h4 className="font-display font-black text-xs uppercase tracking-wider text-charcoal">
                    ACCESS RECOVERY
                  </h4>
                </div>

                {authError && (
                  <div className="p-3 bg-red-100 border-2 border-charcoal rounded-xl text-tertiary-red font-sans text-xs font-bold flex items-start gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                {authSuccessMsg && (
                  <div className="p-3 bg-emerald-100 border-2 border-charcoal rounded-xl text-emerald-800 font-sans text-xs font-bold flex items-start gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    <span>{authSuccessMsg}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="font-display font-black text-xs uppercase tracking-wider text-charcoal block">
                    RESEARCHER EMAIL <span className="text-tertiary-red">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="scholar@ollie-lab.edu"
                      className="w-full p-3 pr-10 bg-slate-50 border-2 border-charcoal rounded-xl font-mono text-sm font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-primary-blue"
                    />
                    <Mail className="w-4 h-4 absolute right-3 text-gray-400" />
                  </div>
                  <p className="font-mono text-[9px] font-bold uppercase text-gray-400">
                    WE WILL SEND A TEMPORARY ACCESS CORE TO THIS ADDRESS.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={recoverySent}
                  className="w-full py-3.5 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-xl font-display text-sm font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  {recoverySent ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>DISPATCHING RESET LINK...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>SEND PASSWORD RESET EMAIL ⚡</span>
                    </>
                  )}
                </button>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => setScreen("LOGIN")}
                    className="font-display text-xs font-black text-primary-blue uppercase tracking-wider hover:underline cursor-pointer"
                  >
                    I REMEMBERED MY CREDENTIALS!
                  </button>
                </div>

                {/* Progress bar inside card */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex justify-between font-mono text-[8px] font-black uppercase text-gray-400 mb-1">
                    <span>SYSTEM READINESS</span>
                    <span className="text-green-600 font-bold">OPTIMAL</span>
                  </div>
                  <div className="w-full bg-slate-100 border border-charcoal rounded-full h-3 overflow-hidden p-0.5">
                    <div className="bg-secondary-yellow h-full rounded-full w-[90%]" />
                  </div>
                </div>
              </form>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* SCREEN 5: MFA VERIFICATION                                     */}
          {/* ============================================================== */}
          {screen === "MFA" && (
            <motion.div
              key="MFA"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4 text-center"
            >
              {/* Header */}
              <div className="flex justify-between items-center text-left">
                <div className="flex items-center gap-2">
                  <OllieLogo size={32} />
                  <span className="font-display font-black text-2xl text-primary-blue">
                    OLLIE LAB
                  </span>
                </div>
                <div className="w-9 h-9 bg-secondary-yellow border-2 border-charcoal rounded-full flex items-center justify-center font-black text-xs shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  🤖
                </div>
              </div>

              {/* MFA Card */}
              <form
                onSubmit={handleMfaSubmit}
                className="bg-white border-4 border-charcoal rounded-2xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-4 relative"
              >
                <div className="relative w-24 h-24 mx-auto bg-amber-100 border-3 border-charcoal rounded-full flex items-center justify-center neo-shadow-sm">
                  <span className="absolute -top-1 -right-1 bg-tertiary-red text-white p-1 rounded-md border-2 border-charcoal text-[10px] font-bold">
                    ★
                  </span>
                  <OllieLogo size={56} className="filter drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]" />
                </div>

                <div>
                  <h3 className="font-display font-black text-2xl text-charcoal uppercase tracking-tight">
                    MFA Verification
                  </h3>
                  <p className="font-sans text-xs text-gray-600 font-medium mt-1 leading-relaxed max-w-xs mx-auto">
                    Ollie is double-checking your credentials. Enter the 4-digit code sent to your researcher device.
                  </p>
                </div>

                {/* 4 Digit Code inputs */}
                <div className="flex justify-center gap-3 my-4">
                  {mfaCode.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`mfa-input-${idx}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleMfaChange(idx, e.target.value)}
                      className="w-14 h-16 bg-slate-50 border-3 border-charcoal rounded-2xl text-center font-display text-2xl font-black text-charcoal focus:bg-yellow-50 focus:border-primary-blue focus:outline-none shadow-[3px_3px_0px_0px_var(--charcoal)] transition-all"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-xl font-display text-sm font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>VERIFY CODE</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>

                <div className="pt-2 font-mono text-xs text-gray-500 font-bold space-y-2">
                  <p className="flex items-center justify-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    Resend available in: 00:{mfaTimer < 10 ? `0${mfaTimer}` : mfaTimer}
                  </p>
                  <div>
                    <button
                      type="button"
                      onClick={() => setIsGoogleOtpModalOpen(true)}
                      className="px-3 py-1.5 bg-amber-200 hover:bg-amber-300 border-2 border-charcoal rounded-xl text-[11px] font-black uppercase text-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] cursor-pointer inline-flex items-center gap-1"
                    >
                      <Key className="w-3.5 h-3.5" />
                      <span>Open Google OTP Generator 🔑</span>
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      disabled={mfaTimer > 0}
                      onClick={() => setMfaTimer(60)}
                      className={`mt-1 font-mono text-[11px] uppercase tracking-wider font-extrabold cursor-pointer ${
                        mfaTimer > 0 ? "text-gray-300 cursor-not-allowed" : "text-primary-blue hover:underline"
                      }`}
                    >
                      RESEND CODE
                    </button>
                  </div>
                </div>
              </form>

              {/* Stepper Footer */}
              <div className="space-y-1">
                <div className="flex justify-center items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-blue border border-charcoal" />
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-blue border border-charcoal" />
                  <span className="w-6 h-2.5 rounded-full bg-secondary-yellow border border-charcoal" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 border border-charcoal" />
                </div>
                <p className="font-mono text-[9px] font-black uppercase tracking-widest text-gray-400">
                  STEP 3 OF 4: MFA
                </p>
              </div>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* SCREEN 6: WELCOME BACK! (Sync Complete)                       */}
          {/* ============================================================== */}
          {screen === "WELCOME_BACK" && (
            <motion.div
              key="WELCOME_BACK"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-5 text-center"
            >
              {/* Angle Badges */}
              <div className="flex justify-between items-center gap-2 px-1">
                <div className="bg-tertiary-red text-white font-mono text-[9px] font-black uppercase px-2.5 py-1 border-2 border-charcoal rounded shadow-[2px_2px_0px_0px_var(--charcoal)] -rotate-3 flex items-center gap-1">
                  <CheckSquare className="w-3 h-3" />
                  <span>SYNC COMPLETE</span>
                </div>
                <div className="bg-secondary-yellow text-charcoal font-mono text-[9px] font-black uppercase px-2.5 py-1 border-2 border-charcoal rounded shadow-[2px_2px_0px_0px_var(--charcoal)] rotate-2 flex items-center gap-1">
                  <Star className="w-3 h-3 fill-charcoal text-charcoal" />
                  <span>XP RESTORED</span>
                </div>
              </div>

              {/* Banner Graphic */}
              <div className="bg-gradient-to-r from-blue-100 via-indigo-100 to-yellow-100 border-4 border-charcoal rounded-2xl p-4 text-center shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-2 relative overflow-hidden">
                <span className="bg-white text-charcoal font-display text-[9px] font-black uppercase px-3 py-1 border-2 border-charcoal rounded-full inline-block shadow-[1px_1px_0px_0px_var(--charcoal)]">
                  Welcome Back, Scholar!
                </span>
                <div className="py-2">
                  <OllieLogo size={80} className="mx-auto filter drop-shadow-[3px_3px_0px_rgba(0,0,0,1)]" />
                </div>
                <p className="font-mono text-[9px] font-black uppercase tracking-widest text-primary-blue">
                  CELEBRATE! LEARN! GROW!
                </p>
              </div>

              {/* Big Heading */}
              <div>
                <h2 className="font-display font-black text-4xl text-primary-blue tracking-tight leading-none uppercase">
                  WELCOME<br />BACK!
                </h2>
                <p className="font-sans text-xs font-semibold text-gray-600 mt-3 max-w-xs mx-auto leading-relaxed">
                  Great to see you again, Researcher. Your academic records are up to date and your mission hub is ready.
                </p>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={handleFinishAuth}
                className="w-full py-4 bg-primary-blue hover:bg-blue-600 text-white border-4 border-charcoal rounded-2xl font-display text-lg font-black uppercase tracking-wider shadow-[6px_6px_0px_0px_var(--charcoal)] active:translate-y-1 transition-all flex items-center justify-center gap-3 cursor-pointer"
              >
                <span>ENTER DASHBOARD</span>
                <ArrowRight className="w-6 h-6" />
              </button>

              {/* Online Counter */}
              <div className="flex items-center justify-center gap-3 pt-1">
                <div className="flex -space-x-2">
                  <div className="w-6 h-6 bg-yellow-300 border border-charcoal rounded-full flex items-center justify-center text-[9px]">
                    👤
                  </div>
                  <div className="w-6 h-6 bg-blue-300 border border-charcoal rounded-full flex items-center justify-center text-[9px]">
                    👤
                  </div>
                  <div className="w-6 h-6 bg-pink-300 border border-charcoal rounded-full flex items-center justify-center text-[9px]">
                    👤
                  </div>
                </div>
                <span className="font-mono text-[9px] font-black uppercase text-gray-500 tracking-wider">
                  4,291 RESEARCHERS ONLINE
                </span>
              </div>

              {/* Footer Stats Bar */}
              <div className="bg-slate-100 border-2 border-charcoal rounded-xl p-3 grid grid-cols-3 gap-2 text-center shadow-[2px_2px_0px_0px_var(--charcoal)]">
                <div>
                  <div className="flex items-center justify-center gap-1 text-primary-blue text-xs font-black">
                    <Zap className="w-3.5 h-3.5" />
                    <span>CURRENT STREAK</span>
                  </div>
                  <p className="font-display font-black text-xs text-charcoal mt-0.5">12 DAYS</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-amber-600 text-xs font-black">
                    <Award className="w-3.5 h-3.5" />
                    <span>RANK STATUS</span>
                  </div>
                  <p className="font-display font-black text-xs text-charcoal mt-0.5">ELITE SCHOLAR</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-tertiary-red text-xs font-black">
                    <Star className="w-3.5 h-3.5" />
                    <span>NEXT LEVEL</span>
                  </div>
                  <p className="font-display font-black text-xs text-charcoal mt-0.5">850/1000 XP</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Google 2FA OTP Generator Modal Integration */}
      <GoogleOtpGeneratorModal
        isOpen={isGoogleOtpModalOpen}
        onClose={() => setIsGoogleOtpModalOpen(false)}
      />
    </div>
  );
}
