import React, { useEffect, useRef, useState, useCallback, Dispatch, SetStateAction } from "react";
import {
  broadcastBus,
  BroadcastMessage,
  ThemeChangePayload,
  SessionStatePayload,
  ActiveSessionPayload,
  ChatSessionsPayload,
  ChatMessagePayload,
  ActiveTabPayload,
  FocusModePayload,
  XpPayload,
  SkinPayload,
  SyncStatePayload,
  TabInfo,
} from "./broadcastEventBus";
import { ChatSession, ChatMessage } from "../types";
import { applyTheme } from "../themes";

export interface SyncStateOptions {
  currentThemeId: string;
  setCurrentThemeId: (themeId: string) => void;
  sessions: ChatSession[];
  setSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
  activeSessionId: string;
  setActiveSessionId: (id: string) => void;
  activeTab: string;
  setActiveTab: (tabId: string) => void;
  isFocusMode: boolean;
  setIsFocusMode: React.Dispatch<React.SetStateAction<boolean>>;
  xp: number;
  setXp: React.Dispatch<React.SetStateAction<number>>;
  equippedSkin: string;
  setEquippedSkin: (skinId: string) => void;
}

export interface SyncNotification {
  id: string;
  text: string;
  senderName: string;
  type: string;
  timestamp: string;
}

