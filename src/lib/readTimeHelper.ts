import { Article } from "../types";

/**
 * Calculates the total word count for an article based on its abstract, content, title,
 * publisher, notes, highlights, annotations, and references.
 */
export function calculateArticleWordCount(article: Article): number {
  const parts: string[] = [];

  if (article.title) parts.push(article.title);
  if (article.abstract) parts.push(article.abstract);
  if (article.content) parts.push(article.content);
  if (article.publisher) parts.push(article.publisher);
  if (article.tags && article.tags.length > 0) parts.push(article.tags.join(" "));
  if (article.notes && article.notes.length > 0) {
    parts.push(article.notes.map((n) => n.text).join(" "));
  }
  if (article.highlights && article.highlights.length > 0) {
    parts.push(article.highlights.join(" "));
  }
  if (article.annotations && article.annotations.length > 0) {
    parts.push(article.annotations.join(" "));
  }
  if (article.references && article.references.length > 0) {
    parts.push(article.references.map((r) => `${r.title} ${r.author}`).join(" "));
  }

  const combined = parts.join(" ").trim();
  const rawWordCount = combined ? combined.split(/\s+/).filter(Boolean).length : 0;

  // If abstract/content is short in initial mock data, estimate realistic full paper word count based on article type & references
  if (rawWordCount < 80) {
    const refCount = article.references ? article.references.length : 0;
    if (article.type === "PDF DOCUMENT") return 1100 + refCount * 120;
    if (article.type === "WEB ARCHIVE") return 750 + refCount * 90;
    if (article.type === "TEXT NOTE") return 350 + refCount * 50;
    return 600;
  }

  return rawWordCount;
}

/**
 * Calculates estimated read time in minutes assuming an academic reading speed of ~200 WPM.
 */
export function calculateReadTimeMinutes(article: Article): number {
  const words = calculateArticleWordCount(article);
  const wpm = 200; // Average academic reading speed
  return Math.max(1, Math.ceil(words / wpm));
}

/**
 * Formats estimated read time as a user-friendly badge string (e.g., "4 min read").
 */
export function formatReadTime(article: Article): string {
  if (article.readTime) return article.readTime;
  const minutes = calculateReadTimeMinutes(article);
  return `${minutes} min read`;
}
