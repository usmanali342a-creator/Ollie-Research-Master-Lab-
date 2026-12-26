import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocFromServer,
  query,
  orderBy,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { Article, ChatSession } from "../types";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Initial connection verification test as required by skill guidelines
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.warn("Firestore client is offline. Local state persistence active.");
    }
    return false;
  }
}

// ----------------------------------------------------
// User Articles Firestore Persistence
// ----------------------------------------------------

export async function saveArticleToFirestore(userId: string, article: Article): Promise<void> {
  const path = `users/${userId}/articles/${article.id}`;
  try {
    const articleDoc = {
      id: article.id,
      userId,
      title: article.title,
      source: article.source || "",
      type: article.type || "PDF DOCUMENT",
      starred: Boolean(article.starred),
      tags: Array.isArray(article.tags) ? article.tags.join(",") : String(article.tags || ""),
      doi: article.doi || "",
      folder: article.folder || "Uncategorized",
      createdAt: article.dateAdded || new Date().toISOString(),
      pubDate: article.pubDate || "",
      publisher: article.publisher || "",
      lastRead: article.lastRead || "Recently",
      readTime: article.readTime || "5 min read",
    };
    await setDoc(doc(db, "users", userId, "articles", article.id), articleDoc);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeArticleFromFirestore(userId: string, articleId: string): Promise<void> {
  const path = `users/${userId}/articles/${articleId}`;
  try {
    await deleteDoc(doc(db, "users", userId, "articles", articleId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeToUserArticles(
  userId: string,
  onArticles: (articles: Article[]) => void
): () => void {
  const path = `users/${userId}/articles`;
  return onSnapshot(
    collection(db, "users", userId, "articles"),
    (snapshot) => {
      const remoteArticles: Article[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id || d.id,
          title: data.title || "Untitled Paper",
          source: data.source || "",
          type: data.type || "PDF DOCUMENT",
          starred: Boolean(data.starred),
          tags: typeof data.tags === "string" ? data.tags.split(",").filter(Boolean) : (data.tags || []),
          doi: data.doi || "N/A",
          folder: data.folder || "Uncategorized",
          dateAdded: data.createdAt || new Date().toISOString(),
          pubDate: data.pubDate || "",
          publisher: data.publisher || "",
          lastRead: data.lastRead || "Recently",
          readTime: data.readTime || "5 min read",
        };
      });
      onArticles(remoteArticles);
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, path);
    }
  );
}

// ----------------------------------------------------
// User Chat Sessions Firestore Persistence
// ----------------------------------------------------

export async function saveChatSessionToFirestore(
  userId: string,
  session: ChatSession
): Promise<void> {
  const path = `users/${userId}/chat_sessions/${session.id}`;
  try {
    const docData = {
      id: session.id,
      userId,
      title: session.title,
      role: session.role || "mentor",
      modelMode: session.modelMode || "flash",
      messageCount: session.messages.length,
      messagesJson: JSON.stringify(session.messages),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, "users", userId, "chat_sessions", session.id), docData);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeChatSessionFromFirestore(
  userId: string,
  sessionId: string
): Promise<void> {
  const path = `users/${userId}/chat_sessions/${sessionId}`;
  try {
    await deleteDoc(doc(db, "users", userId, "chat_sessions", sessionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeToUserChatSessions(
  userId: string,
  onSessions: (sessions: ChatSession[]) => void
): () => void {
  const path = `users/${userId}/chat_sessions`;
  return onSnapshot(
    collection(db, "users", userId, "chat_sessions"),
    (snapshot) => {
      const sessions: ChatSession[] = snapshot.docs.map((d) => {
        const data = d.data();
        let parsedMessages = [];
        try {
          parsedMessages = data.messagesJson ? JSON.parse(data.messagesJson) : [];
        } catch {
          parsedMessages = [];
        }
        return {
          id: data.id || d.id,
          title: data.title || "Research Conversation",
          timestamp: data.updatedAt || new Date().toISOString(),
          role: data.role || "mentor",
          modelMode: data.modelMode || "flash",
          messages: parsedMessages,
        };
      });
      onSessions(sessions);
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, path);
    }
  );
}

// ----------------------------------------------------
// Science Skill Discoveries & Bookmarks Persistence
// ----------------------------------------------------

export interface ScienceBookmark {
  id: string;
  userId: string;
  category: "protein" | "pubmed" | "pubchem";
  title: string;
  identifier: string;
  summary: string;
  createdAt: string;
  metadata?: any;
}

export async function saveScienceBookmarkToFirestore(
  userId: string,
  bookmark: Omit<ScienceBookmark, "userId">
): Promise<void> {
  const path = `users/${userId}/science_bookmarks/${bookmark.id}`;
  try {
    await setDoc(doc(db, "users", userId, "science_bookmarks", bookmark.id), {
      ...bookmark,
      userId,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeScienceBookmarkFromFirestore(
  userId: string,
  bookmarkId: string
): Promise<void> {
  const path = `users/${userId}/science_bookmarks/${bookmarkId}`;
  try {
    await deleteDoc(doc(db, "users", userId, "science_bookmarks", bookmarkId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeToScienceBookmarks(
  userId: string,
  onBookmarks: (bookmarks: ScienceBookmark[]) => void
): () => void {
  const path = `users/${userId}/science_bookmarks`;
  return onSnapshot(
    collection(db, "users", userId, "science_bookmarks"),
    (snapshot) => {
      const bookmarks: ScienceBookmark[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id || d.id,
          userId: data.userId || userId,
          category: data.category || "protein",
          title: data.title || "Scientific Entry",
          identifier: data.identifier || "",
          summary: data.summary || "",
          createdAt: data.createdAt || new Date().toISOString(),
          metadata: data.metadata || {},
        };
      });
      onBookmarks(bookmarks);
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, path);
    }
  );
}
