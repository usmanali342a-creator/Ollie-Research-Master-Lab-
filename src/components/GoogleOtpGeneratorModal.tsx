import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  KeyRound, 
  Copy, 
  Check, 
  RefreshCw, 
  ShieldCheck, 
  QrCode, 
  Plus, 
  Smartphone, 
  X, 
  Sparkles, 
  CheckCircle2, 
  Lock,
  ArrowRight
} from "lucide-react";
import OllieLogo from "./OllieLogo";

export interface GoogleAccountOtp {
  id: string;
  accountName: string;
  email: string;
  secretKey: string;
  code: string;
  period: number; // 30s
}

interface GoogleOtpGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCode?: (code: string, email: string) => void;
}

const INITIAL_ACCOUNTS: GoogleAccountOtp[] = [
  {
    id: "goog-1",
    accountName: "Ollie Lab Google Workspace",
    email: "scholar.ollie@gmail.com",
    secretKey: "OLLIE2FAGOOGLEKEY99",
    code: "849201",
    period: 30,
  },
  {
    id: "goog-2",
    accountName: "Google Academic Research",
    email: "scholar.research@google.com",
    secretKey: "ACADEMICOAUTHKEY882",
    code: "391048",
    period: 30,
  },
  {
    id: "goog-3",
    accountName: "Personal Gmail Account",
    email: "scholar.personal@gmail.com",
    secretKey: "PERSONALGMAILKEY77",
    code: "612845",
    period: 30,
  },
];

