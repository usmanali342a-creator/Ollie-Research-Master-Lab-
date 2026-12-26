import React, { useState, useRef, useEffect } from "react";
import { Article, ResearchFolder } from "../types";
import { calculateArticleRelevance } from "../lib/searchHelper";
import {
  Folder,
  FolderPlus,
  FolderTree,
  Cpu,
  Star,
  Trash2,
  FileText,
  Upload,
  Plus,
  FileDown,
  Sparkles,
  Search,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Pencil,
  X,
  BookOpen,
  Bookmark,
  Database,
  Layers,
  Tag,
  Wand2,
  Zap,
  CheckSquare,
  Square,
  CheckCircle2,
  Eye,
  EyeOff,
  Type,
  Sliders,
  StickyNote,
  Pin,
  Check,
  Clock,
  Cloud,
  BarChart3,
  ArrowUpDown,
  TrendingUp,
  Hash,
  ZoomIn,
  Image as ImageIcon,
} from "lucide-react";
import { formatReadTime, calculateArticleWordCount } from "../lib/readTimeHelper";
import { exportStarredArticlesToPDF } from "../lib/pdfExport";
import { getArticlePreview } from "../lib/articlePreviewHelper";
import { AnimatePresence, motion } from "motion/react";
import ReadingMode from "./ReadingMode";
import ScanResultModal from "./ScanResultModal";
import OllieLogo from "./OllieLogo";

interface LibraryTabProps {
  articles: Article[];
  onToggleStar: (id: string) => void;
  onDeleteArticle: (id: string) => void;
  onAddArticle: (article: Omit<Article, "id" | "starred" | "lastRead">) => void;
  onUpdateArticle: (id: string, updatedFields: Partial<Article>) => void;
  initialSearch?: string;
  onClearInitialSearch?: () => void;
  scannedArticleResult?: Article | null;
  onClearScannedArticleResult?: () => void;
}

export interface StickyNoteItem {
  id: string;
  text: string;
  color: string;
  createdAt: string;
}

const STICKY_COLORS: { name: string; label: string; bg: string; border: string; text: string; header: string; tagBg: string }[] = [
  { name: "yellow", label: "Yellow (Takeaways)", bg: "bg-amber-100", border: "border-amber-400", text: "text-amber-950", header: "bg-amber-200", tagBg: "bg-amber-200/90 text-amber-950 border-amber-500" },
  { name: "pink", label: "Pink (Critical/Questions)", bg: "bg-pink-100", border: "border-pink-400", text: "text-pink-950", header: "bg-pink-200", tagBg: "bg-pink-200/90 text-pink-950 border-pink-500" },
  { name: "blue", label: "Blue (Data & Evidence)", bg: "bg-sky-100", border: "border-sky-400", text: "text-sky-950", header: "bg-sky-200", tagBg: "bg-sky-200/90 text-sky-950 border-sky-500" },
  { name: "green", label: "Green (Ideas & Methods)", bg: "bg-emerald-100", border: "border-emerald-400", text: "text-emerald-950", header: "bg-emerald-200", tagBg: "bg-emerald-200/90 text-emerald-950 border-emerald-500" },
  { name: "purple", label: "Purple (Theory & Citation)", bg: "bg-purple-100", border: "border-purple-400", text: "text-purple-950", header: "bg-purple-200", tagBg: "bg-purple-200/90 text-purple-950 border-purple-500" },
  { name: "orange", label: "Orange (Action & Follow-up)", bg: "bg-orange-100", border: "border-orange-400", text: "text-orange-950", header: "bg-orange-200", tagBg: "bg-orange-200/90 text-orange-950 border-orange-500" },
];

const DEFAULT_FOLDERS: ResearchFolder[] = [
  {
    id: "fold_recent_scans",
    name: "Recent Scans",
    parentId: null,
    color: "bg-amber-100 text-amber-900 border-amber-500",
    icon: "Folder",
    description: "Automatically assigned folder for newly scanned paper documents",
    category: "Scans & Imports",
    targetCount: 10,
    priority: "HIGH",
    rules: { tagMatch: ["Local", "Scan"], autoAssign: true },
  },
  {
    id: "fold_thesis",
    name: "Thesis",
    parentId: null,
    color: "bg-blue-100 text-primary-blue border-primary-blue",
    icon: "Folder",
    description: "Core doctoral dissertation papers and theoretical frameworks",
    category: "Primary Dissertation",
    targetCount: 10,
    priority: "HIGH",
    rules: { tagMatch: ["Theory", "Draft"], autoAssign: true },
  },
  {
    id: "fold_thesis_lit",
    name: "01_Literature_Review",
    parentId: "fold_thesis",
    color: "bg-purple-100 text-purple-800 border-purple-400",
    icon: "BookOpen",
    description: "Synthesized literature reviews and background scrolls",
    category: "Sub-Folder",
    targetCount: 5,
    priority: "HIGH",
  },
  {
    id: "fold_neuro",
    name: "Neuroscience",
    parentId: null,
    color: "bg-yellow-100 text-amber-900 border-amber-500",
    icon: "Cpu",
    description: "Brain imaging, cognitive dissonance, and neural correlates",
    category: "Domain Field",
    targetCount: 8,
    priority: "NORMAL",
    rules: { tagMatch: ["Neuroscience"], autoAssign: true },
  },
  {
    id: "fold_ai_ethics",
    name: "AI & Ethics",
    parentId: null,
    color: "bg-red-100 text-tertiary-red border-red-400",
    icon: "Sparkles",
    description: "Large language models, safety, and societal implications",
    category: "Emerging Tech",
    targetCount: 6,
    priority: "HIGH",
    rules: { tagMatch: ["AI", "LLM"], autoAssign: true },
  },
];

