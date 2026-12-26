import { ChatSession, ChatMessage } from "../types";

export type BroadcastEventType =
  | "THEME_CHANGED"
  | "SESSION_STATE_CHANGED"
  | "ACTIVE_SESSION_CHANGED"
  | "CHAT_SESSIONS_UPDATED"
  | "CHAT_MESSAGE_ADDED"
  | "ACTIVE_TAB_CHANGED"
  | "FOCUS_MODE_CHANGED"
  | "XP_UPDATED"
  | "EQUIPPED_SKIN_CHANGED"
  | "TAB_PING"
  | "TAB_PONG"
  | "TAB_UNLOAD"
  | "SYNC_REQUEST"
  | "SYNC_RESPONSE";

export interface BroadcastMessage<T = any> {
  type: BroadcastEventType;
  senderTabId: string;
  senderTabName: string;
  timestamp: number;
  payload: T;
}

export interface TabInfo {
  tabId: string;
  tabName: string;
  lastActive: number;
  activeTheme?: string;
  activeSessionId?: string;
  activeTab?: string;
}

export interface ThemeChangePayload {
  themeId: string;
}

export interface SessionStatePayload {
  activeSessionId: string;
  sessions: ChatSession[];
}

export interface ActiveSessionPayload {
  activeSessionId: string;
}

export interface ChatSessionsPayload {
  sessions: ChatSession[];
}

export interface ChatMessagePayload {
  sessionId: string;
  message: ChatMessage;
}

export interface ActiveTabPayload {
  activeTab: string;
}

export interface FocusModePayload {
  isFocusMode: boolean;
}

export interface XpPayload {
  xp: number;
}

export interface SkinPayload {
  skinId: string;
}

export interface SyncStatePayload {
  themeId: string;
  activeSessionId: string;
  sessions: ChatSession[];
  activeTab: string;
  isFocusMode: boolean;
  xp: number;
  equippedSkin: string;
}

type EventHandler<T = any> = (message: BroadcastMessage<T>) => void;

class BroadcastEventBus {
  private static instance: BroadcastEventBus;
  private channel: BroadcastChannel | null = null;
  public readonly currentTabId: string;
  public readonly currentTabName: string;
  private listeners: Map<BroadcastEventType | "*", Set<EventHandler>> = new Map();
  private connectedTabs: Map<string, TabInfo> = new Map();
  private isSupported: boolean;
  public lastEventTime: number = Date.now();
  public eventLog: Array<{ message: BroadcastMessage; formattedTime: string }> = [];

  private constructor() {
    this.currentTabId = `tab-${Math.floor(Math.random() * 8999 + 1000)}`;
    const sessionTabNum = sessionStorage.getItem("ollie-tab-num") || `${Math.floor(Math.random() * 89 + 10)}`;
    sessionStorage.setItem("ollie-tab-num", sessionTabNum);
    this.currentTabName = `Scholar Tab #${sessionTabNum}`;

    this.isSupported = typeof window !== "undefined" && "BroadcastChannel" in window;

    if (this.isSupported) {
      try {
        this.channel = new BroadcastChannel("ollie_scholar_event_bus");
        this.channel.onmessage = (event: MessageEvent) => {
          this.handleIncomingMessage(event.data);
        };
      } catch (err) {
        console.warn("[BroadcastEventBus] BroadcastChannel error:", err);
      }
    } else {
      // Fallback for storage event
      if (typeof window !== "undefined") {
        window.addEventListener("storage", (e) => {
          if (e.key === "ollie_event_bus_msg" && e.newValue) {
            try {
              const msg: BroadcastMessage = JSON.parse(e.newValue);
              this.handleIncomingMessage(msg);
            } catch (err) {}
          }
        });
      }
    }

    // Register self in tabs list
    this.connectedTabs.set(this.currentTabId, {
      tabId: this.currentTabId,
      tabName: this.currentTabName,
      lastActive: Date.now(),
    });

    // Handle tab closing
    if (typeof window !== "undefined") {
      window.addEventListener("beforeunload", () => {
        this.publish("TAB_UNLOAD", { tabId: this.currentTabId });
        this.close();
      });
    }

    // Broadcast initial ping to discover existing open tabs
    setTimeout(() => {
      this.pingTabs();
      this.requestFullSync();
    }, 200);
  }