// Helper to generate realistic random 6-digit OTP code
function generateOtpCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export default function GoogleOtpGeneratorModal({
  isOpen,
  onClose,
  onSelectCode,
}: GoogleOtpGeneratorModalProps) {
  const [accounts, setAccounts] = useState<GoogleAccountOtp[]>(INITIAL_ACCOUNTS);
  const [activeAccountIndex, setActiveAccountIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  
  // Verification Tester State
  const [verifyInput, setVerifyInput] = useState("");
  const [verifyResult, setVerifyResult] = useState<"IDLE" | "SUCCESS" | "FAIL">("IDLE");

  // Add Account Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");

  // Countdown timer effect
  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Regenerate codes for all accounts
          setAccounts((prevAccs) =>
            prevAccs.map((acc) => ({
              ...acc,
              code: generateOtpCode(),
            }))
          );
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const currentAccount = accounts[activeAccountIndex] || accounts[0];

  const handleCopyCode = (acc: GoogleAccountOtp) => {
    navigator.clipboard.writeText(acc.code);
    setCopiedId(acc.id);
    if (onSelectCode) {
      onSelectCode(acc.code, acc.email);
    }
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleManualRefresh = () => {
    setAccounts((prev) =>
      prev.map((acc) => ({
        ...acc,
        code: generateOtpCode(),
      }))
    );
    setTimeLeft(30);
    setVerifyResult("IDLE");
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyInput.trim() === currentAccount.code) {
      setVerifyResult("SUCCESS");
    } else {
      setVerifyResult("FAIL");
    }
  };

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;

    const newAcc: GoogleAccountOtp = {
      id: `goog-${Date.now()}`,
      accountName: newName.trim() || "Google Account",
      email: newEmail.trim(),
      secretKey: `GOOGLEKEY${Math.floor(Math.random() * 8999 + 1000)}`,
      code: generateOtpCode(),
      period: 30,
    };

    setAccounts((prev) => [...prev, newAcc]);
    setActiveAccountIndex(accounts.length);
    setNewEmail("");
    setNewName("");
    setShowAddForm(false);
  };

  const progressPercent = (timeLeft / 30) * 100;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-3 sm:p-6 bg-charcoal/70 backdrop-blur-md animate-fade-in font-sans">
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 15 }}
        className="relative w-full max-w-xl bg-white border-4 border-charcoal rounded-3xl p-5 sm:p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-charcoal overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-4 border-b-4 border-charcoal gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-amber-300 border-3 border-charcoal rounded-2xl flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] shrink-0">
              <KeyRound className="w-6 h-6 text-charcoal" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-black text-lg sm:text-xl uppercase tracking-tight text-charcoal">
                  Google Account OTP Generator
                </h2>
                <span className="bg-blue-100 border-2 border-charcoal text-primary-blue text-[10px] font-mono font-black px-2 py-0.5 rounded-full uppercase">
                  2FA AUTH
                </span>
              </div>
              <p className="font-mono text-xs font-bold text-gray-500">
                Time-based One-Time Password (TOTP) Authenticator
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 bg-slate-100 hover:bg-slate-200 border-2 border-charcoal rounded-xl transition-colors cursor-pointer text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            title="Close OTP Generator"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="py-5 space-y-5 overflow-y-auto flex-1">
          {/* Account Switcher Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 p-2 border-3 border-charcoal rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex flex-wrap items-center gap-1.5 flex-1">
              {accounts.map((acc, idx) => (
                <button
                  key={acc.id}
                  onClick={() => {
                    setActiveAccountIndex(idx);
                    setVerifyResult("IDLE");
                    setVerifyInput("");
                  }}
                  className={`px-3 py-1.5 rounded-xl font-display text-xs font-black uppercase tracking-tight transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeAccountIndex === idx
                      ? "bg-primary-blue text-white border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      : "bg-white text-gray-700 hover:bg-slate-200 border border-charcoal/20"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{acc.email.split("@")[0]}</span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-2.5 py-1.5 bg-amber-300 hover:bg-amber-400 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-bold uppercase flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer shrink-0"
              title="Add New Google Account"
            >
              <Plus className="w-4 h-4" />
              <span>Add Account</span>
            </button>
          </div>

          {/* Add Account Modal Form */}
          {showAddForm && (
            <form onSubmit={handleAddAccount} className="p-4 bg-amber-50 border-3 border-charcoal rounded-2xl space-y-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <h4 className="font-display font-black text-xs uppercase text-charcoal">
                Connect New Google Account TOTP Key
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  placeholder="scholar@gmail.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="p-2.5 bg-white border-2 border-charcoal rounded-xl font-mono text-xs font-bold text-charcoal focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Account Label (e.g. Work Gmail)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="p-2.5 bg-white border-2 border-charcoal rounded-xl font-mono text-xs font-bold text-charcoal focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 bg-white border-2 border-charcoal rounded-xl font-display text-xs font-bold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-primary-blue text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                >
                  Save Account
                </button>
              </div>
            </form>
          )}

          {/* Main Display Box for Active Account OTP */}
          <div className="p-6 bg-gradient-to-br from-blue-50 via-indigo-50 to-amber-50 border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden space-y-4">
            {/* Account Details Header */}
            <div className="flex items-center justify-between border-b-2 border-charcoal/20 pb-3">
              <div>
                <span className="font-mono text-[10px] font-black uppercase text-gray-500 block">
                  Google Account
                </span>
                <h3 className="font-display font-black text-lg text-charcoal">
                  {currentAccount.accountName}
                </h3>
                <p className="font-mono text-xs font-bold text-primary-blue">
                  {currentAccount.email}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleManualRefresh}
                  className="p-2 bg-white hover:bg-slate-100 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer text-charcoal"
                  title="Force refresh OTP code"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setShowQr(!showQr)}
                  className={`p-2 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer ${
                    showQr ? "bg-amber-300 text-charcoal" : "bg-white hover:bg-slate-100 text-charcoal"
                  }`}
                  title="Toggle QR Code view"
                >
                  <QrCode className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Huge OTP Code Box */}
            <div className="text-center py-2 relative">
              <div className="flex items-center justify-center gap-2 sm:gap-3 my-2">
                {currentAccount.code.split("").map((digit, i) => (
                  <div
                    key={i}
                    className="w-10 sm:w-12 h-14 sm:h-16 bg-white border-3 border-charcoal rounded-2xl flex items-center justify-center font-display text-2xl sm:text-3xl font-black text-charcoal neo-shadow-sm"
                  >
                    {digit}
                  </div>
                ))}
              </div>

              {/* Progress Bar Clock */}
              <div className="w-full max-w-xs mx-auto mt-4 space-y-1">
                <div className="flex items-center justify-between font-mono text-[10px] font-black text-gray-500 uppercase">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Code Auto-Refreshes
                  </span>
                  <span className="text-primary-blue font-bold">{timeLeft}s remaining</span>
                </div>
                <div className="w-full bg-slate-200 border-2 border-charcoal rounded-full h-3 overflow-hidden p-0.5">
                  <motion.div
                    className="bg-amber-400 h-full rounded-full"
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ ease: "linear", duration: 1 }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Copy Action */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => handleCopyCode(currentAccount)}
                className="w-full sm:w-auto px-6 py-3 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-2xl font-display text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all cursor-pointer"
              >
                {copiedId === currentAccount.id ? (
                  <>
                    <Check className="w-4 h-4 text-amber-300" />
                    <span>Copied Code to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy 6-Digit OTP Code</span>
                  </>
                )}
              </button>
            </div>

            {/* QR Code Visual Modal Box if toggled */}
            {showQr && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 bg-white border-3 border-charcoal rounded-2xl text-center space-y-3 neo-shadow-sm"
              >
                <span className="font-mono text-xs font-black uppercase text-charcoal block">
                  Scan with Google Authenticator App
                </span>
                <div className="w-36 h-36 mx-auto bg-slate-900 border-4 border-charcoal p-2 rounded-2xl flex items-center justify-center relative">
                  {/* Styled QR pattern representation */}
                  <div className="w-full h-full bg-white border-2 border-charcoal p-2 grid grid-cols-5 gap-1">
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-amber-400 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-blue-500 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-blue-500 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-amber-400 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-blue-500 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-amber-400 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-amber-400 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-blue-500 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-amber-400 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-blue-500 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                    <div className="bg-amber-400 rounded-xs"></div>
                    <div className="bg-charcoal rounded-xs"></div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-9 h-9 bg-amber-300 border-2 border-charcoal rounded-xl flex items-center justify-center neo-shadow-sm">
                      <OllieLogo size={24} />
                    </div>
                  </div>
                </div>
                <div className="text-[10px] font-mono font-bold text-gray-500">
                  Secret Key:{" "}
                  <button
                    onClick={() => setShowSecret(!showSecret)}
                    className="text-primary-blue underline font-bold cursor-pointer"
                  >
                    {showSecret ? currentAccount.secretKey : "••••••••••••••••"}
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Verification Tester Box */}
          <form
            onSubmit={handleVerify}
            className="p-4 bg-slate-50 border-3 border-charcoal rounded-2xl space-y-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
          >
            <div className="flex items-center justify-between">
              <span className="font-display font-black text-xs uppercase text-charcoal flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-primary-blue" />
                Live 2FA Code Verification Test
              </span>
              <span className="font-mono text-[10px] text-gray-400 font-bold">
                Check code validity
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={6}
                value={verifyInput}
                onChange={(e) => {
                  setVerifyInput(e.target.value);
                  setVerifyResult("IDLE");
                }}
                placeholder="Enter 6-digit code"
                className="flex-1 p-3 bg-white border-2 border-charcoal rounded-xl font-display text-center font-black text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-primary-blue"
              />

              <button
                type="submit"
                className="px-5 py-3 bg-amber-300 hover:bg-amber-400 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all cursor-pointer"
              >
                Verify
              </button>
            </div>

            {verifyResult === "SUCCESS" && (
              <div className="p-2.5 bg-emerald-100 border-2 border-charcoal rounded-xl font-mono text-xs font-bold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>2FA OTP Code Verified Successfully! Google Account authenticated.</span>
              </div>
            )}

            {verifyResult === "FAIL" && (
              <div className="p-2.5 bg-red-100 border-2 border-charcoal rounded-xl font-mono text-xs font-bold text-red-900 flex items-center gap-2">
                <X className="w-4 h-4 text-red-600 shrink-0" />
                <span>Code mismatch or expired! Please check the 6-digit generator above.</span>
              </div>
            )}
          </form>
        </div>

        {/* Modal Footer Controls */}
        <div className="pt-4 border-t-3 border-charcoal flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 -mx-5 -mb-5 p-4 rounded-b-3xl">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-gray-600">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Ollie Google 2FA Engine v2.4</span>
          </div>

          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-charcoal hover:bg-slate-800 text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider cursor-pointer"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
