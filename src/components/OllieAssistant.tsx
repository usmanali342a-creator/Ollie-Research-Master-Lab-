import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  X,
  MessageSquare,
  Bot,
  Info,
  ChevronRight,
  Command
} from "lucide-react";
import OllieLogo from "./OllieLogo";

import { ChatMessage } from "../types";

export default function OllieAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "voice">("chat");

  // Chat states
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "ollie-init-1",
      role: "model",
      text: "Hi! I'm Ollie, your digital scholarly companion. How can I help you accelerate your research today? Try chatting with me, or head over to the Voice tab for a voice-activated discussion!",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Voice states
  const [voiceStatus, setVoiceStatus] = useState<
    "idle" | "listening" | "thinking" | "speaking"
  >("idle");
  const [voiceText, setVoiceText] = useState("");
  const [ollieSpeechReply, setOllieSpeechReply] = useState("");
  const [speechMuted, setSpeechMuted] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Recognition and Synthesis References
  const recognitionRef = useRef<any>(null);
  const synthesisUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Listen for global open event
  useEffect(() => {
    const handleOpenEvent = () => setIsOpen(true);
    window.addEventListener("open-ollie-assistant", handleOpenEvent);
    return () => window.removeEventListener("open-ollie-assistant", handleOpenEvent);
  }, []);

  // Scroll chat tab to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  // Check Web Speech API Support on Mount
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }
  }, []);

  // Cleanup synthesis on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Handle Quick Chat Send
  const handleSendChat = async (textToSubmit?: string) => {
    const query = (textToSubmit || chatInput).trim();
    if (!query) return;

    if (!textToSubmit) {
      setChatInput("");
    }

    const userMsg: ChatMessage = {
      id: `assistant-user-${Date.now()}`,
      role: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    try {
      // Map prior assistant turns for context
      const serverHistory = chatMessages.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          history: serverHistory,
          useSearchGrounding: true,
          modelMode: "flash",
        }),
      });

      const data = await response.json();
      const replyText = data.text || "I've analyzed your query in the Research Lab!";

      const modelMsg: ChatMessage = {
        id: `assistant-model-${Date.now()}`,
        role: "model",
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        groundingSources: data.groundingSources,
        searchQueries: data.searchQueries,
      };

      setChatMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      console.error(err);
      const errMsg = "I'm currently in local assistance mode! How else can I help your research today?";
      setChatMessages((prev) => [
        ...prev,
        {
          id: `assistant-err-${Date.now()}`,
          role: "model",
          text: errMsg,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Start Voice Listening (Web Speech API)
  const startListening = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel(); // Stop talking if currently speaking
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Fallback for unsupported browsers
      setVoiceStatus("listening");
      setVoiceText("Listening (Simulated Speech Intake)...");
      setTimeout(() => {
        setVoiceText("What are the core research trends of neuroscience in 2026?");
        setVoiceStatus("thinking");
        setTimeout(() => {
          handleVoiceSubmit("What are the core research trends of neuroscience in 2026?");
        }, 1200);
      }, 2500);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setVoiceStatus("listening");
        setVoiceText("Ollie is listening to you... speak now!");
        setOllieSpeechReply("");
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setVoiceText(transcript);
        setVoiceStatus("thinking");
        handleVoiceSubmit(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        if (event.error === "not-allowed") {
          setVoiceText("Microphone permission was denied. Try typing in Chat tab!");
        } else {
          setVoiceText("I couldn't catch that. Please tap speak and try again!");
        }
        setVoiceStatus("idle");
      };

      recognition.onend = () => {
        // Recognition completed
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error(e);
      setVoiceStatus("idle");
      setVoiceText("Error starting microphone session.");
    }
  };

  // Stop Listening manual
  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setVoiceStatus("idle");
  };

  // Submit Voice Input to Gemini and speak answer
  const handleVoiceSubmit = async (queryText: string) => {
    try {
      const lower = queryText.toLowerCase().trim();
      if (
        lower.includes("show commands") ||
        lower.includes("ollie commands") ||
        lower.includes("voice commands") ||
        lower.includes("voice cheat sheet") ||
        lower.includes("help commands") ||
        lower.includes("command directory") ||
        lower.includes("cheat sheet")
      ) {
        const cmdReply = "Opening the Ollie Voice Command Directory cheat sheet!";
        setOllieSpeechReply(cmdReply);
        setVoiceStatus("speaking");
        window.dispatchEvent(new CustomEvent("open-ollie-commands"));

        if (window.speechSynthesis && !speechMuted) {
          const utterance = new SpeechSynthesisUtterance(cmdReply);
          utterance.onend = () => setVoiceStatus("idle");
          utterance.onerror = () => setVoiceStatus("idle");
          synthesisUtteranceRef.current = utterance;
          window.speechSynthesis.speak(utterance);
        } else {
          setTimeout(() => setVoiceStatus("idle"), 3000);
        }
        return;
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `${queryText} (Provide a highly friendly, conversational and concise answer suitable for text-to-speech output. Max 2-3 short sentences.)`,
          history: [],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Voice consult failed.");
      }

      const reply = data.text;
      setOllieSpeechReply(reply);
      setVoiceStatus("speaking");

      // Text-to-Speech Output
      if (window.speechSynthesis && !speechMuted) {
        const utterance = new SpeechSynthesisUtterance(reply);
        utterance.onend = () => {
          setVoiceStatus("idle");
        };
        utterance.onerror = () => {
          setVoiceStatus("idle");
        };
        synthesisUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      } else {
        // Fallback if muted or unsupported
        setTimeout(() => {
          setVoiceStatus("idle");
        }, 4000);
      }
    } catch (e) {
      console.error(e);
      setOllieSpeechReply("Sorry, I could not complete the voice synthesis request.");
      setVoiceStatus("idle");
    }
  };

  // Preset Chips
  const quickChips = [
    { label: "Outline Thesis", query: "Can you suggest a professional outline for a research thesis on artificial general intelligence?" },
    { label: "Active Trends", query: "What are the most active trends in cognitive neuroscience in 2026?" },
    { label: "Write Intro", query: "Draft a modern introductory paragraph for a scholarly paper discussing tech ethics in deep learning." },
  ];

  return (
    <>
      {/* Floating Trigger Button - Bottom Right */}
      <div className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-[120]">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="relative group flex items-center justify-center cursor-pointer select-none"
          title="Open Ollie AI Scholar Assistant"
        >
          {/* Main Floating Round Button */}
          <div className="w-16 h-16 rounded-full border-4 border-charcoal bg-white flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:scale-108 active:scale-95 transition-all relative">
            {isOpen ? (
              <span className="material-symbols-outlined text-charcoal font-black text-2xl">
                close
              </span>
            ) : (
              <>
                <OllieLogo size={38} />
                {/* AI Badge Pill */}
                <span className="absolute -top-1 -right-1 bg-tertiary-red text-white font-mono text-[9px] font-black px-1.5 py-0.5 rounded-full border-2 border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] animate-bounce">
                  AI
                </span>
              </>
            )}

            {/* Pulsing ring effect */}
            {!isOpen && (
              <span className="absolute -inset-1.5 rounded-full bg-emerald-400/30 animate-ping -z-10" />
            )}
            {isOpen && (
              <span className="absolute -inset-1.5 rounded-full bg-primary-blue/30 animate-pulse -z-10" />
            )}
          </div>

          {/* Prompt Label Tag floating to the left */}
          {!isOpen && (
            <span className="absolute right-20 bg-charcoal text-white border-2 border-white text-[11px] font-display font-black uppercase tracking-wider px-3.5 py-1.5 rounded-xl whitespace-nowrap shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] group-hover:scale-105 transition-all flex items-center gap-1.5">
              <span>Ask Ollie AI ⚡</span>
            </span>
          )}
        </button>
      </div>

      {/* Floating Panel Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:bottom-28 sm:right-6 w-[94vw] sm:w-[420px] max-w-[420px] h-[78vh] sm:h-[550px] max-h-[550px] bg-white border-4 border-charcoal rounded-3xl z-[100] overflow-hidden flex flex-col shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
          >
            {/* Header */}
            <header className="bg-primary-blue border-b-4 border-charcoal p-4 flex justify-between items-center text-white relative">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white border-2 border-charcoal rounded-xl flex items-center justify-center shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                  <OllieLogo size={24} />
                </div>
                <div>
                  <h3 className="font-display font-black text-sm uppercase tracking-wide">
                    Ollie Scholar AI
                  </h3>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                    <span className="font-mono text-[8px] text-blue-100 uppercase tracking-widest font-semibold">
                      Assistant Core Live
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent("open-ollie-commands"))}
                  className="px-2.5 py-1 bg-yellow-300 hover:bg-yellow-400 border-2 border-charcoal text-charcoal rounded-xl font-display text-[10px] font-black uppercase flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer active:translate-y-0.5"
                  title="Open Voice Command Cheat Sheet"
                >
                  <Command className="w-3 h-3" />
                  <span>Cheat Sheet</span>
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 bg-white/20 hover:bg-white/30 border border-white/40 rounded-lg transition-all text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Navigation Tabs */}
            <div className="grid grid-cols-2 border-b-2 border-charcoal bg-slate-50 p-1">
              <button
                onClick={() => {
                  setActiveTab("chat");
                  if (window.speechSynthesis) window.speechSynthesis.cancel();
                  setVoiceStatus("idle");
                }}
                className={`py-2 rounded-xl font-display text-xs font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  activeTab === "chat"
                    ? "bg-white border-2 border-charcoal text-primary-blue shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                    : "text-gray-500 hover:text-charcoal"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Quick Chat
              </button>
              <button
                onClick={() => setActiveTab("voice")}
                className={`py-2 rounded-xl font-display text-xs font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  activeTab === "voice"
                    ? "bg-white border-2 border-charcoal text-primary-blue shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                    : "text-gray-500 hover:text-charcoal"
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                Ollie Voice
              </button>
            </div>

            {/* Content body */}
            <div className="flex-grow overflow-hidden flex flex-col bg-slate-50">
              {activeTab === "chat" ? (
                /* QUICK CHAT TAB */
                <div className="flex-grow flex flex-col overflow-hidden h-full">
                  {/* Chat Message Logs */}
                  <div className="flex-grow overflow-y-auto p-4 space-y-4">
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.role === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl border-2 border-charcoal p-3.5 text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] relative ${
                            msg.role === "user"
                              ? "bg-amber-100 text-charcoal font-semibold"
                              : "bg-white text-slate-800"
                          }`}
                        >
                          <p className="font-sans leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                          <span className="block text-[8px] font-mono text-gray-400 mt-1.5 text-right">
                            {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    ))}
                    {chatLoading && (
                      <div className="flex justify-start">
                        <div className="bg-white border-2 border-charcoal rounded-2xl p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-xs text-gray-500 flex items-center gap-2.5">
                          <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-primary-blue border-t-transparent" />
                          <span className="font-mono font-bold uppercase tracking-wider text-[9px] text-primary-blue">
                            Ollie is decoding...
                          </span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Preset chips */}
                  <div className="px-4 py-1.5 flex gap-2 overflow-x-auto bg-white/70 border-t border-slate-200">
                    {quickChips.map((chip) => (
                      <button
                        key={chip.label}
                        onClick={() => handleSendChat(chip.query)}
                        className="px-2.5 py-1 bg-white hover:bg-slate-50 border-2 border-charcoal rounded-xl text-[10px] font-display font-bold text-charcoal whitespace-nowrap flex items-center gap-1 transition-all cursor-pointer active:translate-y-0.5"
                      >
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  {/* Chat Input Bar */}
                  <div className="p-3 bg-white border-t-2 border-charcoal flex gap-2">
                    <input
                      type="text"
                      placeholder="Type research queries or topics..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendChat();
                      }}
                      className="flex-grow px-3 py-2 bg-slate-50 border-2 border-charcoal rounded-xl text-xs font-sans focus:outline-none focus:border-primary-blue"
                    />
                    <button
                      onClick={() => handleSendChat()}
                      className="p-2.5 bg-primary-blue hover:bg-blue-600 border-2 border-charcoal rounded-xl text-white font-bold flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                /* VOICE CHAT TAB */
                <div className="flex-grow flex flex-col p-6 items-center justify-between text-center overflow-y-auto">
                  {/* Status & Support Warning */}
                  <div className="w-full">
                    {!speechSupported && (
                      <div className="bg-amber-50 border-2 border-amber-400 p-2.5 rounded-xl text-[10px] text-amber-800 font-sans flex items-start gap-2 text-left leading-relaxed mb-4">
                        <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <strong>Web Speech warning:</strong> SpeechRecognition is not supported directly in your active browser/iframe. We have enabled custom <strong>text-to-speech fallback simulations</strong>!
                        </div>
                      </div>
                    )}

                    <span className="px-3 py-1 bg-primary-blue/10 text-primary-blue border border-primary-blue/30 rounded-full font-mono text-[9px] font-bold uppercase tracking-wider">
                      Ollie Voice Core
                    </span>
                  </div>

                  {/* Central Wave / Pulse Visualizer */}
                  <div className="my-8 flex flex-col items-center">
                    {/* Audio Soundwave Bars */}
                    <div className="flex items-end justify-center gap-1.5 h-20 w-48 px-4 mb-4 bg-slate-100 rounded-2xl border-2 border-dashed border-gray-300">
                      {voiceStatus === "listening" && (
                        /* Pulsing input waveform */
                        Array.from({ length: 12 }).map((_, i) => {
                          const heights = ["h-4", "h-8", "h-14", "h-18", "h-10", "h-6", "h-12", "h-16", "h-10", "h-14", "h-8", "h-4"];
                          const animations = ["animate-pulse", "animate-bounce", "animate-pulse", "animate-bounce"];
                          return (
                            <span
                              key={i}
                              className={`w-2.5 bg-primary-blue border border-charcoal rounded-full ${heights[i % heights.length]} ${animations[i % animations.length]}`}
                              style={{ animationDelay: `${i * 120}ms` }}
                            />
                          );
                        })
                      )}

                      {voiceStatus === "speaking" && (
                        /* Speaking output wave */
                        Array.from({ length: 12 }).map((_, i) => {
                          const heights = ["h-6", "h-12", "h-18", "h-12", "h-16", "h-8", "h-14", "h-6", "h-12", "h-10", "h-16", "h-6"];
                          return (
                            <span
                              key={i}
                              className="w-2.5 bg-emerald-500 border border-charcoal rounded-full animate-bounce"
                              style={{
                                height: heights[i],
                                animationDuration: `${0.4 + (i % 3) * 0.2}s`,
                                animationDelay: `${i * 80}ms`,
                              }}
                            />
                          );
                        })
                      )}

                      {voiceStatus === "thinking" && (
                        /* Thinking loading waveform */
                        <div className="flex items-center gap-1 h-full">
                          <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-bounce" />
                        </div>
                      )}

                      {voiceStatus === "idle" && (
                        /* Flat calm line representing idle */
                        Array.from({ length: 12 }).map((_, i) => (
                          <span
                            key={i}
                            className="w-2.5 h-2 bg-gray-300 border border-gray-400 rounded-full transition-all duration-300"
                          />
                        ))
                      )}
                    </div>

                    {/* Speech State Labels */}
                    <div className="text-center max-w-[280px]">
                      <h4 className="font-display font-black text-sm uppercase tracking-wide text-charcoal">
                        {voiceStatus === "idle" && "System Standby"}
                        {voiceStatus === "listening" && "Ollie is Listening..."}
                        {voiceStatus === "thinking" && "Ollie is Analyzing..."}
                        {voiceStatus === "speaking" && "Ollie is Speaking"}
                      </h4>
                      <p className="font-sans text-[11px] text-gray-500 mt-1 italic leading-snug">
                        {voiceStatus === "idle" && "Tap 'Speak with Ollie' to begin speaking. Say anything, e.g. 'Summarize cognitive neuroscience trends!'"}
                        {voiceStatus === "listening" && `"${voiceText || "Speak your question clearly..."}"`}
                        {voiceStatus === "thinking" && "Extracting cognitive themes using Gemini backend..."}
                        {voiceStatus === "speaking" && "Synthesizing vocal response..."}
                      </p>
                    </div>
                  </div>

                  {/* Transcripts or Text Display boxes */}
                  {ollieSpeechReply && voiceStatus === "speaking" && (
                    <div className="w-full p-4 bg-white border-2 border-charcoal rounded-2xl text-xs text-left text-slate-800 leading-relaxed max-h-[140px] overflow-y-auto neo-shadow-sm animate-fade-in font-sans">
                      <div className="flex items-center gap-1 text-[10px] font-display font-black uppercase text-emerald-700 tracking-wider mb-1.5">
                        <Bot className="w-3.5 h-3.5" />
                        Ollie Says:
                      </div>
                      "{ollieSpeechReply}"
                    </div>
                  )}

                  {voiceText && (voiceStatus === "listening" || voiceStatus === "thinking") && (
                    <div className="w-full p-3 bg-blue-50/50 border-2 border-charcoal border-dashed rounded-xl text-[11px] text-left text-primary-blue font-mono font-bold leading-normal">
                      🎙️ Captured Speech: "{voiceText}"
                    </div>
                  )}

                  {/* Central Speak Action Buttons */}
                  <div className="w-full space-y-3">
                    <div className="flex gap-3 justify-center">
                      {voiceStatus === "listening" ? (
                        <button
                          onClick={stopListening}
                          className="px-6 py-3 bg-red-100 hover:bg-red-200 text-red-700 border-3 border-charcoal rounded-2xl font-display text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] cursor-pointer active:translate-y-0.5 active:shadow-none transition-all"
                        >
                          <MicOff className="w-4 h-4 animate-pulse text-red-600" />
                          Stop Listening
                        </button>
                      ) : (
                        <button
                          onClick={startListening}
                          disabled={voiceStatus === "thinking" || voiceStatus === "speaking"}
                          className={`px-8 py-4 border-3 border-charcoal rounded-2xl font-display text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer ${
                            voiceStatus === "thinking" || voiceStatus === "speaking"
                              ? "bg-gray-100 text-gray-400 cursor-not-allowed shadow-none translate-x-1 translate-y-1"
                              : "bg-emerald-400 text-charcoal hover:bg-emerald-300 active:translate-y-0.5 active:shadow-none"
                          }`}
                        >
                          <Mic className="w-5 h-5 text-charcoal animate-bounce" />
                          Speak with Ollie
                        </button>
                      )}

                      {/* Mute output synthesis trigger */}
                      <button
                        onClick={() => {
                          setSpeechMuted(!speechMuted);
                          if (window.speechSynthesis) window.speechSynthesis.cancel();
                        }}
                        className={`p-3 border-2 border-charcoal rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                          speechMuted
                            ? "bg-red-50 text-red-500 hover:bg-red-100"
                            : "bg-white text-gray-600 hover:bg-slate-100"
                        }`}
                        title={speechMuted ? "Unmute Ollie's Speech Reply" : "Mute Ollie's Speech Reply"}
                      >
                        {speechMuted ? (
                          <VolumeX className="w-5 h-5" />
                        ) : (
                          <Volume2 className="w-5 h-5" />
                        )}
                      </button>
                    </div>

                    {/* Direct typing voice input simulation for convenience */}
                    {(!speechSupported || speechMuted) && (
                      <div className="flex gap-2 max-w-sm mx-auto pt-2">
                        <input
                          type="text"
                          placeholder="Or type voice query..."
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              const target = e.currentTarget;
                              if (target.value.trim() === "") return;
                              setVoiceText(target.value);
                              setVoiceStatus("thinking");
                              handleVoiceSubmit(target.value);
                              target.value = "";
                            }
                          }}
                          className="flex-grow px-2.5 py-1.5 bg-white border border-charcoal rounded-lg text-[10px] font-sans"
                        />
                        <span className="text-[9px] text-gray-400 self-center uppercase font-mono font-bold">
                          [Enter]
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
