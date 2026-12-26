export interface Lobby {
  id: string;
  title: string;
  topic: string;
  imageUrl: string;
  isLive: boolean;
  membersCount: number;
  tags: string[];
  startsIn?: string;
  activeTime?: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  rewardXp: number;
  deadline?: string;
  difficulty: number; // 1 to 5 stars
  category: "URGENT" | "DAILY" | "RESEARCH" | "SIDE-TASK";
}

export interface LogEntry {
  id: string;
  title: string;
  timestamp: string;
  module: string;
  xpReward: number;
  description: string;
  type: "visibility" | "description" | "format_quote";
}

export interface ArticleNote {
  id: string;
  text: string;
  color: "yellow" | "green" | "pink" | "blue" | "purple";
  category?: string;
  timestamp: string;
}

export interface Article {
  id: string;
  title: string;
  source: string;
  type: "PDF DOCUMENT" | "WEB ARCHIVE" | "TEXT NOTE";
  starred: boolean;
  tags: string[];
  imageUrl?: string;
  lastRead: string;
  pubDate?: string;
  publisher?: string;
  doi?: string;
  dateAdded?: string;
  folder?: string;
  subFolder?: string;
  references?: Reference[];
  highlights?: string[];
  annotations?: string[];
  notes?: ArticleNote[];
  abstract?: string;
  content?: string;
  authors?: string;
  readTime?: string;
}

export interface FolderFormationRule {
  tagMatch?: string[];
  keywordMatch?: string[];
  autoAssign?: boolean;
}

export interface ResearchFolder {
  id: string;
  name: string;
  parentId?: string | null;
  color: string;
  icon?: string;
  description?: string;
  category?: string;
  rules?: FolderFormationRule;
  targetCount?: number;
  priority?: "HIGH" | "NORMAL" | "ARCHIVED";
  createdAt?: string;
}

export interface Reference {
  id: string;
  title: string;
  author: string;
  year: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  papers?: { title: string; author: string }[];
  groundingSources?: { title: string; uri: string }[];
  searchQueries?: string[];
  modelUsed?: string;
}

export interface GeneratedImage {
  id: string;
  prompt: string;
  base64: string;
  mimeType: string;
  aspectRatio: string;
  timestamp: string;
}

export interface SkillNode {
  id: string;
  title: string;
  perk: string;
  status: "mastered" | "unlocked" | "locked";
  cost: number;
  category: "DATA SYNTHESIS" | "SOURCE EVALUATION" | "SPEED WRITING";
  requirement?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  timestamp: string;
  role?: "mentor" | "science" | "methodologist" | "editor" | "synthesizer";
  modelMode?: "flash" | "pro" | "lite";
}

export interface ScienceProteinData {
  accession: string;
  geneName: string;
  proteinName: string;
  organism: string;
  sequenceLength: number;
  sequencePreview: string;
  cifUrl?: string;
  pdbUrl?: string;
  bcifUrl?: string;
  paeDocUrl?: string;
  globalPLDDT: number;
  confidenceTier: "Very High (>90)" | "Confident (70-90)" | "Low (50-70)" | "Very Low (<50)";
  functionSummary: string;
  source: string;
}

export interface SciencePubMedArticle {
  pmid: string;
  title: string;
  journal: string;
  pubDate: string;
  authors: string;
  doi?: string;
  abstractSnippet: string;
  url: string;
}

export interface ScienceCompoundData {
  cid: number;
  name: string;
  iupacName: string;
  molecularFormula: string;
  molecularWeight: number;
  canonicalSmiles: string;
  xLogP?: number;
  tpsa?: number;
  hBondDonorCount?: number;
  hBondAcceptorCount?: number;
  structureImageUrl: string;
  openTargetsUrl?: string;
}

export interface TrendingTopic {
  id: string;
  topic: string;
  category: string;
  trendFactor: "high" | "medium" | "rising";
}
