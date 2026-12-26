import React, { useState } from "react";
import { SyncNotification } from "../lib/useBroadcastSync";
import { broadcastBus, TabInfo } from "../lib/broadcastEventBus";
import { Radio, RefreshCw, Layers, CheckCircle2, X, Terminal, Monitor, Sparkles, Send, Eye } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CrossTabSyncBarProps {
  connectedTabs: TabInfo[];
  syncNotifications: SyncNotification[];
  onDismissNotification: (id: string) => void;
  onTriggerSync: () => void;
  currentThemeId: string;
  onThemeChange: (themeId: string) => void;
  activeSessionId: string;
  activeTab: string;
}

export default function CrossTabSyncBar({
  connectedTabs,
  syncNotifications,
  onDismissNotification,
  onTriggerSync,
  currentThemeId,
  onThemeChange,
  activeSessionId,
  activeTab,
}: CrossTabSyncBarProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [testPayloadText, setTestPayloadText] = useState("Hello from " + broadcastBus.currentTabName);

  const handleSendTestPulse = () => {
    broadcastBus.publish("SESSION_STATE_CHANGED", {
      testMessage: testPayloadText,
      activeSessionId,
      timestamp: Date.now(),
    });
  };

  return (
    <>
      {/* Floating Sync Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 max-w-sm pointer-events-none">
        <AnimatePresence>
          {syncNotifications.map((notif) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.8 }}
              className="pointer-events-auto bg-charcoal text-white border-2 border-secondary-yellow p-3 rounded-xl shadow-[3px_3px_0px_0px_rgba(253,212,0,1)] flex items-start justify-between gap-3 font-sans text-xs"
            >
              <div className="flex items-start gap-2 min-w-0">
                <div className="p-1.5 bg-secondary-yellow text-charcoal rounded-lg shrink-0 mt-0.5">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-secondary-yellow font-bold">
                    <span>{notif.senderName}</span>
                    <span>•</span>
                    <span>{notif.timestamp}</span>
                  </div>
                  <p className="font-bold text-white leading-tight mt-0.5 truncate">{notif.text}</p>
                </div>
              </div>
              <button
                onClick={() => onDismissNotification(notif.id)}
                className="text-gray-400 hover:text-white p-0.5 rounded cursor-pointer transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main Header / Status Widget Button */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="px-2.5 py-1 bg-white border-2 border-charcoal rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider text-charcoal hover:bg-yellow-50 transition-all flex items-center gap-1.5 shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer shrink-0"
        title="Open Real-time Event Bus & Multi-Tab Sync Inspector"
      >
        <div className="relative flex items-center justify-center">
          <Radio className="w-3.5 h-3.5 text-primary-blue animate-pulse" />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
        </div>
        <span className="hidden sm:inline">Event Bus</span>
        <span className="px-1.5 py-0.2 bg-secondary-yellow text-charcoal border border-charcoal rounded-full font-black text-[9px]">
          {connectedTabs.length} {connectedTabs.length === 1 ? "Tab" : "Tabs"}
        </span>
      </button>

      {/* Event Bus & Tab Sync Inspector Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-charcoal/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-bg-card border-4 border-charcoal rounded-2xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-5 bg-secondary-yellow border-b-4 border-charcoal flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white border-2 border-charcoal rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-primary-blue">
                    <Radio className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-display font-black text-lg sm:text-xl text-charcoal leading-none flex items-center gap-2">
                      BroadcastChannel Event Bus
                      <span className="px-2 py-0.5 bg-emerald-400 text-charcoal border border-charcoal text-[10px] font-mono font-bold rounded-full uppercase">
                        Real-time Live
                      </span>
                    </h3>
                    <p className="font-sans text-xs text-charcoal/80 font-medium mt-0.5">
                      Synchronizes session states, chat threads, and UI themes seamlessly across open browser tabs.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 bg-white border-2 border-charcoal rounded-lg text-charcoal hover:bg-gray-100 transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 sm:p-6 overflow-y-auto flex flex-col gap-6">
                {/* Current Tab Identity Card */}
                <div className="p-4 bg-bg-muted border-2 border-charcoal rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-primary-blue text-white border-2 border-charcoal rounded-lg flex items-center justify-center font-black font-mono text-sm">
                      <Monitor className="w-5 h-5 text-secondary-yellow" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-black text-sm text-charcoal">
                          {broadcastBus.currentTabName}
                        </span>
                        <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 border border-emerald-400 rounded text-[9px] font-mono font-bold uppercase">
                          This Window
                        </span>
                      </div>
                      <p className="font-mono text-[10px] text-gray-500 font-semibold">
                        Tab ID: {broadcastBus.currentTabId} • Channel: ollie_scholar_event_bus
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={onTriggerSync}
                      className="px-3 py-1.5 bg-white border-2 border-charcoal rounded-lg font-mono text-xs font-bold uppercase text-charcoal hover:bg-yellow-100 transition-all flex items-center gap-1.5 shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-primary-blue" />
                      Sync All Tabs
                    </button>
                  </div>
                </div>

                {/* Active Connected Tabs Grid */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-display font-black text-sm text-charcoal uppercase tracking-wide flex items-center gap-1.5">
                      <Monitor className="w-4 h-4 text-primary-blue" />
                      Connected Browser Tabs ({connectedTabs.length})
                    </h4>
                    <span className="font-mono text-[10px] text-gray-500 font-bold">
                      Open a new tab in this browser to test real-time tab sync!
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {connectedTabs.map((tab) => {
                      const isCurrent = tab.tabId === broadcastBus.currentTabId;
                      return (
                        <div
                          key={tab.tabId}
                          className={`p-3 border-2 border-charcoal rounded-xl flex items-center justify-between gap-2 shadow-[2px_2px_0px_0px_var(--charcoal)] transition-all ${
                            isCurrent ? "bg-amber-50/80 border-amber-500" : "bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                isCurrent ? "bg-amber-500" : "bg-emerald-500 animate-pulse"
                              }`}
                            />
                            <div className="min-w-0">
                              <h5 className="font-display font-bold text-xs text-charcoal truncate">
                                {tab.tabName} {isCurrent && "(Active Window)"}
                              </h5>
                              <p className="font-mono text-[9px] text-gray-500 truncate">
                                ID: {tab.tabId}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border border-charcoal ${
                              isCurrent
                                ? "bg-yellow-200 text-charcoal"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {isCurrent ? "THIS TAB" : "ONLINE"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Theme & Session Quick Test Controls */}
                <div className="p-4 bg-yellow-50/80 border-2 border-charcoal rounded-xl flex flex-col gap-3">
                  <h4 className="font-display font-black text-xs text-charcoal uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    Test Broadcast Event Bus Dispatch
                  </h4>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-sans text-xs font-bold text-charcoal">Theme Switcher:</span>
                    {(["classic", "midnight", "cyber", "matcha", "citrus"] as const).map((tId) => (
                      <button
                        key={tId}
                        onClick={() => onThemeChange(tId)}
                        className={`px-2.5 py-1 border-2 border-charcoal rounded-lg font-mono text-[10px] font-bold uppercase transition-all cursor-pointer shadow-[1px_1px_0px_0px_var(--charcoal)] ${
                          currentThemeId === tId
                            ? "bg-primary-blue text-white"
                            : "bg-white text-charcoal hover:bg-yellow-100"
                        }`}
                      >
                        {tId}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      value={testPayloadText}
                      onChange={(e) => setTestPayloadText(e.target.value)}
                      placeholder="Type test broadcast payload..."
                      className="flex-1 px-3 py-1.5 bg-white border-2 border-charcoal rounded-lg font-mono text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-primary-blue"
                    />
                    <button
                      onClick={handleSendTestPulse}
                      className="px-3 py-1.5 bg-primary-blue text-white border-2 border-charcoal rounded-lg font-mono text-xs font-bold uppercase hover:bg-blue-600 transition-all flex items-center gap-1 cursor-pointer shadow-[1.5px_1.5px_0px_0px_var(--charcoal)]"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Broadcast Pulse
                    </button>
                  </div>
                </div>

                {/* Real-Time Event Bus Traffic Log */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-display font-black text-sm text-charcoal uppercase tracking-wide flex items-center gap-1.5">
                      <Terminal className="w-4 h-4 text-primary-blue" />
                      Live Event Bus Traffic Log
                    </h4>
                    <span className="font-mono text-[10px] text-gray-500 font-bold">
                      {broadcastBus.eventLog.length} events logged
                    </span>
                  </div>

                  <div className="bg-slate-900 text-emerald-400 font-mono text-[11px] p-3 rounded-xl border-2 border-charcoal max-h-48 overflow-y-auto space-y-1.5 shadow-[inner_0px_2px_4px_rgba(0,0,0,0.5)]">
                    {broadcastBus.eventLog.length === 0 ? (
                      <p className="text-gray-500 italic">No external broadcast events logged yet. Open a second tab to see live stream traffic!</p>
                    ) : (
                      broadcastBus.eventLog.map((item, index) => (
                        <div key={index} className="border-b border-slate-800 pb-1 flex flex-col">
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span className="font-bold text-secondary-yellow">
                              [{item.formattedTime}] {item.message.type}
                            </span>
                            <span className="text-slate-500">From: {item.message.senderTabName}</span>
                          </div>
                          <p className="text-emerald-300 font-mono text-[10px] truncate mt-0.5">
                            {JSON.stringify(item.message.payload)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-bg-muted border-t-2 border-charcoal flex items-center justify-between text-xs font-mono">
                <span className="text-gray-600 font-semibold">
                  Status: <strong className="text-emerald-700">BroadcastChannel Active</strong>
                </span>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-1.5 bg-charcoal text-white border-2 border-charcoal rounded-lg font-bold uppercase hover:bg-gray-800 transition-colors cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,0.3)]"
                >
                  Close Inspector
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