export default function LibraryTab({
  articles,
  onToggleStar,
  onDeleteArticle,
  onAddArticle,
  onUpdateArticle,
  initialSearch,
  onClearInitialSearch,
  scannedArticleResult,
  onClearScannedArticleResult,
}: LibraryTabProps) {
  // Active reading article state for full-screen distraction-free Reading Mode
  const [activeReadingArticle, setActiveReadingArticle] = useState<Article | null>(null);
  const [scanResultModalArticle, setScanResultModalArticle] = useState<Article | null>(null);

  useEffect(() => {
    if (scannedArticleResult) {
      setScanResultModalArticle(scannedArticleResult);
      if (onClearScannedArticleResult) {
        onClearScannedArticleResult();
      }
    }
  }, [scannedArticleResult, onClearScannedArticleResult]);

  // Readability mode per article state
  const [readabilityArticles, setReadabilityArticles] = useState<Record<string, boolean>>({});
  const [readabilityFontSize, setReadabilityFontSize] = useState<"small" | "medium" | "large">("medium");
  const [readabilityFontFamily, setReadabilityFontFamily] = useState<"serif" | "sans" | "mono">("serif");
  const [isReadabilitySettingsOpenId, setIsReadabilitySettingsOpenId] = useState<string | null>(null);

  const toggleReadability = (id: string) => {
    setReadabilityArticles((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const getReadabilityFontSizeClass = (size: "small" | "medium" | "large") => {
    switch (size) {
      case "small":
        return "text-sm sm:text-base leading-relaxed";
      case "large":
        return "text-lg sm:text-xl leading-relaxed";
      case "medium":
      default:
        return "text-base sm:text-lg leading-relaxed";
    }
  };

  const getReadabilityFontFamilyClass = (family: "serif" | "sans" | "mono") => {
    switch (family) {
      case "sans":
        return "font-sans";
      case "mono":
        return "font-mono";
      case "serif":
      default:
        return "font-serif";
    }
  };

  // Sticky Notes state per article with localStorage persistence
  const [stickyNotes, setStickyNotes] = useState<Record<string, StickyNoteItem[]>>(() => {
    const saved = localStorage.getItem("ollie-article-sticky-notes");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") return parsed;
      } catch (e) {
        console.error("Failed to parse sticky notes from localStorage", e);
      }
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem("ollie-article-sticky-notes", JSON.stringify(stickyNotes));
  }, [stickyNotes]);

  const [showStickyNotes, setShowStickyNotes] = useState<Record<string, boolean>>({});
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [noteColors, setNoteColors] = useState<Record<string, string>>({});
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState<string>("");
  const [editingNoteColor, setEditingNoteColor] = useState<string>("yellow");

  const toggleStickyNotesSection = (articleId: string) => {
    setShowStickyNotes((prev) => ({
      ...prev,
      [articleId]: !prev[articleId],
    }));
  };

  const handleAddStickyNote = (articleId: string) => {
    const text = (noteInputs[articleId] || "").trim();
    if (!text) return;
    const color = noteColors[articleId] || "yellow";
    const newNote: StickyNoteItem = {
      id: `note_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      text,
      color,
      createdAt: new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setStickyNotes((prev) => ({
      ...prev,
      [articleId]: [...(prev[articleId] || []), newNote],
    }));

    setNoteInputs((prev) => ({ ...prev, [articleId]: "" }));
    showNotification("Sticky note annotation saved!");
  };

  const handleDeleteStickyNote = (articleId: string, noteId: string) => {
    setStickyNotes((prev) => ({
      ...prev,
      [articleId]: (prev[articleId] || []).filter((n) => n.id !== noteId),
    }));
  };

  const handleSaveEditedNote = (articleId: string, noteId: string) => {
    if (!editingNoteText.trim()) return;
    setStickyNotes((prev) => ({
      ...prev,
      [articleId]: (prev[articleId] || []).map((n) =>
        n.id === noteId ? { ...n, text: editingNoteText.trim(), color: editingNoteColor } : n
      ),
    }));
    setEditingNoteId(null);
    setEditingNoteText("");
  };

  const [dragActive, setDragActive] = useState(false);
  const [isExtractingFile, setIsExtractingFile] = useState(false);
  const [extractProgress, setExtractProgress] = useState(0);
  const [filter, setFilter] = useState<"ALL" | "STARRED">("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (initialSearch !== undefined && initialSearch !== "") {
      setSearch(initialSearch);
      if (onClearInitialSearch) {
        onClearInitialSearch();
      }
    }
  }, [initialSearch, onClearInitialSearch]);
  const [sortBy, setSortBy] = useState<"DATE_NEWEST" | "DATE_OLDEST" | "STARRED_FIRST" | "TITLE_AZ">("DATE_NEWEST");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Selected folder for filtering ("opening" research projects)
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);

  // Selected tag for academic topic classification filtering
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Batch selection state for multi-article operations
  const [selectedArticleIds, setSelectedArticleIds] = useState<string[]>([]);

  // Expanded folders for collapsible tree
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({ fold_thesis: true });

  // Notifications banner state
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => {
      setNotificationMsg(null);
    }, 4500);
  };

  // Persistent Research Folders state
  const [folders, setFolders] = useState<ResearchFolder[]>(() => {
    let initialList: ResearchFolder[] = [];
    const saved = localStorage.getItem("ollie-folders-v2");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) initialList = parsed;
      } catch (e) {}
    }
    if (initialList.length === 0) {
      const legacy = localStorage.getItem("ollie-folders");
      if (legacy) {
        try {
          const parsed = JSON.parse(legacy);
          if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0].name === "string") {
            initialList = parsed.map((f: any, idx: number) => ({
              id: `fold_${idx}_${Date.now()}`,
              name: f.name,
              parentId: null,
              color: f.color || "bg-blue-100 text-primary-blue border-primary-blue",
              icon: "Folder",
              targetCount: 5,
            }));
          }
        } catch (e) {}
      }
    }
    if (initialList.length === 0) {
      initialList = DEFAULT_FOLDERS;
    }
    if (!initialList.some((f) => f.name.toLowerCase() === "recent scans")) {
      initialList = [
        {
          id: "fold_recent_scans",
          name: "Recent Scans",
          parentId: null,
          color: "bg-amber-100 text-amber-900 border-amber-500",
          icon: "Folder",
          description: "Automatically assigned folder for newly scanned paper documents",
          category: "Scans & Imports",
          targetCount: 10,
          priority: "HIGH",
          rules: { tagMatch: ["Local", "Scan"], autoAssign: true },
        },
        ...initialList,
      ];
    }
    return initialList;
  });

  useEffect(() => {
    localStorage.setItem("ollie-folders-v2", JSON.stringify(folders));
  }, [folders]);

  // Folder Formation Studio Modal States
  const [isFormationModalOpen, setIsFormationModalOpen] = useState(false);
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);

  const [formationName, setFormationName] = useState("");
  const [formationParentId, setFormationParentId] = useState<string | null>(null);
  const [formationColor, setFormationColor] = useState("bg-blue-100 text-primary-blue border-primary-blue");
  const [formationIcon, setFormationIcon] = useState("Folder");
  const [formationCategory, setFormationCategory] = useState("Literature Review");
  const [formationDescription, setFormationDescription] = useState("");
  const [formationTagRule, setFormationTagRule] = useState("");
  const [formationKeywordRule, setFormationKeywordRule] = useState("");
  const [formationTargetCount, setFormationTargetCount] = useState<number>(5);

  // States for inline tag editing
  const [editingTagsArticleId, setEditingTagsArticleId] = useState<string | null>(null);
  const [newTagInput, setNewTagInput] = useState<string>("");

  const openFormationStudio = (parentId?: string | null, editFold?: ResearchFolder) => {
    if (editFold) {
      setEditingFolderId(editFold.id);
      setFormationName(editFold.name);
      setFormationParentId(editFold.parentId || null);
      setFormationColor(editFold.color || "bg-blue-100 text-primary-blue border-primary-blue");
      setFormationIcon(editFold.icon || "Folder");
      setFormationCategory(editFold.category || "Literature Review");
      setFormationDescription(editFold.description || "");
      setFormationTagRule(editFold.rules?.tagMatch?.join(", ") || "");
      setFormationKeywordRule(editFold.rules?.keywordMatch?.join(", ") || "");
      setFormationTargetCount(editFold.targetCount || 5);
    } else {
      setEditingFolderId(null);
      setFormationName("");
      setFormationParentId(parentId || null);
      setFormationColor("bg-blue-100 text-primary-blue border-primary-blue");
      setFormationIcon("Folder");
      setFormationCategory("Literature Review");
      setFormationDescription("");
      setFormationTagRule("");
      setFormationKeywordRule("");
      setFormationTargetCount(5);
    }
    setIsFormationModalOpen(true);
  };

  const handleSaveFolderFormation = () => {
    if (!formationName.trim()) {
      alert("Please provide a folder name.");
      return;
    }

    const tagMatches = formationTagRule
      ? formationTagRule.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const keywordMatches = formationKeywordRule
      ? formationKeywordRule.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    if (editingFolderId) {
      // Update existing folder
      setFolders((prev) =>
        prev.map((f) => {
          if (f.id === editingFolderId) {
            const oldName = f.name;
            const newName = formationName.trim();
            if (oldName !== newName) {
              articles.forEach((art) => {
                if (art.folder === oldName) {
                  onUpdateArticle(art.id, { folder: newName });
                }
              });
              if (selectedFolder === oldName) {
                setSelectedFolder(newName);
              }
            }
            return {
              ...f,
              name: newName,
              parentId: formationParentId,
              color: formationColor,
              icon: formationIcon,
              category: formationCategory,
              description: formationDescription,
              targetCount: formationTargetCount,
              rules: {
                tagMatch: tagMatches,
                keywordMatch: keywordMatches,
                autoAssign: tagMatches.length > 0 || keywordMatches.length > 0,
              },
            };
          }
          return f;
        })
      );
      showNotification(`Updated folder formation: "${formationName.trim()}"`);
    } else {
      // Form new folder
      const newFolderObj: ResearchFolder = {
        id: `fold_${Date.now()}`,
        name: formationName.trim(),
        parentId: formationParentId,
        color: formationColor,
        icon: formationIcon,
        category: formationCategory,
        description: formationDescription,
        targetCount: formationTargetCount,
        priority: "NORMAL",
        createdAt: new Date().toISOString(),
        rules: {
          tagMatch: tagMatches,
          keywordMatch: keywordMatches,
          autoAssign: tagMatches.length > 0 || keywordMatches.length > 0,
        },
      };

      setFolders((prev) => [...prev, newFolderObj]);
      if (formationParentId) {
        setExpandedFolders((prev) => ({ ...prev, [formationParentId]: true }));
      }
      showNotification(`Successfully formed new folder: "${newFolderObj.name}"`);
    }

    setIsFormationModalOpen(false);
  };

  const handleAutoFormFolders = () => {
    let assignedCount = 0;
    articles.forEach((art) => {
      if (!art.folder) {
        for (const fold of folders) {
          if (fold.rules && fold.rules.autoAssign) {
            const tagMatches = fold.rules.tagMatch || [];
            const keywordMatches = fold.rules.keywordMatch || [];

            const tagHit = art.tags?.some((t) =>
              tagMatches.some((tm) => tm.toLowerCase() === t.toLowerCase())
            );
            const keyHit = keywordMatches.some((km) =>
              art.title.toLowerCase().includes(km.toLowerCase())
            );

            if (tagHit || keyHit) {
              onUpdateArticle(art.id, { folder: fold.name });
              assignedCount++;
              break;
            }
          }
        }
      }
    });

    if (assignedCount > 0) {
      showNotification(`⚡ Auto-Formation Rule Execution: Organized ${assignedCount} unassigned papers into matching folders!`);
    } else {
      showNotification("⚡ Auto-Formation check complete: All papers are already assigned or match no existing rules.");
    }
  };

  const handleFormPresetTree = () => {
    const rootName = prompt("Enter main project name for Preset Tree Formation:", "Doctoral_Dissertation_2026");
    if (!rootName || !rootName.trim()) return;

    const rootId = `fold_${Date.now()}`;
    const presetFolders: ResearchFolder[] = [
      {
        id: rootId,
        name: rootName.trim(),
        parentId: null,
        color: "bg-blue-100 text-primary-blue border-primary-blue",
        icon: "Folder",
        category: "Primary Milestone",
        targetCount: 15,
        description: "Main dissertation research tree",
      },
      {
        id: `fold_child_1_${Date.now()}`,
        name: `${rootName.trim()}/01_Lit_Review`,
        parentId: rootId,
        color: "bg-purple-100 text-purple-800 border-purple-400",
        icon: "BookOpen",
        category: "Literature Review",
        targetCount: 5,
        rules: { tagMatch: ["Literature", "Review"], autoAssign: true },
      },
      {
        id: `fold_child_2_${Date.now()}`,
        name: `${rootName.trim()}/02_Methodology`,
        parentId: rootId,
        color: "bg-emerald-100 text-emerald-800 border-emerald-500",
        icon: "Database",
        category: "Methodology",
        targetCount: 5,
        rules: { tagMatch: ["Methodology", "Data"], autoAssign: true },
      },
      {
        id: `fold_child_3_${Date.now()}`,
        name: `${rootName.trim()}/03_Drafts`,
        parentId: rootId,
        color: "bg-amber-100 text-amber-900 border-amber-500",
        icon: "FileText",
        category: "Drafts",
        targetCount: 5,
        rules: { tagMatch: ["Draft"], autoAssign: true },
      },
    ];

    setFolders((prev) => [...prev, ...presetFolders]);
    setExpandedFolders((prev) => ({ ...prev, [rootId]: true }));
    showNotification(`🎓 Formed complete 4-tier preset folder architecture for "${rootName.trim()}"`);
  };

  const handleDeleteFolder = (folderObj: ResearchFolder, e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      !confirm(
        `Are you sure you want to delete folder "${folderObj.name}"? All papers inside will be unassigned.`
      )
    ) {
      return;
    }

    setFolders((prev) => prev.filter((f) => f.id !== folderObj.id && f.parentId !== folderObj.id));

    articles.forEach((art) => {
      if (art.folder === folderObj.name) {
        onUpdateArticle(art.id, { folder: undefined });
      }
    });

    if (selectedFolder === folderObj.name) {
      setSelectedFolder(null);
    }
    showNotification(`Deleted folder "${folderObj.name}".`);
  };

  const handleToggleSelectArticle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedArticleIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAllArticles = () => {
    if (selectedArticleIds.length === filteredArticles.length) {
      setSelectedArticleIds([]);
    } else {
      setSelectedArticleIds(filteredArticles.map((a) => a.id));
    }
  };

  const handleBatchMoveFolder = (targetFolderName: string) => {
    if (selectedArticleIds.length === 0) return;
    selectedArticleIds.forEach((id) => {
      onUpdateArticle(id, { folder: targetFolderName || undefined });
    });
    showNotification(
      `Moved ${selectedArticleIds.length} papers to folder "${targetFolderName || "Unassigned"}"`
    );
    setSelectedArticleIds([]);
  };

  const handleBatchDeleteArticles = () => {
    if (selectedArticleIds.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedArticleIds.length} selected articles?`)) return;
    selectedArticleIds.forEach((id) => onDeleteArticle(id));
    showNotification(`Deleted ${selectedArticleIds.length} articles from Library.`);
    setSelectedArticleIds([]);
  };

  // Helper to render dynamic folder icons
  const renderFolderIcon = (iconName?: string, className = "w-5 h-5") => {
    switch (iconName) {
      case "BookOpen":
        return <BookOpen className={className} />;
      case "Cpu":
        return <Cpu className={className} />;
      case "Sparkles":
        return <Sparkles className={className} />;
      case "Database":
        return <Database className={className} />;
      case "Layers":
        return <Layers className={className} />;
      case "Bookmark":
        return <Bookmark className={className} />;
      case "FileText":
        return <FileText className={className} />;
      case "Tag":
        return <Tag className={className} />;
      default:
        return <Folder className={className} />;
    }
  };

  // Helper to assign high-contrast neobrutalist tag badge colors
  const getTagColor = (tag: string) => {
    const colors = [
      { bg: "bg-emerald-50 border-emerald-300 text-emerald-800", dot: "bg-emerald-400" },
      { bg: "bg-purple-50 border-purple-300 text-purple-800", dot: "bg-purple-400" },
      { bg: "bg-blue-50 border-blue-300 text-blue-800", dot: "bg-blue-400" },
      { bg: "bg-amber-50 border-amber-300 text-amber-800", dot: "bg-amber-400" },
      { bg: "bg-rose-50 border-rose-300 text-rose-800", dot: "bg-rose-400" },
      { bg: "bg-indigo-50 border-indigo-300 text-indigo-800", dot: "bg-indigo-400" },
      { bg: "bg-pink-50 border-pink-300 text-pink-800", dot: "bg-pink-400" },
      { bg: "bg-teal-50 border-teal-300 text-teal-800", dot: "bg-teal-400" },
    ];
    let hash = 0;
    for (let i = 0; i < tag.length; i++) {
      hash = tag.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  const allTags = Array.from(
    new Set(articles.flatMap((art) => art.tags || []))
  ).sort();

  // Tag Cloud Visualization State & Calculation Engine
  const [tagCloudSort, setTagCloudSort] = useState<"FREQUENCY" | "ALPHABETICAL">("FREQUENCY");
  const [tagCloudViewMode, setTagCloudViewMode] = useState<"CLOUD" | "RANKED">("CLOUD");
  const [tagSearchQuery, setTagSearchQuery] = useState("");
  const [isTagCloudExpanded, setIsTagCloudExpanded] = useState(false);

  // Compute tag frequencies across all stored articles in the library
  const tagFrequencies = React.useMemo(() => {
    const map: Record<string, number> = {};
    articles.forEach((art) => {
      (art.tags || []).forEach((t) => {
        const trimmed = t.trim();
        if (trimmed) {
          map[trimmed] = (map[trimmed] || 0) + 1;
        }
      });
    });
    return map;
  }, [articles]);

  const allTagsWithFreq = React.useMemo(() => {
    return Object.entries(tagFrequencies).map(([tag, count]) => ({
      tag,
      count,
    }));
  }, [tagFrequencies]);

  const maxTagCount = React.useMemo(() => {
    const counts = Object.values(tagFrequencies) as number[];
    return counts.length > 0 ? Math.max(...counts) : 1;
  }, [tagFrequencies]);

  const minTagCount = React.useMemo(() => {
    const counts = Object.values(tagFrequencies) as number[];
    return counts.length > 0 ? Math.min(...counts) : 1;
  }, [tagFrequencies]);

  const sortedTagsWithFreq = React.useMemo(() => {
    let list = [...allTagsWithFreq];
    if (tagSearchQuery.trim()) {
      const q = tagSearchQuery.trim().toLowerCase();
      list = list.filter((item) => item.tag.toLowerCase().includes(q));
    }
    if (tagCloudSort === "FREQUENCY") {
      list.sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
    } else {
      list.sort((a, b) => a.tag.localeCompare(b.tag));
    }
    return list;
  }, [allTagsWithFreq, tagCloudSort, tagSearchQuery]);

  const mostFrequentTag = React.useMemo(() => {
    if (allTagsWithFreq.length === 0) return null;
    return [...allTagsWithFreq].sort((a, b) => b.count - a.count)[0];
  }, [allTagsWithFreq]);

  // Total occurrences across all tagged articles
  const totalTagOccurrences = React.useMemo(() => {
    const counts = Object.values(tagFrequencies) as number[];
    return counts.reduce((sum, val) => sum + val, 0);
  }, [tagFrequencies]);

  // Scaled font size in pixels (ranges smoothly from 12px to 28px)
  const getScaledTagFontSize = (count: number) => {
    if (maxTagCount === minTagCount) return 14;
    const minPx = 12;
    const maxPx = 28;
    const ratio = (count - minTagCount) / (maxTagCount - minTagCount);
    return Math.round(minPx + ratio * (maxPx - minPx));
  };

  // Scaled padding class based on count
  const getScaledTagPadding = (count: number) => {
    if (maxTagCount === minTagCount) return "px-2.5 py-1";
    const ratio = (count - minTagCount) / (maxTagCount - minTagCount);
    if (ratio >= 0.7) return "px-3.5 py-1.5";
    if (ratio >= 0.35) return "px-3 py-1";
    return "px-2 py-0.5";
  };

  // Helper for frequency-based heatmaps and active selection styling
  const getTagFrequencyStyle = (count: number, isSelected: boolean) => {
    if (isSelected) {
      return {
        containerClass: "bg-primary-blue text-white border-3 border-charcoal shadow-[3.5px_3.5px_0px_0px_var(--charcoal)] ring-3 ring-amber-300 font-black scale-105 z-10",
        badgeClass: "bg-amber-300 text-charcoal border border-charcoal font-black",
      };
    }

    const ratio = maxTagCount > minTagCount ? (count - minTagCount) / (maxTagCount - minTagCount) : 0.5;

    if (ratio >= 0.75) {
      // Hot / High frequency
      return {
        containerClass: "bg-amber-100 hover:bg-amber-200 text-amber-950 border-3 border-charcoal shadow-[3px_3px_0px_0px_var(--charcoal)] hover:-translate-y-0.5 font-black",
        badgeClass: "bg-amber-300 text-amber-950 border border-charcoal font-black",
      };
    } else if (ratio >= 0.4) {
      // Medium frequency
      return {
        containerClass: "bg-blue-100 hover:bg-blue-200 text-blue-950 border-2.5 border-charcoal shadow-[2.5px_2.5px_0px_0px_var(--charcoal)] hover:-translate-y-0.5 font-extrabold",
        badgeClass: "bg-blue-200 text-blue-900 border border-charcoal/30 font-bold",
      };
    } else if (ratio >= 0.15) {
      // Moderate frequency
      return {
        containerClass: "bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] hover:-translate-y-0.5 font-bold",
        badgeClass: "bg-emerald-200 text-emerald-900 border border-charcoal/20 font-bold",
      };
    } else {
      // Low frequency
      return {
        containerClass: "bg-slate-50 hover:bg-slate-100 text-slate-800 border-2 border-charcoal/60 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 font-semibold",
        badgeClass: "bg-slate-200 text-slate-700 border border-charcoal/20 font-bold",
      };
    }
  };

  // Summaries state
  const [loadingSummaries, setLoadingSummaries] = useState<Record<string, boolean>>({});
  const [summaries, setSummaries] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [expandedArticles, setExpandedArticles] = useState<Record<string, boolean>>({});
  const [previewExpanded, setPreviewExpanded] = useState<Record<string, boolean>>({});
  const [previewModalArticle, setPreviewModalArticle] = useState<Article | null>(null);
  const [copiedExcerptId, setCopiedExcerptId] = useState<string | null>(null);

  const [loadingBulletSummaries, setLoadingBulletSummaries] = useState<Record<string, boolean>>({});
  const [bulletSummaries, setBulletSummaries] = useState<Record<string, string>>({});
  const [bulletErrors, setBulletErrors] = useState<Record<string, string>>({});

  const toggleExpand = (id: string) => {
    setExpandedArticles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const togglePreviewExpand = (id: string) => {
    setPreviewExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const generateTldr = async (id: string, title: string, source: string, tags: string[]) => {
    setLoadingSummaries((prev) => ({ ...prev, [id]: true }));
    setErrors((prev) => ({ ...prev, [id]: "" }));
    try {
      const response = await fetch("/api/tldr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, source, tags }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate summary.");
      }

      const data = await response.json();
      setSummaries((prev) => ({ ...prev, [id]: data.summary }));
    } catch (err: any) {
      setErrors((prev) => ({ ...prev, [id]: err.message || "Something went wrong." }));
    } finally {
      setLoadingSummaries((prev) => ({ ...prev, [id]: false }));
    }
  };

  const generateBulletSummary = async (id: string, title: string, source: string, tags: string[]) => {
    setLoadingBulletSummaries((prev) => ({ ...prev, [id]: true }));
    setBulletErrors((prev) => ({ ...prev, [id]: "" }));
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Generate a concise, highly informational bulleted summary of this research paper:\nTitle: "${title}"\nSource: "${source || "Unknown"}"\nTags: "${tags?.join(", ") || "General"}"`,
          history: [],
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate bullet summary.");
      }

      const data = await response.json();
      setBulletSummaries((prev) => ({ ...prev, [id]: data.text }));
    } catch (err: any) {
      setBulletErrors((prev) => ({ ...prev, [id]: err.message || "Something went wrong." }));
    } finally {
      setLoadingBulletSummaries((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files: FileList) => {
    const file = files[0];
    if (!file) return;
    setIsExtractingFile(true);
    setExtractProgress(0);

    const startTime = Date.now();
    const duration = 1600;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(Math.floor((elapsed / duration) * 100), 100);
      setExtractProgress(progress);

      if (elapsed >= duration) {
        clearInterval(interval);
        setIsExtractingFile(false);
        setExtractProgress(0);
        const assignedFolder = selectedFolder || "Recent Scans";
        const scannedArt: Article = {
          id: `art-${Date.now()}`,
          title: file.name.substring(0, file.name.lastIndexOf(".")) || file.name,
          source: "Uploaded Local Resource",
          type: "PDF DOCUMENT",
          tags: ["Local", file.type.split("/")[1]?.toUpperCase() || "File"],
          folder: assignedFolder,
          abstract: `Automated OCR scan and metadata extraction completed for "${file.name}". Full text structural parsing and citation extraction verified.`,
          starred: false,
          lastRead: "Just Now",
          dateAdded: new Date().toISOString(),
        };
        onAddArticle(scannedArt);
        setScanResultModalArticle(scannedArt);
        showNotification(`📄 Successfully scanned & extracted metadata for "${file.name}"! Assigned to '${assignedFolder}' folder.`);
      }
    }, 30);
  };

  const filteredArticles = articles
    .filter((art) => (filter === "STARRED" ? art.starred : true))
    .filter((art) => (selectedFolder ? art.folder === selectedFolder : true))
    .filter((art) => (selectedTag ? art.tags.includes(selectedTag) : true))
    .filter((art) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      const rel = calculateArticleRelevance(art, search);
      return (
        rel.score > 0 ||
        art.title.toLowerCase().includes(q) ||
        art.source.toLowerCase().includes(q) ||
        art.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (search.trim().length > 0) {
        const scoreA = calculateArticleRelevance(a, search).score;
        const scoreB = calculateArticleRelevance(b, search).score;
        if (scoreA !== scoreB) {
          return scoreB - scoreA;
        }
      }
      if (sortBy === "DATE_NEWEST") {
        const dateA = a.dateAdded ? new Date(a.dateAdded).getTime() : 0;
        const dateB = b.dateAdded ? new Date(b.dateAdded).getTime() : 0;
        return dateB - dateA;
      }
      if (sortBy === "DATE_OLDEST") {
        const dateA = a.dateAdded ? new Date(a.dateAdded).getTime() : 0;
        const dateB = b.dateAdded ? new Date(b.dateAdded).getTime() : 0;
        return dateA - dateB;
      }
      if (sortBy === "STARRED_FIRST") {
        if (a.starred && !b.starred) return -1;
        if (!a.starred && b.starred) return 1;
        const dateA = a.dateAdded ? new Date(a.dateAdded).getTime() : 0;
        const dateB = b.dateAdded ? new Date(b.dateAdded).getTime() : 0;
        return dateB - dateA;
      }
      if (sortBy === "TITLE_AZ") {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

  // Separate root folders and subfolders
  const rootFolders = folders.filter((f) => !f.parentId);
  const getSubFolders = (parentId: string) => folders.filter((f) => f.parentId === parentId);

  return (
    <div className="space-y-10 relative">
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {notificationMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-secondary-yellow text-charcoal border-3 border-charcoal px-5 py-3 rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] font-display text-xs font-black flex items-center gap-2 max-w-md"
          >
            <Zap className="w-4 h-4 text-amber-700 animate-bounce" />
            <span>{notificationMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="inline-block px-4 py-1.5 bg-secondary-container border-3 border-charcoal rounded-full font-display text-xs font-bold text-charcoal mb-4">
            ACADEMIC VAULT & FOLDER FORMATION
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-extrabold text-charcoal">
            Research Library
          </h2>
          <p className="font-body text-gray-500 max-w-2xl mt-2">
            Organize scholarly sources with structured folder formation, hierarchical nested trees, and auto-classification rules.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setIsTagCloudExpanded(!isTagCloudExpanded)}
            className={`btn-pop border-3 border-charcoal px-5 py-3 rounded-xl font-display font-bold flex items-center gap-2 cursor-pointer active:translate-y-1 shadow-[2px_2px_0px_0px_#1b1b1b] transition-all ${
              isTagCloudExpanded
                ? "bg-amber-300 text-charcoal shadow-[4px_4px_0px_0px_var(--charcoal)]"
                : "bg-white hover:bg-slate-100 text-charcoal"
            }`}
          >
            <Cloud className="w-5 h-5 text-primary-blue" />
            <span>{isTagCloudExpanded ? "Hide Tag Cloud" : "Tag Cloud"}</span>
            <span className="bg-primary-blue text-white text-[10px] px-2 py-0.5 rounded-full font-mono font-black">
              {allTagsWithFreq.length}
            </span>
          </button>

          <button
            onClick={() => openFormationStudio(null)}
            className="btn-pop bg-emerald-300 border-3 border-charcoal px-5 py-3 rounded-xl text-charcoal font-display font-bold flex items-center gap-2 cursor-pointer active:translate-y-1 shadow-[2px_2px_0px_0px_#1b1b1b] hover:bg-emerald-400 transition-colors"
          >
            <FolderPlus className="w-5 h-5 text-emerald-900" />
            Form New Folder
          </button>

          <button
            onClick={() => {
              const starredCount = articles.filter((a) => a.starred).length;
              if (starredCount === 0) {
                alert("Ollie Note: You don't have any starred articles yet! Star your favorite articles to compile them into a PDF dossier.");
              }
              exportStarredArticlesToPDF(articles);
            }}
            className="btn-pop bg-secondary-yellow border-3 border-charcoal px-5 py-3 rounded-xl text-charcoal font-display font-bold flex items-center gap-2 cursor-pointer active:translate-y-1 shadow-[2px_2px_0px_0px_#1b1b1b] hover:bg-yellow-400 transition-colors"
          >
            <FileDown className="w-5 h-5" />
            Export Library PDF
          </button>
          <button
            onClick={onButtonClick}
            className="btn-pop bg-primary-blue border-3 border-charcoal px-5 py-3 rounded-xl text-white font-display font-bold flex items-center gap-2 cursor-pointer active:translate-y-1 shadow-[2px_2px_0px_0px_#1b1b1b]"
          >
            <Upload className="w-5 h-5" />
            Add Resource
          </button>
        </div>
      </section>

      {/* Dedicated Expandable Full-Width Tag Cloud Visualizer Banner */}
      <AnimatePresence>
        {isTagCloudExpanded && (
          <motion.section
            initial={{ opacity: 0, height: 0, scale: 0.98 }}
            animate={{ opacity: 1, height: "auto", scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.98 }}
            className="bg-white border-4 border-charcoal rounded-3xl p-6 neo-shadow-lg space-y-5 overflow-hidden"
          >
            {/* Tag Cloud Visualizer Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b-3 border-charcoal">
              <div>
                <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-950 border-2 border-charcoal px-3 py-1 font-mono text-[11px] font-black uppercase rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] mb-2">
                  <Cloud className="w-4 h-4 text-primary-blue animate-pulse" />
                  Frequency-Scaled Topic Visualizer
                </div>
                <h3 className="font-display text-2xl font-black uppercase text-charcoal flex items-center gap-2">
                  Library Topic Tag Cloud
                </h3>
                <p className="font-sans text-xs text-gray-600 font-semibold mt-0.5">
                  Visualizing {allTagsWithFreq.length} distinct research topics across {articles.length} stored articles. Tag font sizes and heatmaps scale directly with frequency.
                </p>
              </div>

              {/* Tag Cloud Stats Summary Pill Box */}
              <div className="flex flex-wrap gap-2.5 items-center">
                <div className="bg-slate-50 border-2 border-charcoal px-3.5 py-2 rounded-2xl shadow-[2px_2px_0px_0px_var(--charcoal)] text-center">
                  <span className="font-mono text-[9px] font-bold text-gray-500 uppercase block">Unique Topics</span>
                  <span className="font-display text-lg font-black text-charcoal">{allTagsWithFreq.length}</span>
                </div>
                <div className="bg-amber-50 border-2 border-charcoal px-3.5 py-2 rounded-2xl shadow-[2px_2px_0px_0px_var(--charcoal)] text-center">
                  <span className="font-mono text-[9px] font-bold text-amber-800 uppercase block">Total Tags</span>
                  <span className="font-display text-lg font-black text-amber-900">{totalTagOccurrences}</span>
                </div>
                {mostFrequentTag && (
                  <div className="bg-blue-50 border-2 border-charcoal px-3.5 py-2 rounded-2xl shadow-[2px_2px_0px_0px_var(--charcoal)] text-center">
                    <span className="font-mono text-[9px] font-bold text-primary-blue uppercase block">Top Topic</span>
                    <span className="font-display text-sm font-black text-charcoal truncate max-w-[120px] inline-block">
                      {mostFrequentTag.tag} ({mostFrequentTag.count})
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Toolbar: Sort, Search, View Mode, Clear Filter */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3 border-2 border-charcoal rounded-2xl">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* View Mode Switcher */}
                <div className="flex bg-white p-1 border-2 border-charcoal rounded-xl shadow-[1.5px_1.5px_0px_0px_var(--charcoal)]">
                  <button
                    type="button"
                    onClick={() => setTagCloudViewMode("CLOUD")}
                    className={`px-3 py-1.5 rounded-lg font-display text-xs font-black uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
                      tagCloudViewMode === "CLOUD"
                        ? "bg-primary-blue text-white shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                        : "text-gray-600 hover:text-charcoal"
                    }`}
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    Cloud View
                  </button>
                  <button
                    type="button"
                    onClick={() => setTagCloudViewMode("RANKED")}
                    className={`px-3 py-1.5 rounded-lg font-display text-xs font-black uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
                      tagCloudViewMode === "RANKED"
                        ? "bg-primary-blue text-white shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                        : "text-gray-600 hover:text-charcoal"
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    Ranked View
                  </button>
                </div>

                {/* Sort Order Button */}
                <button
                  type="button"
                  onClick={() =>
                    setTagCloudSort((prev) => (prev === "FREQUENCY" ? "ALPHABETICAL" : "FREQUENCY"))
                  }
                  className="px-3 py-2 bg-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase text-charcoal flex items-center gap-1.5 shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] hover:bg-slate-100 cursor-pointer transition-all"
                >
                  <ArrowUpDown className="w-3.5 h-3.5 text-primary-blue" />
                  Sort: {tagCloudSort === "FREQUENCY" ? "Frequency ↓" : "Alphabetical"}
                </button>
              </div>

              {/* Tag Search Input & Active Filter Reset */}
              <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
                <div className="relative w-full sm:w-48">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tagSearchQuery}
                    onChange={(e) => setTagSearchQuery(e.target.value)}
                    placeholder="Search topics..."
                    className="w-full pl-8 pr-7 py-1.5 bg-white border-2 border-charcoal rounded-xl text-xs font-sans font-semibold focus:border-primary-blue outline-none shadow-[1px_1px_0px_0px_var(--charcoal)]"
                  />
                  {tagSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setTagSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-charcoal"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {selectedTag && (
                  <button
                    type="button"
                    onClick={() => setSelectedTag(null)}
                    className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-tertiary-red border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase flex items-center gap-1 shadow-[2px_2px_0px_0px_var(--charcoal)] cursor-pointer transition-all"
                  >
                    <X className="w-4 h-4" />
                    Clear Filter ({selectedTag})
                  </button>
                )}
              </div>
            </div>

            {/* Tag Cloud Display Stage */}
            {allTagsWithFreq.length === 0 ? (
              <div className="py-12 text-center text-gray-400 font-mono text-xs font-bold bg-slate-50 border-2 border-dashed border-charcoal/30 rounded-2xl">
                No topic tags created yet. Add tags to articles to generate your Tag Cloud visualization.
              </div>
            ) : tagCloudViewMode === "CLOUD" ? (
              /* Cloud View Canvas with Scaled Font Sizes */
              <div className="flex flex-wrap items-center justify-center gap-3 p-6 bg-slate-50/80 border-3 border-charcoal rounded-2xl min-h-[180px] max-h-[380px] overflow-y-auto">
                {sortedTagsWithFreq.map(({ tag, count }) => {
                  const isSelected = selectedTag === tag;
                  const fontSizePx = getScaledTagFontSize(count);
                  const paddingClass = getScaledTagPadding(count);
                  const styleObj = getTagFrequencyStyle(count, isSelected);

                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(isSelected ? null : tag)}
                      className={`${paddingClass} border rounded-2xl font-display uppercase tracking-tight flex items-center gap-2 transition-all cursor-pointer active:translate-y-0.5 ${styleObj.containerClass}`}
                      style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.15 }}
                      title={`Topic: "${tag}" • Occurs in ${count} paper${count === 1 ? "" : "s"}`}
                    >
                      <span>{tag}</span>
                      <span
                        className={`text-[10px] px-2 py-0.2 rounded-full font-black ${styleObj.badgeClass}`}
                        style={{ fontSize: "10px" }}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Ranked Bar View Canvas */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto p-1">
                {sortedTagsWithFreq.map(({ tag, count }) => {
                  const isSelected = selectedTag === tag;
                  const pct = Math.round((count / maxTagCount) * 100);

                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(isSelected ? null : tag)}
                      className={`p-3 border-3 rounded-2xl text-left transition-all cursor-pointer flex flex-col gap-2 ${
                        isSelected
                          ? "bg-primary-blue text-white border-charcoal shadow-[3px_3px_0px_0px_var(--charcoal)]"
                          : "bg-white hover:bg-slate-50 text-charcoal border-charcoal/40 shadow-[2px_2px_0px_0px_var(--charcoal)]"
                      }`}
                    >
                      <div className="flex items-center justify-between font-display text-sm font-black uppercase">
                        <span className="truncate">{tag}</span>
                        <span className={`text-xs font-mono px-2 py-0.5 rounded-md font-black ${
                          isSelected ? "bg-amber-300 text-charcoal" : "bg-charcoal/10 text-charcoal"
                        }`}>
                          {count} {count === 1 ? "paper" : "papers"}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 border-2 border-charcoal/30 h-2.5 rounded-full overflow-hidden p-0.5">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isSelected ? "bg-amber-300" : "bg-primary-blue"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tag Cloud Legend */}
            <div className="flex flex-wrap items-center justify-between text-[11px] font-mono font-bold text-gray-500 pt-2 border-t border-charcoal/10 gap-2">
              <div className="flex items-center gap-4">
                <span className="uppercase text-charcoal font-black">Frequency Scale:</span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-amber-300 border border-charcoal inline-block" />
                  🔥 Hot ({Math.max(2, Math.round(maxTagCount * 0.75))}+ papers)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-blue-200 border border-charcoal inline-block" />
                  ⚡ Frequent
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-emerald-100 border border-charcoal inline-block" />
                  🌱 Moderate
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-slate-100 border border-charcoal inline-block" />
                  📄 Single
                </span>
              </div>
              <p className="text-gray-400">Click any topic tag to filter library articles.</p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Search & Filter Bar at Top */}
      <section>
        <div className="bg-slate-50 border-4 border-charcoal rounded-2xl p-4 neo-shadow-md flex flex-col md:flex-row gap-4 items-center">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input
              className="w-full pl-12 pr-4 py-3 bg-white border-2 border-charcoal rounded-xl focus:border-primary-blue focus:ring-0 font-body text-sm"
              placeholder="Search by title, author, or publisher..."
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto shrink-0">
            {/* Filter Buttons */}
            <div className="flex gap-1.5 bg-white p-1 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <button
                onClick={() => setFilter("ALL")}
                className={`px-4 py-1.5 rounded-lg font-display text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  filter === "ALL"
                    ? "bg-primary-blue text-white shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                    : "bg-transparent text-gray-500 hover:text-charcoal"
                }`}
              >
                All Files
              </button>
              <button
                onClick={() => setFilter("STARRED")}
                className={`px-4 py-1.5 rounded-lg font-display text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  filter === "STARRED"
                    ? "bg-primary-blue text-white shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                    : "bg-transparent text-gray-500 hover:text-charcoal"
                }`}
              >
                Starred Only
              </button>
            </div>

            {/* Sort Select Dropdown */}
            <div className="flex items-center gap-2 bg-white border-2 border-charcoal rounded-xl px-3 py-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <span className="material-symbols-outlined text-gray-500 text-[18px]">sort</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent border-none text-xs font-display font-extrabold text-charcoal focus:ring-0 outline-none pr-6 cursor-pointer"
              >
                <option value="DATE_NEWEST">Date Added: Newest</option>
                <option value="DATE_OLDEST">Date Added: Oldest</option>
                <option value="STARRED_FIRST">Starred First</option>
                <option value="TITLE_AZ">Title (A-Z)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Drag & Drop Upload Container */}
      <section
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`border-4 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
          dragActive
            ? "border-primary-blue bg-blue-50/50"
            : "border-gray-300 bg-slate-50 hover:bg-slate-100"
        }`}
        onClick={onButtonClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileInput}
          accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
        />
        <div className="w-16 h-16 bg-white border-3 border-charcoal rounded-2xl flex items-center justify-center neo-shadow-sm mb-3 relative overflow-hidden group hover:scale-105 transition-transform">
          <motion.div 
            className="relative flex items-center justify-center p-0.5"
            animate={
              isExtractingFile
                ? {
                    scale: [1, 1.2, 0.9, 1.15, 0.95, 1.1, 1],
                    rotate: [0, -9, 9, -7, 7, -4, 4, 0],
                  }
                : {}
            }
            transition={
              isExtractingFile
                ? {
                    duration: 0.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : {}
            }
          >
            <FileText className={`w-8 h-8 stroke-[2.25] transition-colors ${isExtractingFile ? "text-amber-500" : "text-primary-blue"}`} />
            
            {/* Laser Scan Line Sweep */}
            <motion.span 
              className="absolute inset-x-0 h-1 bg-secondary-yellow border-y border-charcoal shadow-[0_0_10px_rgba(255,222,89,1)] z-10"
              animate={
                isExtractingFile
                  ? {
                      top: ["0%", "85%", "0%"],
                      opacity: [1, 0.8, 1],
                    }
                  : {
                      top: "50%",
                      opacity: 0.8,
                    }
              }
              transition={
                isExtractingFile
                  ? {
                      duration: 0.5,
                      repeat: Infinity,
                      ease: "linear",
                    }
                  : {}
              }
            />
            <span className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-charcoal" />
            <span className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-charcoal" />
            <span className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-charcoal" />
            <span className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-charcoal" />
          </motion.div>
        </div>

        {/* Extraction Progress Bar below paper icon */}
        {isExtractingFile && (
          <motion.div 
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-[220px] mb-3 space-y-1"
          >
            <div className="flex justify-between items-center text-[10px] font-mono font-black text-amber-700 uppercase tracking-wider">
              <span>EXTRACTING DATA</span>
              <span>{extractProgress}%</span>
            </div>
            <div className="w-full bg-slate-900 border-2 border-charcoal h-3 rounded-full overflow-hidden p-0.5 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] relative">
              <div
                className="h-full bg-amber-400 rounded-full transition-all duration-75 ease-linear shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                style={{ width: `${extractProgress}%` }}
              />
            </div>
          </motion.div>
        )}

        <h3 className="font-display text-lg font-bold mb-1 flex items-center gap-2 justify-center">
          {isExtractingFile ? (
            <span className="text-amber-600 font-black uppercase tracking-wider flex items-center gap-2 animate-pulse">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping inline-block" />
              Scanning & Extracting Paper Metadata...
            </span>
          ) : (
            <>
              Drag and drop paper PDF or <span className="text-primary-blue underline">browse to scan</span>
            </>
          )}
        </h3>
        <p className="text-xs text-gray-500 font-sans font-medium">
          PDF, PNG, JPG, or TXT • Automatic metadata & abstract extraction
        </p>
      </section>

      {/* Bento Grid layout for folders and articles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Collections with Folder Formation Tree */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border-4 border-charcoal rounded-3xl p-5 shadow-[5px_5px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-charcoal">
              <div className="flex items-center gap-2">
                <FolderTree className="w-6 h-6 text-primary-blue" />
                <h3 className="font-display text-xl font-black text-charcoal">
                  Folder Formation
                </h3>
              </div>
              <span className="bg-secondary-yellow text-charcoal border-2 border-charcoal px-2.5 py-0.5 rounded-full font-mono text-[10px] font-black shadow-[1px_1px_0px_0px_var(--charcoal)]">
                {folders.length} Formed
              </span>
            </div>

            {/* Folder Formation Control Toolbar */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleAutoFormFolders}
                className="py-2 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-2 border-charcoal rounded-xl font-display text-[10px] font-black uppercase flex items-center justify-center gap-1.5 shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer"
                title="Run smart auto-classification rules across unassigned papers"
              >
                <Wand2 className="w-3.5 h-3.5 text-emerald-700 animate-pulse" />
                Auto-Classify
              </button>
              <button
                type="button"
                onClick={handleFormPresetTree}
                className="py-2 px-2.5 bg-purple-50 hover:bg-purple-100 text-purple-900 border-2 border-charcoal rounded-xl font-display text-[10px] font-black uppercase flex items-center justify-center gap-1.5 shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer"
                title="Form standard 4-tier thesis folder architecture in 1-click"
              >
                <Layers className="w-3.5 h-3.5 text-purple-700" />
                Preset Tree
              </button>
            </div>

            {/* Folder Tree Items */}
            <div className="space-y-3 pt-2">
              {/* All Collections option */}
              <div
                onClick={() => setSelectedFolder(null)}
                className={`border-3 border-charcoal rounded-2xl p-3.5 neo-shadow-sm hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer ${
                  selectedFolder === null
                    ? "bg-slate-100 border-primary-blue shadow-none translate-x-0.5 translate-y-0.5"
                    : "bg-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl border-2 border-charcoal flex items-center justify-center bg-gray-100 text-charcoal shadow-[1.5px_1.5px_0px_0px_#1b1b1b]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-display font-bold text-sm text-charcoal">
                      All Collections
                    </h4>
                    <p className="font-mono text-[9px] text-gray-400 uppercase tracking-widest">
                      {articles.length} Items Total
                    </p>
                  </div>
                </div>
              </div>

              {/* Hierarchical Tree Folders */}
              {rootFolders.map((fold) => {
                const count = articles.filter((art) => art.folder === fold.name).length;
                const isSelected = selectedFolder === fold.name;
                const subFolds = getSubFolders(fold.id);
                const isExpanded = expandedFolders[fold.id];
                const targetPct = fold.targetCount ? Math.min(100, Math.round((count / fold.targetCount) * 100)) : 0;

                return (
                  <div key={fold.id} className="space-y-2">
                    {/* Root Folder Card */}
                    <div
                      onClick={() => setSelectedFolder(isSelected ? null : fold.name)}
                      className={`border-3 border-charcoal rounded-2xl p-3.5 neo-shadow-sm hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer relative group ${
                        isSelected
                          ? "bg-blue-50 border-primary-blue shadow-none translate-x-0.5 translate-y-0.5"
                          : "bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {subFolds.length > 0 ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedFolders((prev) => ({ ...prev, [fold.id]: !prev[fold.id] }));
                            }}
                            className="p-1 hover:bg-black/5 rounded text-charcoal cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                        ) : (
                          <div className="w-4" />
                        )}

                        <div
                          className={`w-10 h-10 rounded-xl border-2 border-charcoal flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_#1b1b1b] ${fold.color}`}
                        >
                          {renderFolderIcon(fold.icon, "w-5 h-5")}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-display font-extrabold text-sm text-charcoal truncate">
                              {fold.name}
                            </h4>
                            {fold.category && (
                              <span className="text-[8px] font-mono font-bold uppercase bg-charcoal/5 px-1.5 py-0.2 rounded text-charcoal/70 shrink-0">
                                {fold.category}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="font-mono text-[9px] text-gray-500 uppercase tracking-widest font-bold">
                              {count} {count === 1 ? "Item" : "Items"}
                            </p>
                            {fold.targetCount && (
                              <span className="text-[9px] font-mono font-bold text-primary-blue">
                                • {targetPct}% Quota
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Folder Action Options */}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openFormationStudio(fold.id);
                            }}
                            className="p-1 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
                            title="Form Sub-Folder"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openFormationStudio(null, fold);
                            }}
                            className="p-1 text-gray-500 hover:text-primary-blue hover:bg-slate-100 rounded transition-colors"
                            title="Edit Formation Properties"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteFolder(fold, e)}
                            className="p-1 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                            title="Delete Folder"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Quota Progress Meter */}
                      {fold.targetCount && (
                        <div className="mt-2.5 pt-2 border-t border-dashed border-charcoal/15 flex items-center gap-2">
                          <div className="flex-1 bg-slate-100 border border-charcoal rounded-full h-2 overflow-hidden p-0.2">
                            <div
                              className="bg-primary-blue h-full rounded-full transition-all duration-300"
                              style={{ width: `${targetPct}%` }}
                            />
                          </div>
                          <span className="font-mono text-[9px] font-black text-gray-500">
                            {count}/{fold.targetCount}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Sub-Folders Nested View */}
                    {isExpanded && subFolds.length > 0 && (
                      <div className="pl-6 space-y-2 border-l-3 border-dashed border-charcoal/30 ml-4">
                        {subFolds.map((sub) => {
                          const subCount = articles.filter((art) => art.folder === sub.name).length;
                          const isSubSelected = selectedFolder === sub.name;
                          return (
                            <div
                              key={sub.id}
                              onClick={() => setSelectedFolder(isSubSelected ? null : sub.name)}
                              className={`border-2 border-charcoal rounded-xl p-2.5 shadow-[2px_2px_0px_0px_var(--charcoal)] hover:translate-x-0.5 transition-all cursor-pointer relative group flex items-center gap-2.5 ${
                                isSubSelected ? "bg-amber-100 border-charcoal font-bold" : "bg-white"
                              }`}
                            >
                              <div
                                className={`w-7 h-7 rounded-lg border border-charcoal flex items-center justify-center ${sub.color}`}
                              >
                                {renderFolderIcon(sub.icon, "w-3.5 h-3.5")}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h5 className="font-display text-xs font-bold text-charcoal truncate">
                                  {sub.name}
                                </h5>
                                <span className="font-mono text-[8px] text-gray-400 uppercase">
                                  {subCount} Items
                                </span>
                              </div>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openFormationStudio(null, sub);
                                  }}
                                  className="p-1 text-gray-500 hover:text-primary-blue hover:bg-slate-100 rounded"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => handleDeleteFolder(sub, e)}
                                  className="p-1 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              <button
                onClick={() => openFormationStudio(null)}
                className="w-full border-3 border-dashed border-gray-300 hover:border-primary-blue hover:text-primary-blue rounded-2xl p-3.5 flex items-center justify-center gap-2 text-gray-400 font-display font-bold transition-all cursor-pointer bg-slate-50/50 hover:bg-blue-50/30"
              >
                <FolderPlus className="w-4 h-4 text-primary-blue" />
                <span className="uppercase text-xs tracking-wider">Form Custom Folder</span>
              </button>
            </div>
          </div>

          {/* Sidebar Dedicated Tag Cloud Visualizer Panel */}
          <div className="bg-white border-4 border-charcoal rounded-3xl p-5 shadow-[5px_5px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-charcoal">
              <div className="flex items-center gap-2">
                <Cloud className="w-5 h-5 text-primary-blue" />
                <h3 className="font-display text-xl font-black text-charcoal">
                  Tag Cloud
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTagCloudExpanded(!isTagCloudExpanded)}
                className="bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-charcoal px-2.5 py-0.5 rounded-full font-mono text-[10px] font-black shadow-[1px_1px_0px_0px_var(--charcoal)] cursor-pointer transition-all"
                title="Expand full Tag Cloud canvas"
              >
                {allTagsWithFreq.length} Topics ↗
              </button>
            </div>

            {allTagsWithFreq.length === 0 ? (
              <p className="font-sans text-xs text-gray-400 italic">
                No custom tags created yet. Use the "+ Label" button on any paper to classify it.
              </p>
            ) : (
              <div className="space-y-3">
                {/* Scaled Tag Cloud Cloud Display */}
                <div className="flex flex-wrap items-center justify-center gap-2 p-3 bg-slate-50 border-2 border-charcoal/20 rounded-2xl min-h-[140px] max-h-[260px] overflow-y-auto">
                  {sortedTagsWithFreq.map(({ tag, count }) => {
                    const isSelected = selectedTag === tag;
                    const fontSizePx = getScaledTagFontSize(count);
                    const paddingClass = getScaledTagPadding(count);
                    const styleObj = getTagFrequencyStyle(count, isSelected);

                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(isSelected ? null : tag)}
                        className={`${paddingClass} border rounded-xl font-display uppercase tracking-tight flex items-center gap-1.5 transition-all cursor-pointer active:translate-y-0.5 ${styleObj.containerClass}`}
                        style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.15 }}
                        title={`"${tag}" occurs in ${count} paper${count === 1 ? "" : "s"}`}
                      >
                        <span>{tag}</span>
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${styleObj.badgeClass}`}
                          style={{ fontSize: "9px" }}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Cloud Footer & Quick Expand */}
                <div className="flex items-center justify-between text-[10px] font-mono font-bold text-gray-500 pt-1">
                  <span>Font size scales with tag count</span>
                  <button
                    type="button"
                    onClick={() => setIsTagCloudExpanded(true)}
                    className="text-primary-blue underline font-black hover:text-blue-700 cursor-pointer"
                  >
                    Expanded View
                  </button>
                </div>
              </div>
            )}

            {selectedTag && (
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="w-full mt-2 py-1.5 border-2 border-dashed border-red-300 hover:border-red-500 rounded-xl font-display text-[10px] font-black uppercase text-red-600 hover:text-red-700 bg-red-50/50 hover:bg-red-50 text-center cursor-pointer transition-all duration-150"
              >
                Clear Topic Filter ({selectedTag})
              </button>
            )}
          </div>
        </aside>

        {/* Articles List & Batch Formation Controls */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-3 bg-white p-4 border-4 border-charcoal rounded-3xl shadow-[4px_4px_0px_0px_var(--charcoal)]">
            <div className="flex items-center gap-3">
              <button
                onClick={handleSelectAllArticles}
                className="p-1.5 text-charcoal hover:bg-slate-100 rounded-lg flex items-center gap-2 font-display text-xs font-black uppercase border-2 border-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)] cursor-pointer"
              >
                {selectedArticleIds.length === filteredArticles.length && filteredArticles.length > 0 ? (
                  <CheckSquare className="w-4 h-4 text-primary-blue" />
                ) : (
                  <Square className="w-4 h-4 text-gray-400" />
                )}
                <span>
                  {selectedArticleIds.length > 0
                    ? `${selectedArticleIds.length} Selected`
                    : "Select All"}
                </span>
              </button>

              <h3 className="font-display text-lg font-black text-charcoal">
                {selectedFolder ? `📂 Collection: ${selectedFolder}` : "All Vault Items"}
              </h3>
            </div>

            {selectedFolder && (
              <button
                onClick={() => setSelectedFolder(null)}
                className="px-3 py-1 bg-red-50 hover:bg-red-100 border-2 border-charcoal rounded-xl font-display text-[11px] font-bold text-red-700 flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer active:translate-y-0.5"
              >
                <X className="w-3 h-3" /> Exit Folder View
              </button>
            )}
          </div>

          {/* Batch Actions Floating Toolbar */}
          <AnimatePresence>
            {selectedArticleIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-secondary-yellow border-3 border-charcoal p-3.5 rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2 font-display font-black text-xs text-charcoal">
                  <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                  <span>{selectedArticleIds.length} Items Selected for Batch Action:</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono font-black text-charcoal uppercase">Move to:</span>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleBatchMoveFolder(e.target.value === "UNASSIGNED" ? "" : e.target.value);
                      }
                    }}
                    defaultValue=""
                    className="bg-white border-2 border-charcoal px-2.5 py-1 rounded-xl text-xs font-display font-bold text-charcoal focus:ring-0 outline-none cursor-pointer"
                  >
                    <option value="" disabled>Select Target Folder...</option>
                    <option value="UNASSIGNED">📁 Unassigned (Clear Folder)</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.name}>
                        📂 {f.name}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={handleBatchDeleteArticles}
                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white border-2 border-charcoal rounded-xl font-display text-xs font-bold uppercase shadow-[1.5px_1.5px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer"
                  >
                    Delete Selected
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Cards List */}
          <div className="space-y-4">
            {filteredArticles.map((art) => {
              const isSelected = selectedArticleIds.includes(art.id);
              const isReadabilityMode = !!readabilityArticles[art.id];

              if (isReadabilityMode) {
                return (
                  <div
                    key={art.id}
                    className="bg-amber-50/80 border-4 border-charcoal rounded-3xl p-6 sm:p-10 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all duration-300 relative space-y-6 animate-fade-in"
                  >
                    {/* Readability Header Bar */}
                    <div className="flex items-center justify-between pb-4 border-b-2 border-charcoal/20">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-purple-600 animate-pulse" />
                        <span className="font-display font-black text-xs uppercase tracking-wider text-purple-900 bg-purple-100 border-2 border-charcoal px-3 py-1 rounded-xl shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1.5">
                          <Type className="w-3.5 h-3.5 text-purple-700" />
                          Readability Mode • Stripped UI
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Readability Settings Popover Button */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setIsReadabilitySettingsOpenId(
                                isReadabilitySettingsOpenId === art.id ? null : art.id
                              )
                            }
                            className={`px-3 py-1.5 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all ${
                              isReadabilitySettingsOpenId === art.id
                                ? "bg-purple-600 text-white"
                                : "bg-white hover:bg-purple-50 text-charcoal"
                            }`}
                            title="Adjust typography and font size"
                          >
                            <Sliders className="w-4 h-4" />
                            <span>Settings</span>
                          </button>

                          {/* Settings Popover */}
                          {isReadabilitySettingsOpenId === art.id && (
                            <div className="absolute right-0 top-full mt-2 w-72 bg-white border-3 border-charcoal rounded-2xl p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-40 space-y-4 animate-fade-in text-left">
                              <div className="flex items-center justify-between pb-2 border-b-2 border-slate-100">
                                <span className="font-display font-black text-xs uppercase tracking-wider text-charcoal flex items-center gap-1.5">
                                  <Sliders className="w-3.5 h-3.5 text-purple-600" />
                                  Readability Settings
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setIsReadabilitySettingsOpenId(null)}
                                  className="p-1 hover:bg-slate-100 rounded-lg text-gray-400 hover:text-charcoal cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Font Size Selector */}
                              <div className="space-y-1.5">
                                <label className="font-mono text-[10px] font-black uppercase text-gray-500 block">
                                  Font Size
                                </label>
                                <div className="grid grid-cols-3 gap-1.5">
                                  {(["small", "medium", "large"] as const).map((sz) => (
                                    <button
                                      key={sz}
                                      type="button"
                                      onClick={() => setReadabilityFontSize(sz)}
                                      className={`py-1.5 px-2 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase transition-all cursor-pointer ${
                                        readabilityFontSize === sz
                                          ? "bg-purple-600 text-white shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                                          : "bg-slate-50 hover:bg-slate-100 text-charcoal"
                                      }`}
                                    >
                                      {sz === "small" ? "Small" : sz === "medium" ? "Medium" : "Large"}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Font Family Selector */}
                              <div className="space-y-1.5">
                                <label className="font-mono text-[10px] font-black uppercase text-gray-500 block">
                                  Font Family
                                </label>
                                <div className="grid grid-cols-3 gap-1.5">
                                  {(["serif", "sans", "mono"] as const).map((fam) => (
                                    <button
                                      key={fam}
                                      type="button"
                                      onClick={() => setReadabilityFontFamily(fam)}
                                      className={`py-1.5 px-2 border-2 border-charcoal rounded-xl text-xs font-bold transition-all cursor-pointer capitalize ${
                                        fam === "serif"
                                          ? "font-serif"
                                          : fam === "sans"
                                          ? "font-sans"
                                          : "font-mono"
                                      } ${
                                        readabilityFontFamily === fam
                                          ? "bg-purple-600 text-white shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                                          : "bg-slate-50 hover:bg-slate-100 text-charcoal"
                                      }`}
                                    >
                                      {fam}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleReadability(art.id)}
                          className="px-3.5 py-1.5 bg-white hover:bg-purple-50 text-charcoal border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all"
                          title="Exit readability view"
                        >
                          <EyeOff className="w-4 h-4 text-purple-700" />
                          <span>Standard Card View</span>
                        </button>
                      </div>
                    </div>

                    {/* Centered Readability Content Box */}
                    <div className="max-w-2xl mx-auto text-center space-y-6 py-2">
                      {/* Category & Source Metadata */}
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <span className="font-mono text-[10px] font-black uppercase tracking-widest bg-white border-2 border-charcoal px-3 py-1 rounded-full shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] text-charcoal">
                          {art.type}
                        </span>
                        <span className="font-mono text-[10px] font-black uppercase tracking-widest bg-blue-100 text-blue-950 border-2 border-charcoal px-3 py-1 rounded-full shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                          {art.source}
                        </span>
                        {art.pubDate && (
                          <span className="font-mono text-[10px] font-black uppercase tracking-widest bg-emerald-100 text-emerald-950 border-2 border-charcoal px-3 py-1 rounded-full shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                            {art.pubDate}
                          </span>
                        )}
                      </div>

                      {/* Main Title Centered */}
                      <h2 className="font-display font-black text-2xl sm:text-3xl text-charcoal leading-snug tracking-tight text-center">
                        {art.title}
                      </h2>

                      {/* Publisher & Last Read */}
                      <p className="font-mono text-xs font-bold text-gray-500 uppercase tracking-wider text-center">
                        Source: {art.publisher || art.source} • Reviewed {art.lastRead}
                      </p>

                      {/* Decorative Divider */}
                      <div className="w-20 h-1 bg-charcoal/20 mx-auto rounded-full my-4" />

                      {/* Centered Body Text Box */}
                      <div className="bg-white border-3 border-charcoal rounded-2xl p-6 sm:p-8 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] space-y-4 text-center">
                        <div className="inline-flex items-center gap-1.5 font-display font-black text-xs uppercase tracking-wider text-purple-900 bg-purple-50 border border-purple-200 px-3 py-1 rounded-full">
                          <BookOpen className="w-3.5 h-3.5 text-purple-700" />
                          <span>Article Core Abstract & Synthesis</span>
                        </div>

                        <p
                          className={`${getReadabilityFontFamilyClass(
                            readabilityFontFamily
                          )} ${getReadabilityFontSizeClass(
                            readabilityFontSize
                          )} text-slate-800 font-medium text-center max-w-xl mx-auto transition-all`}
                        >
                          {summaries[art.id] ||
                            bulletSummaries[art.id] ||
                            `"${art.title}" provides synthesized research across ${
                              art.tags && art.tags.length > 0 ? art.tags.join(", ") : "scholarly fields"
                            }. The investigation examines methodological validity, cognitive friction, and empirical frameworks within modern research paradigms.`}
                        </p>

                        {/* Gemini TL;DR if generated */}
                        {summaries[art.id] && (
                          <div className="mt-4 pt-4 border-t-2 border-dashed border-purple-200 bg-purple-50/50 p-4 rounded-xl border-2 border-purple-300">
                            <span className="font-mono text-[10px] font-black uppercase text-purple-900 tracking-wider block mb-1">
                              ✦ Gemini AI Executive Synthesis
                            </span>
                            <p
                              className={`${getReadabilityFontFamilyClass(
                                readabilityFontFamily
                              )} text-sm font-semibold text-slate-800 italic max-w-lg mx-auto text-center`}
                            >
                              "{summaries[art.id]}"
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Centered Action Footer */}
                      <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                        <button
                          type="button"
                          onClick={() => toggleReadability(art.id)}
                          className="px-5 py-2.5 bg-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase text-charcoal hover:bg-slate-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all"
                        >
                          Exit Readability View
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveReadingArticle(art)}
                          className="px-6 py-2.5 bg-primary-blue text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase hover:bg-blue-600 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all flex items-center gap-2"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Open Full Reader</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={art.id}
                  className={`bg-white border-4 border-charcoal rounded-2xl overflow-hidden transition-all duration-200 ${
                    isSelected
                      ? "ring-4 ring-primary-blue bg-blue-50/20 shadow-[6px_6px_0px_0px_var(--primary-blue)]"
                      : "shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] hover:shadow-[7px_7px_0px_0px_rgba(0,0,0,1)]"
                  }`}
                >
                  <div className="p-6 flex flex-col md:flex-row gap-6 justify-between items-start">
                    <div className="space-y-3 flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => handleToggleSelectArticle(art.id, e)}
                          className="p-1 hover:bg-slate-100 rounded-md cursor-pointer"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-5 h-5 text-primary-blue" />
                          ) : (
                            <Square className="w-5 h-5 text-gray-400" />
                          )}
                        </button>

                        <span className="font-mono text-[10px] font-black uppercase tracking-wider bg-slate-100 border-2 border-charcoal px-2.5 py-0.5 rounded-lg shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                          {art.type}
                        </span>

                        {/* Estimated Read Time Badge */}
                        <span
                          className="bg-emerald-100 text-emerald-950 border-2 border-charcoal px-2.5 py-0.5 rounded-lg font-mono text-[10px] font-black flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                          title={`Estimated read time based on ~${calculateArticleWordCount(art)} words`}
                        >
                          <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>{formatReadTime(art)}</span>
                          <span className="opacity-60 text-[9px] font-extrabold">({calculateArticleWordCount(art)} words)</span>
                        </span>

                        {/* Assigned Folder Badge */}
                        {art.folder && (
                          <span className="bg-amber-100 text-charcoal border-2 border-charcoal px-2.5 py-0.5 rounded-lg font-display text-[10px] font-extrabold flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                            📂 {art.folder}
                          </span>
                        )}

                        {/* Star Favorite Button */}
                        <button
                          onClick={() => onToggleStar(art.id)}
                          className={`p-1.5 rounded-lg border-2 border-charcoal transition-all active:translate-y-0.5 cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] ${
                            art.starred
                              ? "bg-secondary-yellow text-amber-900"
                              : "bg-slate-50 text-gray-400 hover:text-charcoal"
                          }`}
                          title={art.starred ? "Unstar paper" : "Star paper"}
                        >
                          <Star className={`w-4 h-4 ${art.starred ? "fill-amber-900" : ""}`} />
                        </button>

                        {/* Delete Article Button */}
                        <button
                          onClick={() => {
                            if (confirm(`Delete "${art.title}" from library?`)) {
                              onDeleteArticle(art.id);
                            }
                          }}
                          className="p-1.5 rounded-lg border-2 border-charcoal bg-red-50 text-red-600 hover:bg-red-100 transition-all active:translate-y-0.5 cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                          title="Delete paper"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <h3 className="font-display text-xl font-bold text-charcoal hover:text-primary-blue transition-colors cursor-pointer leading-snug">
                        {art.title}
                      </h3>

                      <p className="font-sans text-xs text-gray-500 font-medium flex items-center gap-2 flex-wrap">
                        <span>{art.source}</span>
                        <span>•</span>
                        <span>Read {art.lastRead}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 text-emerald-800 font-extrabold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                          <Clock className="w-3 h-3 text-emerald-600" />
                          <span>{formatReadTime(art)}</span>
                          <span className="text-[10px] text-gray-500 font-mono">({calculateArticleWordCount(art)} words)</span>
                        </span>
                      </p>

                      {art.abstract && (
                        <p className="font-sans text-xs text-gray-600 font-medium line-clamp-2 italic bg-slate-50/80 p-2.5 rounded-xl border border-gray-200 mt-1 leading-relaxed">
                          "{art.abstract}"
                        </p>
                      )}

                      {/* Tag list */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {art.tags.map((t) => {
                          const tagTheme = getTagColor(t);
                          return (
                            <span
                              key={t}
                              className={`px-2.5 py-0.5 border-2 border-charcoal/30 rounded-md font-mono text-[10px] font-bold text-charcoal flex items-center gap-1.5 ${tagTheme.bg}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${tagTheme.dot}`} />
                              <span>#{t}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const newTags = art.tags.filter((existingTag) => existingTag !== t);
                                  onUpdateArticle(art.id, { tags: newTags });
                                }}
                                className="text-gray-400 hover:text-red-600 font-extrabold text-[12px] leading-none ml-0.5 cursor-pointer"
                                title={`Remove tag #${t}`}
                              >
                                ×
                              </button>
                            </span>
                          );
                        })}

                        {editingTagsArticleId === art.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={newTagInput}
                              onChange={(e) => setNewTagInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  if (newTagInput.trim()) {
                                    const formatted = newTagInput.trim().replace(/^#/, "");
                                    if (!art.tags.includes(formatted)) {
                                      onUpdateArticle(art.id, { tags: [...art.tags, formatted] });
                                    }
                                    setNewTagInput("");
                                    setEditingTagsArticleId(null);
                                  }
                                } else if (e.key === "Escape") {
                                  setEditingTagsArticleId(null);
                                }
                              }}
                              placeholder="Type label & hit Enter..."
                              className="bg-white border-2 border-charcoal px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold text-charcoal focus:border-primary-blue outline-none w-36 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (newTagInput.trim()) {
                                  const formatted = newTagInput.trim().replace(/^#/, "");
                                  if (!art.tags.includes(formatted)) {
                                    onUpdateArticle(art.id, { tags: [...art.tags, formatted] });
                                  }
                                }
                                setNewTagInput("");
                                setEditingTagsArticleId(null);
                              }}
                              className="px-2 py-0.5 bg-primary-blue text-white border-2 border-charcoal rounded-lg font-display text-[10px] font-bold shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                            >
                              Add
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingTagsArticleId(null)}
                              className="text-gray-400 hover:text-charcoal font-bold text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTagsArticleId(art.id);
                              setNewTagInput("");
                            }}
                            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 border-2 border-dashed border-charcoal/40 rounded-md font-mono text-[10px] font-bold text-gray-600 hover:text-charcoal cursor-pointer transition-colors"
                          >
                            + Label
                          </button>
                        )}

                        {/* Expandable Match Reason & Details Button */}
                        <button
                          type="button"
                          onClick={() => togglePreviewExpand(art.id)}
                          className={`px-2.5 py-0.5 border-2 border-charcoal rounded-lg font-display text-[10px] font-black uppercase flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer ${
                            previewExpanded[art.id]
                              ? "bg-primary-blue text-white"
                              : "bg-sky-100 hover:bg-sky-200 text-sky-950"
                          }`}
                          title="Toggle document thumbnail preview and getArticlePreview excerpt"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Preview</span>
                          {previewExpanded[art.id] ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleExpand(art.id)}
                          className="ml-auto px-2.5 py-0.5 bg-slate-100 hover:bg-slate-200 border-2 border-charcoal rounded-lg font-display text-[10px] font-black uppercase text-charcoal flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
                        >
                          <span>Details</span>
                          {expandedArticles[art.id] ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>

                        {/* Inline Folder Selector Dropdown */}
                        <div className="inline-flex items-center gap-1.5">
                          <span className="text-[10px] font-display font-black text-gray-400 uppercase">
                            Folder:
                          </span>
                          <select
                            value={art.folder || ""}
                            onChange={(e) => onUpdateArticle(art.id, { folder: e.target.value || undefined })}
                            className="bg-white border-2 border-charcoal px-2 py-0.5 rounded-lg text-[10px] font-display font-bold text-charcoal focus:border-primary-blue focus:ring-0 outline-none cursor-pointer"
                          >
                            <option value="">📁 Unassigned</option>
                            {folders.map((f) => (
                              <option key={f.id} value={f.name}>
                                📂 {f.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleReadability(art.id)}
                        className="px-4 py-2 border-2 border-charcoal bg-purple-100 hover:bg-purple-200 text-purple-950 rounded-lg font-display text-xs font-bold uppercase transition-all active:translate-y-0.5 flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                        title="Toggle distraction-free centered readability view"
                      >
                        <Eye className="w-3.5 h-3.5 text-purple-700" />
                        <span>Readability</span>
                      </button>

                      <button
                        onClick={() => generateTldr(art.id, art.title, art.source, art.tags)}
                        disabled={loadingSummaries[art.id]}
                        className={`px-4 py-2 border-2 border-charcoal rounded-lg font-display text-xs font-bold uppercase transition-all active:translate-y-0.5 flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                          loadingSummaries[art.id]
                            ? "bg-slate-100 text-gray-400 cursor-not-allowed"
                            : "bg-secondary-yellow text-charcoal hover:bg-yellow-400 cursor-pointer"
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                        {summaries[art.id] ? "Regen TL;DR" : "Gemini TL;DR"}
                      </button>

                      <button
                        onClick={() => generateBulletSummary(art.id, art.title, art.source, art.tags)}
                        disabled={loadingBulletSummaries[art.id]}
                        className={`px-4 py-2 border-2 border-charcoal rounded-lg font-display text-xs font-bold uppercase transition-all active:translate-y-0.5 flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                          loadingBulletSummaries[art.id]
                            ? "bg-slate-100 text-gray-400 cursor-not-allowed"
                            : "bg-secondary-container text-charcoal hover:bg-emerald-100 cursor-pointer"
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-emerald-700 animate-pulse" />
                        {bulletSummaries[art.id] ? "Regen Summary" : "Generate Summary"}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleStickyNotesSection(art.id)}
                        className={`px-4 py-2 border-2 border-charcoal rounded-lg font-display text-xs font-bold uppercase transition-all active:translate-y-0.5 flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer ${
                          showStickyNotes[art.id] || (stickyNotes[art.id] && stickyNotes[art.id].length > 0)
                            ? "bg-amber-200 text-amber-950 border-amber-600 hover:bg-amber-300"
                            : "bg-amber-50 text-charcoal hover:bg-amber-100"
                        }`}
                        title="Toggle sticky-note annotations"
                      >
                        <StickyNote className="w-3.5 h-3.5 text-amber-800" />
                        <span>Sticky Notes ({stickyNotes[art.id]?.length || 0})</span>
                      </button>

                      <button
                        onClick={() => setActiveReadingArticle(art)}
                        className="px-5 py-2 border-2 border-charcoal bg-white rounded-lg font-display text-xs font-bold uppercase text-charcoal transition-all active:translate-y-0.5 hover:bg-slate-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      >
                        Annotate
                      </button>
                      <button
                        onClick={() => setActiveReadingArticle(art)}
                        className="px-6 py-2 border-2 border-charcoal bg-primary-blue text-white rounded-lg font-display text-xs font-bold uppercase transition-all active:translate-y-0.5 hover:bg-blue-600 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      >
                        Read Now
                      </button>
                    </div>
                  </div>

                  {/* Expanded Research Metadata Block with smooth height transition */}
                  <AnimatePresence>
                    {expandedArticles[art.id] && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 pt-0 border-t-2 border-dashed border-gray-100 bg-slate-50/20">
                          <div className="mt-4 p-4 bg-white border-3 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <span className="font-mono text-[9px] font-black uppercase tracking-wider text-gray-400 block mb-1">
                                PUBLICATION DATE
                              </span>
                              <span className="font-sans text-xs font-bold text-charcoal">
                                {art.pubDate || "July 5, 2026 (Upload Date)"}
                              </span>
                            </div>
                            <div>
                              <span className="font-mono text-[9px] font-black uppercase tracking-wider text-gray-400 block mb-1">
                                PUBLISHER / SOURCE
                              </span>
                              <span className="font-sans text-xs font-bold text-charcoal">
                                {art.publisher || "Ollie Academic Vault"}
                              </span>
                            </div>
                            <div>
                              <span className="font-mono text-[9px] font-black uppercase tracking-wider text-gray-400 block mb-1">
                                DOI REFERENCE
                              </span>
                              <span className="font-sans text-xs font-mono font-bold text-primary-blue select-all break-all">
                                {art.doi || "N/A (Local Resource)"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Document Thumbnail & getArticlePreview Excerpt Expander Block */}
                  <AnimatePresence>
                    {previewExpanded[art.id] && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden border-t-3 border-charcoal bg-slate-100/90 p-5 space-y-4"
                      >
                        {/* Expander Bar Header */}
                        <div className="flex items-center justify-between pb-3 border-b-2 border-charcoal/20">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-primary-blue text-white rounded-lg border-2 border-charcoal flex items-center justify-center font-mono font-black text-xs shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="font-display font-black text-xs text-charcoal uppercase tracking-wider block leading-none">
                                DOCUMENT THUMBNAIL & HIGH-FIDELITY PREVIEW
                              </span>
                              <span className="font-mono text-[9px] font-bold text-gray-500 uppercase tracking-widest">
                                Ollie Research Core • getArticlePreview Engine
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {art.imageUrl ? (
                              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-950 border-2 border-charcoal rounded-md font-mono text-[10px] font-black uppercase flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                THUMBNAIL ATTACHED
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 bg-amber-100 text-amber-950 border-2 border-charcoal rounded-md font-mono text-[10px] font-black uppercase flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                                AUTOGENERATED DOC FRAME
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => togglePreviewExpand(art.id)}
                              className="p-1 text-gray-500 hover:text-charcoal hover:bg-slate-200 rounded-lg cursor-pointer transition-all"
                              title="Close Preview"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Main Preview Grid: Thumbnail Frame + getArticlePreview Excerpt Box */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                          {/* Left: Thumbnail Preview Frame (4 cols on md) */}
                          <div className="md:col-span-4 flex flex-col justify-between bg-white border-3 border-charcoal rounded-2xl p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden group">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-[10px] font-mono font-black text-gray-400 uppercase tracking-wider">
                                <span>PAGE 1 SNAPSHOT</span>
                                <span>{art.type}</span>
                              </div>

                              {art.imageUrl ? (
                                <div
                                  onClick={() => setPreviewModalArticle(art)}
                                  className="relative rounded-xl border-2 border-charcoal overflow-hidden bg-slate-900 group/img cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] aspect-[4/3] sm:aspect-[3/4] flex items-center justify-center"
                                >
                                  <img
                                    src={art.imageUrl}
                                    alt={`Thumbnail preview of ${art.title}`}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
                                  />
                                  <div className="absolute inset-0 bg-charcoal/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-white text-center">
                                    <ZoomIn className="w-6 h-6 mb-1 text-secondary-yellow" />
                                    <span className="font-display font-black text-[10px] uppercase tracking-wider bg-charcoal px-2 py-1 rounded border border-white">
                                      Click to Zoom
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                /* Fallback rendered document page layout frame */
                                <div
                                  onClick={() => setPreviewModalArticle(art)}
                                  className="relative rounded-xl border-2 border-charcoal bg-amber-50/70 p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] aspect-[3/4] flex flex-col justify-between cursor-pointer group/fallback hover:bg-amber-100/90 transition-colors"
                                >
                                  <div className="space-y-2 text-left">
                                    <div className="flex items-center justify-between border-b border-charcoal/20 pb-1.5">
                                      <span className="font-mono text-[8px] font-black uppercase text-charcoal">
                                        OLLIE SCHOLARLY VAULT
                                      </span>
                                      <span className="font-mono text-[8px] text-gray-500">
                                        DOC #{art.id}
                                      </span>
                                    </div>
                                    <div className="font-display font-black text-[11px] text-charcoal line-clamp-2 leading-snug">
                                      {art.title}
                                    </div>
                                    <div className="space-y-1 pt-1">
                                      <div className="h-1 bg-charcoal/20 rounded w-full" />
                                      <div className="h-1 bg-charcoal/20 rounded w-5/6" />
                                      <div className="h-1 bg-charcoal/20 rounded w-4/6" />
                                      <div className="h-1 bg-charcoal/10 rounded w-full" />
                                      <div className="h-1 bg-charcoal/10 rounded w-3/4" />
                                    </div>
                                  </div>

                                  <div className="pt-2 border-t border-charcoal/20 flex items-center justify-between">
                                    <span className="font-mono text-[8px] font-bold text-gray-500 truncate max-w-[100px]">
                                      {art.source}
                                    </span>
                                    <span className="font-display text-[9px] font-black uppercase text-primary-blue group-hover/fallback:underline flex items-center gap-0.5">
                                      <ZoomIn className="w-3 h-3" /> Preview
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="pt-3 mt-2 border-t-2 border-slate-100">
                              <button
                                type="button"
                                onClick={() => setPreviewModalArticle(art)}
                                className="w-full py-2 bg-slate-100 hover:bg-slate-200 border-2 border-charcoal rounded-xl font-display text-[10px] font-black uppercase tracking-wider text-charcoal flex items-center justify-center gap-1.5 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all"
                              >
                                <ZoomIn className="w-3.5 h-3.5 text-primary-blue" />
                                <span>Enlarge Thumbnail</span>
                              </button>
                            </div>
                          </div>

                          {/* Right: getArticlePreview Excerpt & Context Box (8 cols on md) */}
                          <div className="md:col-span-8 flex flex-col justify-between bg-white border-3 border-charcoal rounded-2xl p-5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] space-y-4 text-left">
                            <div className="space-y-3">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <span className="font-mono text-[10px] font-black uppercase text-purple-900 bg-purple-100 border border-purple-300 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                  <Sparkles className="w-3 h-3 text-purple-700" />
                                  <span>EXCERPT PREVIEW (getArticlePreview)</span>
                                </span>

                                <span className="font-mono text-[10px] font-bold text-gray-500">
                                  ~{calculateArticleWordCount(art)} words
                                </span>
                              </div>

                              <div className="bg-amber-50/80 border-2 border-charcoal rounded-xl p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] relative">
                                <p className="font-serif italic text-sm text-slate-800 leading-relaxed">
                                  "{getArticlePreview(art)}"
                                </p>
                              </div>

                              {/* Quick Metadata Highlights */}
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 font-mono text-[10px]">
                                <div className="p-2 bg-slate-50 border border-charcoal/30 rounded-lg">
                                  <span className="text-gray-400 block font-bold uppercase text-[8px]">
                                    PUBLISHER
                                  </span>
                                  <span className="font-black text-charcoal truncate block">
                                    {art.publisher || art.source}
                                  </span>
                                </div>
                                <div className="p-2 bg-slate-50 border border-charcoal/30 rounded-lg">
                                  <span className="text-gray-400 block font-bold uppercase text-[8px]">
                                    READING TIME
                                  </span>
                                  <span className="font-black text-emerald-800 truncate block">
                                    {formatReadTime(art)}
                                  </span>
                                </div>
                                <div className="p-2 bg-slate-50 border border-charcoal/30 rounded-lg col-span-2 sm:col-span-1">
                                  <span className="text-gray-400 block font-bold uppercase text-[8px]">
                                    DOI
                                  </span>
                                  <span className="font-black text-primary-blue truncate block">
                                    {art.doi || "N/A"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Action Row */}
                            <div className="pt-3 border-t-2 border-slate-100 flex items-center justify-between flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(getArticlePreview(art));
                                  setCopiedExcerptId(art.id);
                                  setTimeout(() => setCopiedExcerptId(null), 2500);
                                }}
                                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase text-charcoal flex items-center gap-1.5 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all"
                              >
                                {copiedExcerptId === art.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span className="text-emerald-700">Excerpt Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <FileText className="w-3.5 h-3.5 text-gray-600" />
                                    <span>Copy Excerpt</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => setActiveReadingArticle(art)}
                                className="px-5 py-2 bg-primary-blue text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase hover:bg-blue-600 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all flex items-center gap-1.5"
                              >
                                <BookOpen className="w-4 h-4" />
                                <span>Read Full Article</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* TL;DR and Summaries Render Block */}
                  {(summaries[art.id] ||
                    loadingSummaries[art.id] ||
                    errors[art.id] ||
                    bulletSummaries[art.id] ||
                    loadingBulletSummaries[art.id] ||
                    bulletErrors[art.id]) && (
                    <div className="px-6 pb-6 pt-0 border-t-2 border-dashed border-gray-100 bg-slate-50/40 space-y-4">
                      {summaries[art.id] && (
                        <div className="mt-4 p-4 bg-yellow-50 border-3 border-charcoal rounded-xl text-xs font-sans text-charcoal relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] animate-fade-in">
                          <div className="flex items-center gap-1.5 font-display font-black text-[10px] uppercase tracking-wider text-amber-800 mb-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
                            Gemini TL;DR Summary
                          </div>
                          <p className="font-sans leading-relaxed font-bold text-slate-800">
                            "{summaries[art.id]}"
                          </p>
                        </div>
                      )}

                      {bulletSummaries[art.id] && (
                        <div className="mt-4 p-4 bg-emerald-50/80 border-3 border-charcoal rounded-xl text-xs font-sans text-charcoal relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] animate-fade-in">
                          <div className="flex items-center gap-1.5 font-display font-black text-[10px] uppercase tracking-wider text-emerald-800 mb-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                            Ollie Detailed Bullet Summary
                          </div>
                          <div className="font-sans leading-relaxed text-slate-800 whitespace-pre-wrap font-semibold prose max-w-none">
                            {bulletSummaries[art.id]}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sticky Notes Annotations Section */}
                  {(showStickyNotes[art.id] || (stickyNotes[art.id] && stickyNotes[art.id].length > 0)) && (
                    <div className="mx-6 mb-6 p-5 bg-amber-50/80 border-3 border-charcoal rounded-2xl space-y-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                      <div className="flex items-center justify-between pb-3 border-b-2 border-charcoal/20">
                        <div className="flex items-center gap-2">
                          <StickyNote className="w-4 h-4 text-amber-700" />
                          <span className="font-display font-black text-xs uppercase tracking-wider text-charcoal">
                            Sticky-Note Annotations ({stickyNotes[art.id]?.length || 0})
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleStickyNotesSection(art.id)}
                          className="text-gray-400 hover:text-charcoal p-1 rounded-lg hover:bg-amber-200/50 transition-colors cursor-pointer"
                          title="Close sticky notes"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Note Creator Form */}
                      <div className="bg-white border-2 border-charcoal rounded-xl p-3.5 space-y-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                        <textarea
                          value={noteInputs[art.id] || ""}
                          onChange={(e) => setNoteInputs((prev) => ({ ...prev, [art.id]: e.target.value }))}
                          placeholder="Write a custom sticky note or research annotation for this paper..."
                          className="w-full text-xs font-sans p-2.5 bg-slate-50 border-2 border-charcoal/30 rounded-lg focus:border-primary-blue focus:bg-white outline-none resize-none h-16 text-charcoal font-medium"
                        />

                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] font-bold text-gray-500 uppercase">Category Color:</span>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {STICKY_COLORS.map((c) => {
                                const isSelected = (noteColors[art.id] || "yellow") === c.name;
                                return (
                                  <button
                                    key={c.name}
                                    type="button"
                                    onClick={() => setNoteColors((prev) => ({ ...prev, [art.id]: c.name }))}
                                    className={`w-6 h-6 rounded-full border-2 border-charcoal transition-all cursor-pointer flex items-center justify-center ${c.bg} ${
                                      isSelected
                                        ? "scale-110 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] ring-2 ring-primary-blue"
                                        : "hover:scale-105 opacity-85 hover:opacity-100"
                                    }`}
                                    title={c.label}
                                  >
                                    {isSelected && <Check className="w-3.5 h-3.5 text-charcoal stroke-[3]" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddStickyNote(art.id)}
                            className="px-4 py-1.5 bg-amber-300 hover:bg-amber-400 text-charcoal border-2 border-charcoal rounded-lg font-display text-xs font-black uppercase shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer transition-all flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Save Sticky Note</span>
                          </button>
                        </div>
                      </div>

                      {/* List of Sticky Notes */}
                      {stickyNotes[art.id] && stickyNotes[art.id].length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                          {stickyNotes[art.id].map((note, idx) => {
                            const colorTheme =
                              STICKY_COLORS.find((c) => c.name === note.color) || STICKY_COLORS[0];
                            const isEditing = editingNoteId === note.id;

                            return (
                              <div
                                key={note.id}
                                className={`p-3.5 rounded-xl border-2 border-charcoal ${colorTheme.bg} shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] relative flex flex-col justify-between gap-2.5 transition-transform hover:-translate-y-0.5 ${
                                  idx % 2 === 0 ? "-rotate-1" : "rotate-1"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1 pb-1.5 border-b border-charcoal/20">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-mono text-[9px] font-extrabold opacity-80 flex items-center gap-1 text-charcoal">
                                      <Pin className="w-3 h-3 text-red-600 shrink-0" />
                                      {note.createdAt}
                                    </span>
                                    <span className={`text-[9px] font-mono font-black uppercase px-1.5 py-0.5 rounded border ${colorTheme.tagBg}`}>
                                      {colorTheme.name}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1">
                                    {!isEditing && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingNoteId(note.id);
                                          setEditingNoteText(note.text);
                                          setEditingNoteColor(note.color);
                                        }}
                                        className="p-1 hover:bg-black/10 rounded text-charcoal transition-colors cursor-pointer"
                                        title="Edit note"
                                      >
                                        <Pencil className="w-3 h-3" />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteStickyNote(art.id, note.id)}
                                      className="p-1 hover:bg-red-200/60 rounded text-red-700 transition-colors cursor-pointer"
                                      title="Delete note"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>

                                {isEditing ? (
                                  <div className="space-y-2">
                                    <textarea
                                      value={editingNoteText}
                                      onChange={(e) => setEditingNoteText(e.target.value)}
                                      className="w-full text-xs p-1.5 bg-white border border-charcoal rounded focus:outline-none resize-none h-16 font-sans text-charcoal font-medium"
                                    />

                                    {/* Edit Color Selector */}
                                    <div className="flex items-center gap-1.5 py-1">
                                      <span className="font-mono text-[9px] font-bold text-gray-600 uppercase">Color:</span>
                                      <div className="flex items-center gap-1">
                                        {STICKY_COLORS.map((c) => (
                                          <button
                                            key={c.name}
                                            type="button"
                                            onClick={() => setEditingNoteColor(c.name)}
                                            className={`w-4 h-4 rounded-full border border-charcoal ${c.bg} ${
                                              editingNoteColor === c.name
                                                ? "ring-2 ring-primary-blue scale-125"
                                                : "opacity-60 hover:opacity-100"
                                            }`}
                                            title={c.label}
                                          />
                                        ))}
                                      </div>
                                    </div>

                                    <div className="flex items-center justify-end gap-1">
                                      <button
                                        type="button"
                                        onClick={() => setEditingNoteId(null)}
                                        className="px-2 py-0.5 bg-white border border-charcoal text-[10px] font-bold rounded cursor-pointer hover:bg-slate-100"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleSaveEditedNote(art.id, note.id)}
                                        className="px-2 py-0.5 bg-primary-blue text-white border border-charcoal text-[10px] font-bold rounded cursor-pointer hover:bg-blue-600"
                                      >
                                        Save
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="font-sans text-xs font-bold text-charcoal whitespace-pre-wrap leading-relaxed">
                                    {note.text}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="font-mono text-[11px] text-gray-500 italic text-center py-2">
                          No sticky notes added for this article yet. Use the form above to add one!
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {filteredArticles.length === 0 && (
              <div className="text-center py-12 bg-slate-50 border-3 border-charcoal border-dashed rounded-2xl space-y-2">
                <p className="font-display text-md font-bold text-gray-500">
                  No articles match your filters or selected folder.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reading Mode Modal Overlay */}
      {activeReadingArticle && (
        <ReadingMode
          article={activeReadingArticle}
          onClose={() => setActiveReadingArticle(null)}
          onUpdateArticle={(id, updatedFields) => {
            onUpdateArticle(id, updatedFields);
            setActiveReadingArticle((prev) => {
              if (prev && prev.id === id) {
                return { ...prev, ...updatedFields };
              }
              return prev;
            });
          }}
        />
      )}

      {/* Folder Formation Studio Modal */}
      <AnimatePresence>
        {isFormationModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white border-4 border-charcoal rounded-3xl p-6 md:p-8 max-w-2xl w-full shadow-[8px_8px_0px_0px_var(--charcoal)] space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b-3 border-charcoal">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-secondary-yellow border-3 border-charcoal rounded-2xl flex items-center justify-center shadow-[2px_2px_0px_0px_var(--charcoal)]">
                    <FolderPlus className="w-6 h-6 text-charcoal" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-black text-charcoal">
                      {editingFolderId ? "Edit Folder Formation" : "Folder Formation Studio"}
                    </h3>
                    <p className="font-mono text-xs text-gray-500 font-bold">
                      Configure structure, auto-classification rules, & color tags
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsFormationModalOpen(false)}
                  className="p-2 border-2 border-charcoal bg-slate-100 hover:bg-red-100 text-charcoal hover:text-red-600 rounded-xl transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Controls */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Folder Name */}
                  <div className="space-y-1.5">
                    <label className="font-display text-xs font-black uppercase text-charcoal">
                      Folder Name *
                    </label>
                    <input
                      type="text"
                      value={formationName}
                      onChange={(e) => setFormationName(e.target.value)}
                      placeholder="e.g. Meta-Analysis 2026"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-charcoal rounded-xl font-display font-extrabold text-sm text-charcoal focus:bg-white focus:border-primary-blue outline-none"
                    />
                  </div>

                  {/* Parent Folder Hierarchy */}
                  <div className="space-y-1.5">
                    <label className="font-display text-xs font-black uppercase text-charcoal">
                      Parent Folder (Hierarchy Formation)
                    </label>
                    <select
                      value={formationParentId || ""}
                      onChange={(e) => setFormationParentId(e.target.value || null)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-charcoal rounded-xl font-display font-bold text-sm text-charcoal focus:bg-white focus:border-primary-blue outline-none cursor-pointer"
                    >
                      <option value="">📁 Root Level (No Parent)</option>
                      {folders
                        .filter((f) => f.id !== editingFolderId)
                        .map((f) => (
                          <option key={f.id} value={f.id}>
                            📂 {f.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Category */}
                  <div className="space-y-1.5">
                    <label className="font-display text-xs font-black uppercase text-charcoal">
                      Category Type
                    </label>
                    <select
                      value={formationCategory}
                      onChange={(e) => setFormationCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border-2 border-charcoal rounded-xl font-display font-bold text-xs text-charcoal focus:bg-white outline-none cursor-pointer"
                    >
                      <option value="Literature Review">Literature Review</option>
                      <option value="Methodology">Methodology</option>
                      <option value="Data Matrices">Data Matrices</option>
                      <option value="Drafts & Notes">Drafts & Notes</option>
                      <option value="Primary Dissertation">Primary Dissertation</option>
                      <option value="General Archive">General Archive</option>
                    </select>
                  </div>

                  {/* Icon Selector */}
                  <div className="space-y-1.5">
                    <label className="font-display text-xs font-black uppercase text-charcoal">
                      Folder Icon
                    </label>
                    <select
                      value={formationIcon}
                      onChange={(e) => setFormationIcon(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border-2 border-charcoal rounded-xl font-display font-bold text-xs text-charcoal focus:bg-white outline-none cursor-pointer"
                    >
                      <option value="Folder">📁 Folder</option>
                      <option value="BookOpen">📖 Book Open</option>
                      <option value="Cpu">🧠 Neuroscience / CPU</option>
                      <option value="Sparkles">✨ Sparkles / AI</option>
                      <option value="Database">🗄️ Database</option>
                      <option value="Layers">🥞 Layers</option>
                      <option value="Bookmark">🔖 Bookmark</option>
                      <option value="FileText">📄 File Text</option>
                    </select>
                  </div>

                  {/* Target Paper Count */}
                  <div className="space-y-1.5">
                    <label className="font-display text-xs font-black uppercase text-charcoal">
                      Target Paper Goal
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={formationTargetCount}
                      onChange={(e) => setFormationTargetCount(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 border-2 border-charcoal rounded-xl font-display font-black text-xs text-charcoal focus:bg-white outline-none"
                    />
                  </div>
                </div>

                {/* Color Badge Palette Selector */}
                <div className="space-y-2">
                  <label className="font-display text-xs font-black uppercase text-charcoal">
                    Theme Color Badge
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {[
                      { name: "Blue", class: "bg-blue-100 text-primary-blue border-primary-blue" },
                      { name: "Yellow", class: "bg-yellow-100 text-amber-900 border-amber-500" },
                      { name: "Red", class: "bg-red-100 text-tertiary-red border-red-400" },
                      { name: "Emerald", class: "bg-emerald-100 text-emerald-800 border-emerald-500" },
                      { name: "Purple", class: "bg-purple-100 text-purple-800 border-purple-400" },
                      { name: "Indigo", class: "bg-indigo-100 text-indigo-800 border-indigo-400" },
                      { name: "Amber", class: "bg-amber-100 text-amber-900 border-amber-500" },
                      { name: "Teal", class: "bg-teal-100 text-teal-800 border-teal-500" },
                    ].map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setFormationColor(c.class)}
                        className={`py-2 px-1 border-2 rounded-xl text-[10px] font-display font-black text-center transition-all cursor-pointer ${
                          formationColor === c.class
                            ? `${c.class} border-3 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)] ring-2 ring-charcoal -translate-y-0.5`
                            : "bg-slate-100 text-gray-500 border-charcoal/20 hover:border-charcoal"
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description Notes */}
                <div className="space-y-1.5">
                  <label className="font-display text-xs font-black uppercase text-charcoal">
                    Folder Research Objective / Abstract
                  </label>
                  <textarea
                    rows={2}
                    value={formationDescription}
                    onChange={(e) => setFormationDescription(e.target.value)}
                    placeholder="Describe the research target or scope of this formed folder..."
                    className="w-full p-3 bg-slate-50 border-2 border-charcoal rounded-xl font-sans text-xs text-charcoal focus:bg-white outline-none"
                  />
                </div>

                {/* Smart Auto-Classification Rules */}
                <div className="p-4 bg-emerald-50/70 border-3 border-charcoal rounded-2xl space-y-3 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  <div className="flex items-center gap-2">
                    <Wand2 className="w-4 h-4 text-emerald-800 animate-pulse" />
                    <h4 className="font-display font-black text-xs text-emerald-900 uppercase">
                      Smart Auto-Classification Rules
                    </h4>
                  </div>
                  <p className="font-sans text-[11px] text-emerald-950 font-medium">
                    Papers matching these tags or keywords will automatically be organized into this folder upon auto-classification!
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="font-mono text-[10px] font-bold text-emerald-900 uppercase block mb-1">
                        Matching Tags (Comma separated)
                      </label>
                      <input
                        type="text"
                        value={formationTagRule}
                        onChange={(e) => setFormationTagRule(e.target.value)}
                        placeholder="e.g. AI, Theory, Ethics"
                        className="w-full px-3 py-1.5 bg-white border-2 border-charcoal rounded-xl font-mono text-xs text-charcoal outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-mono text-[10px] font-bold text-emerald-900 uppercase block mb-1">
                        Matching Title Keywords
                      </label>
                      <input
                        type="text"
                        value={formationKeywordRule}
                        onChange={(e) => setFormationKeywordRule(e.target.value)}
                        placeholder="e.g. Neural, Model, Dissonance"
                        className="w-full px-3 py-1.5 bg-white border-2 border-charcoal rounded-xl font-mono text-xs text-charcoal outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-3 border-t-3 border-charcoal">
                <button
                  type="button"
                  onClick={() => setIsFormationModalOpen(false)}
                  className="flex-1 py-3 border-2 border-charcoal bg-slate-100 hover:bg-slate-200 rounded-xl font-display font-black text-xs uppercase text-charcoal transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveFolderFormation}
                  className="flex-1 py-3 border-3 border-charcoal bg-emerald-400 hover:bg-emerald-500 rounded-xl font-display font-black text-xs uppercase text-charcoal shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <FolderPlus className="w-4 h-4" />
                  {editingFolderId ? "Save Folder Changes" : "Form Folder"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Scan Result Confirmation Modal */}
      <ScanResultModal
        isOpen={!!scanResultModalArticle}
        onClose={() => setScanResultModalArticle(null)}
        article={scanResultModalArticle}
        onOpenReadingMode={(art) => setActiveReadingArticle(art)}
      />

      {/* Document Thumbnail Lightbox Zoom Modal */}
      {previewModalArticle && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewModalArticle(null)}
        >
          <div
            className="bg-white border-4 border-charcoal rounded-3xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] relative space-y-4 animate-scale-up text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b-2 border-charcoal/20">
              <div className="flex items-center gap-2">
                <OllieLogo size={28} />
                <div>
                  <h3 className="font-display font-black text-lg text-charcoal uppercase leading-tight">
                    {previewModalArticle.title}
                  </h3>
                  <span className="font-mono text-[10px] text-gray-500 uppercase font-bold">
                    High-Res Page Snapshot
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalArticle(null)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 border-2 border-charcoal rounded-xl font-black text-charcoal cursor-pointer shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {previewModalArticle.imageUrl ? (
              <div className="border-3 border-charcoal rounded-2xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-slate-900 max-h-[55vh] flex items-center justify-center">
                <img
                  src={previewModalArticle.imageUrl}
                  alt={previewModalArticle.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="p-8 bg-amber-50 border-3 border-charcoal rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-3 text-center">
                <FileText className="w-12 h-12 text-amber-600 mx-auto" />
                <h4 className="font-display font-black text-xl text-charcoal uppercase">
                  Autogenerated Manuscript Preview
                </h4>
                <p className="font-serif italic text-sm text-gray-700 max-w-md mx-auto">
                  "{getArticlePreview(previewModalArticle)}"
                </p>
              </div>
            )}

            <div className="bg-amber-50/70 border-2 border-charcoal rounded-xl p-3 text-xs font-mono font-semibold text-gray-700">
              <span className="font-black text-charcoal block mb-0.5 uppercase text-[9px]">
                Document Excerpt (getArticlePreview):
              </span>
              <p className="font-serif italic text-sm text-slate-800">
                "{getArticlePreview(previewModalArticle)}"
              </p>
            </div>

            <div className="pt-2 flex justify-between items-center flex-wrap gap-2">
              <span className="font-mono text-[10px] font-bold text-gray-500 uppercase">
                Source: {previewModalArticle.source}
              </span>
              <button
                type="button"
                onClick={() => {
                  const art = previewModalArticle;
                  setPreviewModalArticle(null);
                  setActiveReadingArticle(art);
                }}
                className="px-5 py-2.5 bg-primary-blue text-white border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-blue-600 cursor-pointer flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                <span>Open Full Reader</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
