import { Article } from "../types";

export interface MatchExplanation {
  field: string;
  explanation: string;
  snippet: string | null;
  icon: string;
}

export interface ArticleRelevance {
  score: number;
  titleMatches: number;
  tagMatches: number;
}

/**
 * Calculates a relevance score for an article based on the frequency of keyword matches
 * in the article's title versus its tags.
 * Title matches are weighted higher than tag matches to prioritize direct title hits.
 */
export function calculateArticleRelevance(article: Article, query: string): ArticleRelevance {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return { score: 0, titleMatches: 0, tagMatches: 0 };
  }

  // Tokenize query into distinct non-empty keywords
  const keywords = trimmed.split(/\s+/).filter(Boolean);

  let titleMatches = 0;
  let tagMatches = 0;

  const titleLower = article.title.toLowerCase();

  keywords.forEach((keyword) => {
    // 1. Count occurrences in Title
    let pos = titleLower.indexOf(keyword);
    while (pos !== -1) {
      titleMatches++;
      pos = titleLower.indexOf(keyword, pos + Math.max(1, keyword.length));
    }

    // 2. Count occurrences in Tags
    if (article.tags && article.tags.length > 0) {
      article.tags.forEach((tag) => {
        const tagLower = tag.toLowerCase();
        let tPos = tagLower.indexOf(keyword);
        while (tPos !== -1) {
          tagMatches++;
          tPos = tagLower.indexOf(keyword, tPos + Math.max(1, keyword.length));
        }
      });
    }
  });

  // Relevance Score Formula:
  // Title frequency carries higher weight (10 points per occurrence)
  // Tag frequency carries moderate weight (3 points per occurrence)
  let score = (titleMatches * 10) + (tagMatches * 3);

  // Exact full query match bonuses
  if (titleLower.includes(trimmed)) {
    score += 15;
  }
  if (article.tags && article.tags.some((t) => t.toLowerCase().includes(trimmed))) {
    score += 6;
  }

  // Exact start-of-title bonus
  if (titleLower.startsWith(trimmed)) {
    score += 8;
  }

  // Secondary fields (source/type) small bonus so matching articles are included if query matches
  if (article.source && article.source.toLowerCase().includes(trimmed)) {
    score += 2;
  }
  if (article.type && article.type.toLowerCase().includes(trimmed)) {
    score += 1;
  }

  return { score, titleMatches, tagMatches };
}

export function getMatchExplanation(article: Article, query: string): MatchExplanation | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  const relevance = calculateArticleRelevance(article, query);

  // 1. Check Title Match
  if (article.title.toLowerCase().includes(q) || relevance.titleMatches > 0) {
    const index = article.title.toLowerCase().indexOf(q);
    let snippet: string | null = null;
    if (index !== -1) {
      const start = Math.max(0, index - 20);
      const end = Math.min(article.title.length, index + q.length + 20);
      snippet = article.title.substring(start, end);
      if (start > 0) snippet = "..." + snippet;
      if (end < article.title.length) snippet = snippet + "...";
    }

    return {
      field: "Title",
      explanation: `Matched "${query}" in title (${relevance.titleMatches} hit${relevance.titleMatches !== 1 ? "s" : ""}, Score: ${relevance.score}).`,
      snippet: snippet,
      icon: "title",
    };
  }

  // 2. Check Tags / Topics Match
  if ((article.tags && article.tags.some((t) => t.toLowerCase().includes(q))) || relevance.tagMatches > 0) {
    const matchedTag = article.tags?.find((t) => t.toLowerCase().includes(q));
    return {
      field: "Academic Topic",
      explanation: `Matched academic tag "${matchedTag}" (${relevance.tagMatches} tag hit${relevance.tagMatches !== 1 ? "s" : ""}, Score: ${relevance.score}).`,
      snippet: null,
      icon: "label",
    };
  }

  // 3. Check Source / Publisher Match
  if (article.source && article.source.toLowerCase().includes(q)) {
    return {
      field: "Publication Source",
      explanation: `Matched publisher, journal, or dataset source: "${article.source}".`,
      snippet: null,
      icon: "menu_book",
    };
  }

  // 4. Check Type Match
  if (article.type && article.type.toLowerCase().includes(q)) {
    return {
      field: "Document Type",
      explanation: `Matched document category: "${article.type}".`,
      snippet: null,
      icon: "category",
    };
  }

  // 5. Check Folder Match
  if (article.folder && article.folder.toLowerCase().includes(q)) {
    return {
      field: "Project Folder",
      explanation: `Matched your research folder or project space: "${article.folder}".`,
      snippet: null,
      icon: "folder",
    };
  }

  // 6. Check Notes / Highlights Match
  if (article.notes && article.notes.some((n) => n.text.toLowerCase().includes(q))) {
    const matchedNote = article.notes.find((n) => n.text.toLowerCase().includes(q));
    if (matchedNote) {
      const index = matchedNote.text.toLowerCase().indexOf(q);
      const start = Math.max(0, index - 25);
      const end = Math.min(matchedNote.text.length, index + q.length + 25);
      let snippet = matchedNote.text.substring(start, end);
      if (start > 0) snippet = "..." + snippet;
      if (end < matchedNote.text.length) snippet = snippet + "...";

      return {
        field: "Study Highlight",
        explanation: `Matched search term inside your highlighted text passages or margin notes.`,
        snippet: `"${snippet}"`,
        icon: "highlighter",
      };
    }
  }

  return {
    field: "Library Index",
    explanation: `Matched general system indexing for "${query}".`,
    snippet: null,
    icon: "search",
  };
}