  public static getInstance(): BroadcastEventBus {
    if (!BroadcastEventBus.instance) {
      BroadcastEventBus.instance = new BroadcastEventBus();
    }
    return BroadcastEventBus.instance;
  }

  private handleIncomingMessage(msg: BroadcastMessage) {
    if (!msg || !msg.senderTabId) return;

    // Ignore self messages
    if (msg.senderTabId === this.currentTabId) return;

    this.lastEventTime = Date.now();

    // Store in event log (limit max 30)
    const formattedTime = new Date(msg.timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    this.eventLog.unshift({ message: msg, formattedTime });
    if (this.eventLog.length > 30) this.eventLog.pop();

    // Update tab tracking
    if (msg.type === "TAB_UNLOAD") {
      const payload = msg.payload as { tabId: string };
      if (payload && payload.tabId) {
        this.connectedTabs.delete(payload.tabId);
      }
    } else {
      this.connectedTabs.set(msg.senderTabId, {
        tabId: msg.senderTabId,
        tabName: msg.senderTabName,
        lastActive: msg.timestamp,
        activeTheme: msg.type === "THEME_CHANGED" ? msg.payload?.themeId : undefined,
      });
    }

    // Internal ping-pong handling
    if (msg.type === "TAB_PING") {
      this.publish("TAB_PONG", {
        respondingTo: msg.senderTabId,
      });
    } else if (msg.type === "SYNC_REQUEST") {
      // Prompt app to reply with full state
      const listeners = this.listeners.get("SYNC_REQUEST");
      listeners?.forEach((fn) => fn(msg));
    }

    // Dispatch to specific type subscribers
    const typeListeners = this.listeners.get(msg.type);
    if (typeListeners) {
      typeListeners.forEach((handler) => handler(msg));
    }

    // Dispatch to wildcard subscribers
    const wildcardListeners = this.listeners.get("*");
    if (wildcardListeners) {
      wildcardListeners.forEach((handler) => handler(msg));
    }
  }

  public publish<T = any>(type: BroadcastEventType, payload: T): void {
    const msg: BroadcastMessage<T> = {
      type,
      senderTabId: this.currentTabId,
      senderTabName: this.currentTabName,
      timestamp: Date.now(),
      payload,
    };

    if (this.channel) {
      try {
        this.channel.postMessage(msg);
      } catch (e) {
        console.warn("[BroadcastEventBus] Error posting message:", e);
      }
    } else if (typeof window !== "undefined") {
      // Fallback via LocalStorage
      try {
        localStorage.setItem("ollie_event_bus_msg", JSON.stringify(msg));
      } catch (e) {}
    }
  }

  public subscribe<T = any>(type: BroadcastEventType | "*", handler: EventHandler<T>): () => void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type)!.add(handler as EventHandler);

    return () => {
      const set = this.listeners.get(type);
      if (set) {
        set.delete(handler as EventHandler);
      }
    };
  }

  public pingTabs(): void {
    this.publish("TAB_PING", { senderTabId: this.currentTabId });
  }

  public requestFullSync(): void {
    this.publish("SYNC_REQUEST", { senderTabId: this.currentTabId });
  }

  public getActiveConnectedTabs(): TabInfo[] {
    const now = Date.now();
    // Filter out tabs inactive for > 15 seconds
    const active: TabInfo[] = [];
    this.connectedTabs.forEach((tab) => {
      if (tab.tabId === this.currentTabId || now - tab.lastActive < 15000) {
        active.push(tab);
      }
    });
    return active;
  }

  public close(): void {
    if (this.channel) {
      try {
        this.channel.close();
      } catch (e) {}
    }
  }
}

export const broadcastBus = BroadcastEventBus.getInstance();