export function useBroadcastSync({
  currentThemeId,
  setCurrentThemeId,
  sessions,
  setSessions,
  activeSessionId,
  setActiveSessionId,
  activeTab,
  setActiveTab,
  isFocusMode,
  setIsFocusMode,
  xp,
  setXp,
  equippedSkin,
  setEquippedSkin,
}: SyncStateOptions) {
  const isSyncingFromRemoteRef = useRef(false);
  const [syncNotifications, setSyncNotifications] = useState<SyncNotification[]>([]);
  const [connectedTabs, setConnectedTabs] = useState<TabInfo[]>([]);
  const [eventLogCount, setEventLogCount] = useState<number>(0);

  // Helper to add toast notification
  const addNotification = useCallback((text: string, senderName: string, type: string) => {
    const notif: SyncNotification = {
      id: `sync-notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      text,
      senderName,
      type,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    };
    setSyncNotifications((prev) => [notif, ...prev.slice(0, 4)]);

    // Auto clear after 4 seconds
    setTimeout(() => {
      setSyncNotifications((prev) => prev.filter((n) => n.id !== notif.id));
    }, 4500);
  }, []);

  // Refresh tab list periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setConnectedTabs(broadcastBus.getActiveConnectedTabs());
    }, 2000);
    setConnectedTabs(broadcastBus.getActiveConnectedTabs());
    return () => clearInterval(interval);
  }, []);

  // Listen to incoming BroadcastChannel messages
  useEffect(() => {
    const unsubscribe = broadcastBus.subscribe("*", (msg: BroadcastMessage) => {
      // Set guard flag to prevent re-broadcasting remote updates back out
      isSyncingFromRemoteRef.current = true;

      try {
        switch (msg.type) {
          case "THEME_CHANGED": {
            const payload = msg.payload as ThemeChangePayload;
            if (payload?.themeId && payload.themeId !== currentThemeId) {
              setCurrentThemeId(payload.themeId);
              localStorage.setItem("ollie-theme", payload.themeId);
              applyTheme(payload.themeId);
              addNotification(`Theme switched to "${payload.themeId}"`, msg.senderTabName, "THEME");
            }
            break;
          }

          case "ACTIVE_SESSION_CHANGED": {
            const payload = msg.payload as ActiveSessionPayload;
            if (payload?.activeSessionId) {
              setActiveSessionId(payload.activeSessionId);
              localStorage.setItem("ollie-active-session-id", payload.activeSessionId);
              addNotification(`Active session synchronized`, msg.senderTabName, "SESSION");
            }
            break;
          }

          case "CHAT_SESSIONS_UPDATED": {
            const payload = msg.payload as ChatSessionsPayload;
            if (Array.isArray(payload?.sessions)) {
              setSessions(payload.sessions);
              localStorage.setItem("ollie-chat-sessions", JSON.stringify(payload.sessions));
              addNotification(`Chat sessions synchronized`, msg.senderTabName, "CHAT");
            }
            break;
          }

          case "SESSION_STATE_CHANGED": {
            const payload = msg.payload as SessionStatePayload;
            if (payload) {
              if (payload.activeSessionId) {
                setActiveSessionId(payload.activeSessionId);
                localStorage.setItem("ollie-active-session-id", payload.activeSessionId);
              }
              if (Array.isArray(payload.sessions)) {
                setSessions(payload.sessions);
                localStorage.setItem("ollie-chat-sessions", JSON.stringify(payload.sessions));
              }
              addNotification(`Full session state updated`, msg.senderTabName, "SESSION");
            }
            break;
          }

          case "CHAT_MESSAGE_ADDED": {
            const payload = msg.payload as ChatMessagePayload;
            if (payload?.sessionId && payload?.message) {
              setSessions((prev) =>
                prev.map((s) => {
                  if (s.id === payload.sessionId) {
                    // Check if message already exists
                    if (s.messages.some((m) => m.id === payload.message.id)) return s;
                    return { ...s, messages: [...s.messages, payload.message] };
                  }
                  return s;
                })
              );
              addNotification(`New chat response received`, msg.senderTabName, "CHAT");
            }
            break;
          }

          case "ACTIVE_TAB_CHANGED": {
            const payload = msg.payload as ActiveTabPayload;
            if (payload?.activeTab) {
              setActiveTab(payload.activeTab);
              addNotification(`Tab view navigated to "${payload.activeTab}"`, msg.senderTabName, "NAV");
            }
            break;
          }

          case "FOCUS_MODE_CHANGED": {
            const payload = msg.payload as FocusModePayload;
            if (typeof payload?.isFocusMode === "boolean") {
              setIsFocusMode(payload.isFocusMode);
              localStorage.setItem("ollie-focus-mode", String(payload.isFocusMode));
              addNotification(`Focus mode ${payload.isFocusMode ? "enabled" : "disabled"}`, msg.senderTabName, "FOCUS");
            }
            break;
          }

          case "XP_UPDATED": {
            const payload = msg.payload as XpPayload;
            if (typeof payload?.xp === "number") {
              setXp(payload.xp);
              addNotification(`Academic XP synced: ${payload.xp} XP`, msg.senderTabName, "XP");
            }
            break;
          }

          case "EQUIPPED_SKIN_CHANGED": {
            const payload = msg.payload as SkinPayload;
            if (payload?.skinId) {
              setEquippedSkin(payload.skinId);
              localStorage.setItem("ollie-equipped-skin", payload.skinId);
              addNotification(`Scholar bot skin equipped: "${payload.skinId}"`, msg.senderTabName, "SKIN");
            }
            break;
          }

          case "SYNC_REQUEST": {
            // Reply back to the new tab with current state
            broadcastBus.publish("SYNC_RESPONSE", {
              targetTabId: msg.senderTabId,
              themeId: currentThemeId,
              activeSessionId,
              sessions,
              activeTab,
              isFocusMode,
              xp,
              equippedSkin,
            });
            break;
          }

          case "SYNC_RESPONSE": {
            const payload = msg.payload as SyncStatePayload & { targetTabId?: string };
            if (payload && (!payload.targetTabId || payload.targetTabId === broadcastBus.currentTabId)) {
              if (payload.themeId) {
                setCurrentThemeId(payload.themeId);
                applyTheme(payload.themeId);
              }
              if (payload.activeSessionId) setActiveSessionId(payload.activeSessionId);
              if (Array.isArray(payload.sessions) && payload.sessions.length > 0) setSessions(payload.sessions);
              if (payload.activeTab) setActiveTab(payload.activeTab);
              if (typeof payload.isFocusMode === "boolean") setIsFocusMode(payload.isFocusMode);
              if (typeof payload.xp === "number") setXp(payload.xp);
              if (payload.equippedSkin) setEquippedSkin(payload.equippedSkin);

              addNotification(`State synchronized from ${msg.senderTabName}`, msg.senderTabName, "SYNC");
            }
            break;
          }
        }
      } finally {
        // Reset remote flag after processing
        setTimeout(() => {
          isSyncingFromRemoteRef.current = false;
        }, 50);
      }

      setEventLogCount((prev) => prev + 1);
      setConnectedTabs(broadcastBus.getActiveConnectedTabs());
    });

    return unsubscribe;
  }, [
    currentThemeId,
    activeSessionId,
    sessions,
    activeTab,
    isFocusMode,
    xp,
    equippedSkin,
    setCurrentThemeId,
    setActiveSessionId,
    setSessions,
    setActiveTab,
    setIsFocusMode,
    setXp,
    setEquippedSkin,
    addNotification,
  ]);

  // Outgoing Broadcast Emitters (only trigger when action originated locally in this tab)
  const broadcastThemeChange = useCallback((newThemeId: string) => {
    if (isSyncingFromRemoteRef.current) return;
    broadcastBus.publish<ThemeChangePayload>("THEME_CHANGED", { themeId: newThemeId });
  }, []);

  const broadcastActiveSessionChange = useCallback((newSessionId: string) => {
    if (isSyncingFromRemoteRef.current) return;
    broadcastBus.publish<ActiveSessionPayload>("ACTIVE_SESSION_CHANGED", { activeSessionId: newSessionId });
  }, []);

  const broadcastChatSessionsUpdate = useCallback((newSessions: ChatSession[]) => {
    if (isSyncingFromRemoteRef.current) return;
    broadcastBus.publish<ChatSessionsPayload>("CHAT_SESSIONS_UPDATED", { sessions: newSessions });
  }, []);

  const broadcastNewChatMessage = useCallback((sessionId: string, message: ChatMessage) => {
    if (isSyncingFromRemoteRef.current) return;
    broadcastBus.publish<ChatMessagePayload>("CHAT_MESSAGE_ADDED", { sessionId, message });
  }, []);

  const broadcastActiveTabChange = useCallback((newTabId: string) => {
    if (isSyncingFromRemoteRef.current) return;
    broadcastBus.publish<ActiveTabPayload>("ACTIVE_TAB_CHANGED", { activeTab: newTabId });
  }, []);

  const broadcastFocusModeChange = useCallback((newFocusMode: boolean) => {
    if (isSyncingFromRemoteRef.current) return;
    broadcastBus.publish<FocusModePayload>("FOCUS_MODE_CHANGED", { isFocusMode: newFocusMode });
  }, []);

  const broadcastXpUpdate = useCallback((newXp: number) => {
    if (isSyncingFromRemoteRef.current) return;
    broadcastBus.publish<XpPayload>("XP_UPDATED", { xp: newXp });
  }, []);

  const broadcastSkinChange = useCallback((newSkinId: string) => {
    if (isSyncingFromRemoteRef.current) return;
    broadcastBus.publish<SkinPayload>("EQUIPPED_SKIN_CHANGED", { skinId: newSkinId });
  }, []);

  const triggerManualSync = useCallback(() => {
    broadcastBus.requestFullSync();
  }, []);

  return {
    syncNotifications,
    connectedTabs,
    eventLogCount,
    broadcastThemeChange,
    broadcastActiveSessionChange,
    broadcastChatSessionsUpdate,
    broadcastNewChatMessage,
    broadcastActiveTabChange,
    broadcastFocusModeChange,
    broadcastXpUpdate,
    broadcastSkinChange,
    triggerManualSync,
    dismissNotification: (id: string) => {
      setSyncNotifications((prev) => prev.filter((n) => n.id !== id));
    },
  };
}
