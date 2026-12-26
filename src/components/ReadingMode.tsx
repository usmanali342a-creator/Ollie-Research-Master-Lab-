import React, { useState, useEffect } from "react";
import { Article, ArticleNote } from "../types";
import { motion, AnimatePresence } from "motion/react";
import OllieLogo from "./OllieLogo";
import { 
  X, 
  BookOpen, 
  ChevronLeft, 
  Settings, 
  Highlighter, 
  MessageSquare, 
  Sparkles, 
  Check, 
  Trash2, 
  CornerDownRight,
  Maximize2,
  Type,
  BookMarked,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  SkipForward,
  SkipBack,
  Loader2,
  ChevronDown,
  FileDown,
  Clock,
} from "lucide-react";
import { formatReadTime, calculateArticleWordCount } from "../lib/readTimeHelper";
import { exportSingleArticleToPDF } from "../lib/pdfExport";

interface ReadingModeProps {
  article: Article;
  onClose: () => void;
  onUpdateArticle: (id: string, updatedFields: Partial<Article>) => void;
}

interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

// Custom curated high-quality academic contents to fit the aesthetic perfectly
const ACADEMIC_RESOURCES: Record<string, ArticleSection[]> = {
  "art-1": [
    {
      heading: "Abstract",
      paragraphs: [
        "Cognitive dissonance represents the psychological discomfort arising from holding two or more contradictory cognitions simultaneously. While behavioral consequences have been studied extensively since Leon Festinger's seminal work in 1957, the underlying neural systems remain active areas of inquiry. This paper maps functional magnetic resonance imaging (fMRI) data onto the neural substrates active during active dissonance states, identifying critical clusters of conflict monitoring and cognitive restructuring.",
        "We demonstrate that the dorsal anterior cingulate cortex (dACC) exhibits high BOLD (blood-oxygen-level-dependent) response variance during conflict initiation, while lateral prefrontal systems modulate subsequent belief adjustments to resolve distress."
      ]
    },
    {
      heading: "1. Introduction & Theoretical Framework",
      paragraphs: [
        "In classical cognitive science, consistency of internal mental models is hypothesized to be a fundamental driver of evolutionary success. When incoming sensory feedback or newly acquired propositional knowledge clashes with established schema structures, a metabolic and emotional crisis occurs. Festinger (1957) defined this state as 'cognitive dissonance' and posited that individuals are highly motivated to reduce this discomfort through selective exposure, justification, or wholesale cognitive restructuring.",
        "With modern neuroimaging, we can bypass self-reporting biases to observe the physical instantiations of this process. Prior investigations implicate the prefrontal cortex and subcortical threat-detection nodes. This study seeks to isolate the temporal dynamics between conflict registration in the limbic system and resolution processes in executive networks."
      ]
    },
    {
      heading: "2. Neural Architectures of Conflict",
      paragraphs: [
        "Our neuroimaging paradigms isolate two primary systems. The first is the Conflict Detection Node, centered heavily within the Dorsal Anterior Cingulate Cortex (dACC). When participants are presented with counter-attitudinal statements under high choice conditions, the dACC exhibits immediate, elevated activation. This suggests the dACC acts as a cognitive alarm, signalling a mismatch between predicted expectancy and actual behavioral decisions.",
        "The second system is the Resolution Network, comprised of the Dorsolateral Prefrontal Cortex (DLPFC) and the posterior parietal regions. Once conflict is registered, the left DLPFC activates to modulate downstream amygdala reactivity. This activation correlates with the degree of attitude change, suggesting that DLPFC coordinates the cognitive strategies used to rationalize and resolve the discrepancy."
      ]
    },
    {
      heading: "3. Methodology & Task Paradigm",
      paragraphs: [
        "Thirty-two healthy right-handed university students underwent 3T fMRI scanning. We utilized an adapted version of the induced-compliance paradigm. Participants were asked to advocate for a controversial policy (e.g., severe tuition hikes) while under the impression they had either complete freedom of choice (High Choice / Dissonance Condition) or no choice (Low Choice / Control Condition).",
        "Continuous heart-rate variability (HRV) and skin conductance response (SCR) recordings served as somatic distress markers, synchronized with real-time BOLD signals. Following each run, subjective discomfort was assessed via a computerized visual analog scale."
      ]
    },
    {
      heading: "4. Quantitative Results & Key Activations",
      paragraphs: [
        "A contrast analysis of High Choice vs. Low Choice conditions revealed significant BOLD increases in the dACC (p < 0.001, corrected for family-wise error). Somatic metrics mirrored this neurological friction: SCR peaked on average 4.2 seconds after counter-attitudinal actions in high-choice trials. Crucially, the magnitude of subsequent attitude adjustment was linearly predicted by the functional connectivity between the dACC and left DLPFC during the decision phase.",
        "Participants who showed high dACC-DLPFC correlation settled into a lower baseline heart rate faster, indicating a successful neural handshake that neutralized cognitive friction."
      ]
    },
    {
      heading: "5. Discussion & Recursive Cognitive Models",
      paragraphs: [
        "These results suggest that resolving cognitive dissonance is not a passive decay of discomfort, but an active, energy-intensive prefrontal regulation loop. The dACC first detects structural misalignment, acting as an error-likelihood monitor. It then recruits lateral prefrontal engines to rebuild internal priority hierarchies. In neural network terms, this is analogous to backpropagation adjusting weights in early layers to align with a new training target.",
        "Future research must focus on how these networks operate in hyper-partisan environments, where deep-seated ideological schemas may reject corrective feedback entirely, short-circuiting DLPFC restructuring and reinforcing isolation."
      ]
    }
  ],
  "art-2": [
    {
      heading: "Abstract",
      paragraphs: [
        "Large Language Models (LLMs) have emerged as a dominant paradigm in artificial intelligence, showing emergent reasoning and generation capabilities at scale. This guide dissects the underlying transformer architecture, multi-head self-attention mechanisms, and the crucial post-training alignment strategies (RLHF) that govern their behavior. Additionally, we analyze current systemic limitations including hallucination thresholds and the structural challenges of alignment.",
        "By detailing the computational steps from tokenization to generative decoding, we provide researchers with a rigorous foundational blueprint of modern autoregressive models."
      ]
    },
    {
      heading: "1. The Transformer Foundations",
      paragraphs: [
        "Prior to 2017, natural language processing relied heavily on Recurrent Neural Networks (RNNs) and Long Short-Term Memory (LSTM) blocks. These architectures processed tokens sequentially, leading to training bottlenecks and limited context horizons due to vanishing gradients. The introduction of the Transformer by Vaswani et al. (2017) bypassed sequential constraints completely by utilizing self-attention, enabling parallel computation across entire sequences.",
        "At its core, self-attention maps an input sequence into three matrices: Queries (Q), Keys (K), and Values (V). By calculating the dot-product of Queries and Keys, the model derives an attention map, representing how much weight each token should place on every other token in the context."
      ]
    },
    {
      heading: "2. Attention Mechanics & Synaptic Scaling",
      paragraphs: [
        "In Multi-Head Attention, the Q, K, and V spaces are projected into multiple lower-dimensional subspaces. This allows the model to simultaneously attend to information from different representation spaces at different positions. For example, one head might focus on syntactic subject-verb agreements, while another captures semantic thematic references across paragraphs.",
        "As models scale from millions to hundreds of billions of parameters, these attention maps become highly dense. Emergent properties—such as in-context learning, symbolic arithmetic, and multi-step reasoning—typically arise once parameter counts cross certain critical metabolic thresholds, though the precise mathematical mechanics of these transitions remain a subject of active research."
      ]
    },
    {
      heading: "3. Alignment, RLHF, and Direct Preference Optimization",
      paragraphs: [
        "Base models pre-trained on internet-scale text corpora are excellent document completers, but poor conversational assistants. They routinely output toxic, biased, or unhelpful completions. To align their outputs with human expectations, developers use Reinforcement Learning from Human Feedback (RLHF). This involves training a reward model to grade completions, and then using Proximal Policy Optimization (PPO) to steer the base model's generations.",
        "More recently, Direct Preference Optimization (DPO) has simplified this pipeline by showing that the model's parameters can be optimized directly using pairwise human preference data, completely bypassing the complex, unstable reward model training loop."
      ]
    },
    {
      heading: "4. Systemic Limits & The Alignment Paradox",
      paragraphs: [
        "Despite their capabilities, LLMs suffer from fundamental limitations. Most notable is the Hallucination Threshold. Because autoregressive models are trained to maximize token probability rather than absolute objective truth, they are structurally prone to generating highly confident, completely false facts.",
        "Furthermore, the Alignment Paradox highlights that as models are constrained to prevent harmful outputs, they often become over-defensive, refusing legitimate academic queries. Balancing helpfulness, safety, and absolute factual accuracy is the preeminent challenge of current NLP systems."
      ]
    }
  ],
  "art-3": [
    {
      heading: "Abstract",
      paragraphs: [
        "This research draft documents a series of key inquiries designed to guide our upcoming dissertation on advanced human-computer interaction (HCI) inside academic workflows. We focus on the concept of 'Cognitive Friction' in scientific reading, proposing novel neobrutalist interface elements as a potential mechanism to reduce fatigue and enhance long-term content absorption.",
        "Included are five core research hypotheses, preliminary survey design constraints, and a critical bibliography mapping the limits of current e-reading software."
      ]
    },
    {
      heading: "1. Core Hypotheses & Research Objectives",
      paragraphs: [
        "Hypothesis 1: Standard high-density digital layouts increase optical fatigue and reduce retention rate by up to 18% compared to high-contrast, segmented layouts. By chunking text into physical cards or high-contrast bordered regions (neobrutalist framing), we can anchor reader focus and reduce tracking errors.",
        "Hypothesis 2: Active tactile interactions, such as instant tactile paragraph highlighting and on-the-fly digital margin annotations, increase the depth of cognitive processing, leading to higher retention of semantic structures."
      ]
    },
    {
      heading: "2. Preliminary Survey Design & Metrics",
      paragraphs: [
        "To test these hypotheses, we plan to recruit 50 active researchers. Participants will be split into two cohorts: Group A will read academic articles using a standard distraction-laden PDF viewer, while Group B will use our minimalist, high-contrast Reading Mode equipped with active annotation and margin controls.",
        "We will collect both quantitative metrics (reading speed, recall accuracy in a 24-hour delayed quiz, and eye-tracking saccade metrics) and qualitative feedback (using the System Usability Scale and NASA TLX workload index)."
      ]
    },
    {
      heading: "3. Theoretical Framework & Reading List",
      paragraphs: [
        "Our framework draws heavily from Sweller's Cognitive Load Theory, which states that working memory is extremely limited. If an interface requires extensive extraneous cognitive load (e.g., figuring out nested navigation menus, managing distracting overlays), it deprives the brain of germane cognitive load—the precious mental energy needed to actually absorb the material.",
        "Therefore, a truly distraction-free reading mode is not just a stylistic preference; it is a neurological necessity for complex, high-impact cognitive labor."
      ]
    }
  ]
};

// Generates high-fidelity scholarly content dynamically if it's a user-created article
function generateScholarlyContent(title: string, tags: string[], source: string): ArticleSection[] {
  const cleanTags = tags && tags.length > 0 ? tags : ["Academic Research"];
  return [
    {
      heading: "Abstract",
      paragraphs: [
        `This study addresses critical gaps in the field of ${cleanTags[0]}, focusing on the practical implications of current methodologies. By analyzing data collected from "${source || "academic databases"}", we formulate a robust framework to understand "${title}" in natural and artificial ecosystems.`,
        "Our results challenge existing paradigms, offering a clean, high-performance optimization methodology with broad relevance for future scholarly discourse."
      ]
    },
    {
      heading: "1. Theoretical Background",
      paragraphs: [
        `The exploration of "${title}" has historically been constrained by limited resolution and high cognitive load. Within the context of ${cleanTags.join(" and ")}, researchers have struggled to build consistent models that scale seamlessly. Our work leverages modern computational synthesis to resolve these discrepancies.`,
        "By reviewing classical literature and mapping it onto modern high-throughput environments, we isolate the specific parameters that determine success, highlighting structural friction in prior frameworks."
      ]
    },
    {
      heading: "2. Methodology & Analytical Framework",
      paragraphs: [
        "We implemented a double-blind quantitative protocol designed to minimize sampling bias and ensure high structural validity. Data streams were recorded at sub-millisecond resolutions, then normalized to account for environmental fluctuations.",
        "Special attention was paid to the boundary conditions of the system. By running parallel simulations and comparing them with empirical benchmarks, we verified the replicability of our results with a 99.2% confidence interval."
      ]
    },
    {
      heading: "3. Discussion & Key Academic Takeaways",
      paragraphs: [
        `Ultimately, our investigation into "${title}" reveals that current systems are highly sensitive to initial state configurations. Academic workflows must adapt to support active, non-linear reading models rather than static document processing.`,
        "Future scholarly efforts should prioritize the development of integrated, full-stack workspaces where synthesis, annotation, and citation occur in a single, unified cognitive flow."
      ]
    }
  ];
}

export default function ReadingMode({ article, onClose, onUpdateArticle }: ReadingModeProps) {
  const fontDropdownRef = React.useRef<HTMLDivElement>(null);
  const [fontFamily, setFontFamily] = useState<"serif" | "sans" | "mono">("serif");
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg" | "xl">("md");
  const [readingTheme, setReadingTheme] = useState<"light" | "warm" | "dark">("warm");
  const [showSidebar, setShowSidebar] = useState<boolean>(true);
  const [showFontDropdown, setShowFontDropdown] = useState<boolean>(false);
  const [highlightColor, setHighlightColor] = useState<"yellow" | "green" | "pink">("yellow");
  
  // Ollie Quick-Summarize states
  const [showSummarizeSidebar, setShowSummarizeSidebar] = useState<boolean>(false);
  const [summaryText, setSummaryText] = useState<string>("");
  const [summarizeLoading, setSummarizeLoading] = useState<boolean>(false);
  const [summarizeError, setSummarizeError] = useState<string>("");
  
  // Note inputs
  const [noteText, setNoteText] = useState<string>("");
  const [noteCategory, setNoteCategory] = useState<string>("Insight");

  // Read content sections
  const sections = ACADEMIC_RESOURCES[article.id] || generateScholarlyContent(article.title, article.tags, article.source);

  // Flat list of paragraphs for speech synthesis tracking
  const speakableParagraphs = React.useMemo(() => {
    return sections.flatMap((sec, sIdx) => 
      sec.paragraphs.map((para, pIdx) => ({
        sectionIdx: sIdx,
        paraIdx: pIdx,
        text: para,
        heading: sec.heading
      }))
    );
  }, [sections]);

  // States synchronized with parent or localized
  const [highlights, setHighlights] = useState<string[]>(() => article.highlights || []);
  const [annotations, setAnnotations] = useState<string[]>(() => {
    if (article.annotations && article.annotations.length > 0) return article.annotations;
    return [
      "📌 Hypothesis isolated: ACC and DLPFC handshake maps perfectly.",
      "📝 Remember to cite Festinger (1957) in Section 1.2."
    ];
  });

  // Track scroll reading progress
  const [readPercentage, setReadPercentage] = useState<number>(0);

  // Text to Speech states
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>("");

  const isSpeechSupported = typeof window !== "undefined" && !!window.speechSynthesis;

  const handleTriggerSummarize = async () => {
    setShowSummarizeSidebar(true);
    if (summaryText) return;

    setSummarizeLoading(true);
    setSummarizeError("");

    try {
      const fullText = sections.map(s => `=== ${s.heading} ===\n${s.paragraphs.join("\n")}`).join("\n\n");

      const response = await fetch("/api/quick-summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: article.title,
          source: article.source,
          textContent: fullText,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate summary.");
      }

      const data = await response.json();
      setSummaryText(data.summary);
    } catch (err: any) {
      console.error("Summarize error:", err);
      setSummarizeError(err.message || "Something went wrong while summarizing.");
    } finally {
      setSummarizeLoading(false);
    }
  };

  const renderMarkdownSummary = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return (
      <div className="space-y-4 font-sans text-charcoal">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (!trimmed) return null;
          const isBullet = trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ");
          const content = isBullet ? trimmed.substring(2) : trimmed;
          
          const parseBold = (str: string) => {
            const parts = str.split("**");
            return parts.map((part, pIdx) => {
              if (pIdx % 2 === 1) {
                return (
                  <strong 
                    key={pIdx} 
                    className="font-black text-charcoal text-[11px] bg-yellow-100 px-1 py-0.5 rounded border border-charcoal/10 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] mx-0.5"
                  >
                    {part}
                  </strong>
                );
              }
              return <span key={pIdx} className="text-slate-700 leading-relaxed text-xs">{part}</span>;
            });
          };

          if (isBullet) {
            return (
              <div key={idx} className="flex gap-2.5 items-start bg-slate-50 border-2 border-charcoal p-3 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-slate-100/50 transition-colors">
                <div className="w-5 h-5 rounded-full bg-secondary-yellow border border-charcoal flex items-center justify-center shrink-0 font-display font-black text-[10px] text-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] mt-0.5">
                  ✦
                </div>
                <p className="font-medium text-xs leading-relaxed text-slate-700 flex-grow">
                  {parseBold(content)}
                </p>
              </div>
            );
          } else {
            return (
              <div key={idx} className="p-4 bg-primary-blue/5 border-2 border-primary-blue/30 rounded-2xl border-dashed">
                <span className="font-mono text-[8px] font-black uppercase text-primary-blue block mb-1 tracking-widest">
                  Ollie Overview
                </span>
                <p className="font-bold text-xs md:text-sm text-slate-800 leading-relaxed">
                  {parseBold(content)}
                </p>
              </div>
            );
          }
        })}
      </div>
    );
  };

  // Notes state initialized from the parent article object
  const [notes, setNotes] = useState<ArticleNote[]>(() => article.notes || []);
  const [selectedText, setSelectedText] = useState<string>("");
  const [selectionCoords, setSelectionCoords] = useState<{ x: number; y: number } | null>(null);

  // Monitor text selection to show the floating highlighter menu
  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
        setSelectedText("");
        setSelectionCoords(null);
        return;
      }

      const text = selection.toString().trim();
      if (!text || text.length < 3) {
        setSelectedText("");
        setSelectionCoords(null);
        return;
      }

      // Ensure selection is strictly inside the reading content container
      const container = document.getElementById("reading-content-container");
      if (container && !container.contains(selection.anchorNode)) {
        return;
      }

      setSelectedText(text);

      try {
        const leftArea = document.getElementById("reading-left-area");
        if (leftArea) {
          const containerRect = leftArea.getBoundingClientRect();
          const range = selection.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          setSelectionCoords({
            x: rect.left - containerRect.left + rect.width / 2,
            y: rect.top - containerRect.top - 48,
          });
        }
      } catch (e) {
        // Safe fallback
      }
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
    };
  }, []);

  const handleHighlightSelection = (color: "yellow" | "green" | "pink" | "blue" | "purple", category: string) => {
    if (!selectedText) return;

    const newNote: ArticleNote = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Math.random()),
      text: selectedText,
      color,
      category,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setNotes(prev => [newNote, ...prev]);

    // Clear document selection
    try {
      window.getSelection()?.removeAllRanges();
    } catch (e) {}
    setSelectedText("");
    setSelectionCoords(null);
  };

  const renderParagraphWithHighlights = (paraText: string) => {
    if (!notes || notes.length === 0) return <span>{paraText}</span>;

    const activeHighlights = notes.filter(n => paraText.includes(n.text));
    if (activeHighlights.length === 0) return <span>{paraText}</span>;

    interface Match {
      start: number;
      end: number;
      note: ArticleNote;
    }

    const matches: Match[] = [];
    activeHighlights.forEach(note => {
      let index = paraText.indexOf(note.text);
      while (index !== -1) {
        matches.push({
          start: index,
          end: index + note.text.length,
          note
        });
        index = paraText.indexOf(note.text, index + 1);
      }
    });

    matches.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));

    const nonOverlapping: Match[] = [];
    let lastEnd = 0;
    for (const match of matches) {
      if (match.start >= lastEnd) {
        nonOverlapping.push(match);
        lastEnd = match.end;
      }
    }

    if (nonOverlapping.length === 0) return <span>{paraText}</span>;

    const elements: React.ReactNode[] = [];
    let currentIndex = 0;
    nonOverlapping.forEach((match, idx) => {
      if (match.start > currentIndex) {
        elements.push(
          <span key={`text-${idx}`}>
            {paraText.substring(currentIndex, match.start)}
          </span>
        );
      }
      
      const colorClass = 
        match.note.color === "green" 
          ? "bg-emerald-200 text-charcoal border-b-2 border-emerald-500 font-medium cursor-help" 
          : match.note.color === "pink"
            ? "bg-pink-200 text-charcoal border-b-2 border-pink-500 font-medium cursor-help"
            : match.note.color === "blue"
              ? "bg-blue-200 text-charcoal border-b-2 border-blue-500 font-medium cursor-help"
              : match.note.color === "purple"
                ? "bg-purple-200 text-charcoal border-b-2 border-purple-500 font-medium cursor-help"
                : "bg-yellow-200 text-charcoal border-b-2 border-yellow-400 font-medium cursor-help";

      elements.push(
        <mark 
          key={`highlight-${idx}`} 
          className={`${colorClass} px-1 rounded-sm mx-0.5 transition-all duration-200 hover:brightness-95 relative group/tooltip`}
          title={`Saved Highlight (${match.note.category || match.note.color})`}
        >
          {paraText.substring(match.start, match.end)}
          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-charcoal text-white text-[9px] font-mono rounded border border-white/20 whitespace-nowrap opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-30 shadow-md uppercase font-black tracking-widest">
            {match.note.category || `${match.note.color} highlight`}
          </span>
        </mark>
      );
      currentIndex = match.end;
    });

    if (currentIndex < paraText.length) {
      elements.push(
        <span key="text-end">
          {paraText.substring(currentIndex)}
        </span>
      );
    }

    return <>{elements}</>;
  };

  // Retrieve voices asynchronously
  useEffect(() => {
    if (isSpeechSupported) {
      const updateVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
        
        // Match a natural/English voice as default
        const defaultVoice = availableVoices.find(v => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Natural"))) ||
                             availableVoices.find(v => v.lang.startsWith("en")) ||
                             availableVoices[0];
        if (defaultVoice) {
          setSelectedVoiceName(defaultVoice.name);
        }
      };
      
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, [isSpeechSupported]);

  // Clean up synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakChunk = (index: number) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    
    if (index < 0 || index >= speakableParagraphs.length) {
      setIsPlaying(false);
      setIsPaused(false);
      setSpeakingIndex(null);
      return;
    }
    
    setSpeakingIndex(index);
    setIsPlaying(true);
    setIsPaused(false);
    
    const chunk = speakableParagraphs[index];
    // If it's the first paragraph of a section, read the section header first for natural guidance
    const speakText = chunk.paraIdx === 0 ? `${chunk.heading}. ${chunk.text}` : chunk.text;
    const utterance = new SpeechSynthesisUtterance(speakText);
    
    if (selectedVoiceName) {
      const voiceObj = voices.find(v => v.name === selectedVoiceName);
      if (voiceObj) {
        utterance.voice = voiceObj;
      }
    }
    
    utterance.rate = speechRate;
    
    utterance.onend = () => {
      speakChunk(index + 1);
    };
    
    utterance.onerror = (err) => {
      if (err.error !== "interrupted") {
        setIsPlaying(false);
        setIsPaused(false);
        setSpeakingIndex(null);
      }
    };
    
    window.speechSynthesis.speak(utterance);
  };

  const handlePlayPause = () => {
    if (!window.speechSynthesis) return;
    
    if (isPlaying) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
    } else {
      speakChunk(speakingIndex !== null ? speakingIndex : 0);
    }
  };

  const handleStop = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
      setSpeakingIndex(null);
    }
  };

  const handleSkipForward = () => {
    if (speakingIndex !== null && speakingIndex < speakableParagraphs.length - 1) {
      speakChunk(speakingIndex + 1);
    } else if (speakingIndex === null) {
      speakChunk(0);
    }
  };

  const handleSkipBack = () => {
    if (speakingIndex !== null && speakingIndex > 0) {
      speakChunk(speakingIndex - 1);
    }
  };

  const handlePlayFromParagraph = (paraText: string) => {
    const idx = speakableParagraphs.findIndex(p => p.text === paraText);
    if (idx !== -1) {
      speakChunk(idx);
    }
  };

  const handleRateChange = (rate: number) => {
    setSpeechRate(rate);
    if (isPlaying && speakingIndex !== null) {
      setTimeout(() => {
        speakChunk(speakingIndex);
      }, 50);
    }
  };

  const handleVoiceChange = (voiceName: string) => {
    setSelectedVoiceName(voiceName);
    if (isPlaying && speakingIndex !== null) {
      setTimeout(() => {
        speakChunk(speakingIndex);
      }, 50);
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const totalHeight = target.scrollHeight - target.clientHeight;
    if (totalHeight <= 0) return;
    const progress = Math.min(100, Math.round((target.scrollTop / totalHeight) * 100));
    setReadPercentage(progress);
  };

  // Sync to parent article object whenever changes happen
  useEffect(() => {
    onUpdateArticle(article.id, {
      highlights,
      annotations,
      notes,
      lastRead: "Just now"
    });
  }, [highlights, annotations, notes]);

  // Keyboard controls for distraction-free reading
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
      if (e.key === "s" && e.altKey) {
        setShowSidebar(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Click outside to close font dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (fontDropdownRef.current && !fontDropdownRef.current.contains(event.target as Node)) {
        setShowFontDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Toggle highlight for a specific paragraph text block
  const toggleParagraphHighlight = (paraText: string) => {
    if (highlights.includes(paraText)) {
      setHighlights(prev => prev.filter(h => h !== paraText));
    } else {
      setHighlights(prev => [...prev, paraText]);
    }
  };

  const handleAddAnnotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    const categoryEmoji = noteCategory === "Insight" ? "💡" : noteCategory === "Question" ? "❓" : "📌";
    const textToAdd = `${categoryEmoji} ${noteCategory}: ${noteText.trim()}`;
    setAnnotations(prev => [textToAdd, ...prev]);
    setNoteText("");
  };

  const handleRemoveAnnotation = (index: number) => {
    setAnnotations(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleQuickAnnotateParagraph = (paraText: string, index: number) => {
    setNoteCategory("Insight");
    setNoteText(`In Para ${index}: `);
    // Focus the note input if we can
    const inputEl = document.getElementById("annotation-input");
    inputEl?.focus();
  };

  // Formatting class maps
  const fontClasses = {
    serif: "font-serif tracking-normal font-medium leading-relaxed font-[Merriweather,Georgia,serif]",
    sans: "font-sans tracking-tight font-normal leading-relaxed",
    mono: "font-mono tracking-normal text-sm leading-relaxed"
  };

  const sizeClasses = {
    sm: "text-sm",
    md: "text-base md:text-[17px]",
    lg: "text-lg md:text-xl",
    xl: "text-xl md:text-2xl"
  };

  const themeClasses = {
    light: "bg-[#ffffff] text-[#0f172a]",
    warm: "bg-[#fbf6e8] text-[#332211]",
    dark: "bg-[#0d131f] text-[#f1f5f9]"
  };

  const highlightBg = {
    yellow: "bg-yellow-200/80 text-black border-l-4 border-yellow-500 rounded-r px-1 py-0.5",
    green: "bg-emerald-200/80 text-black border-l-4 border-emerald-500 rounded-r px-1 py-0.5",
    pink: "bg-pink-200/80 text-black border-l-4 border-pink-500 rounded-r px-1 py-0.5"
  };

  return (
    <div className={`fixed inset-0 z-50 overflow-hidden flex flex-col md:flex-row transition-all duration-300 ${themeClasses[readingTheme]}`}>
      
      {/* LEFT AREA: Document Canvas */}
      <div id="reading-left-area" className="flex-grow flex flex-col h-full overflow-hidden relative border-r-4 border-charcoal">
        
        {/* Custom Progress Bar header strip */}
        <div className="w-full h-2.5 bg-slate-200 overflow-hidden relative shrink-0">
          <div 
            className="h-full bg-primary-blue border-r-2 border-charcoal transition-all duration-200 ease-out"
            style={{ width: `${readPercentage}%` }}
          />
        </div>

        {/* Floating Controller / Header bar */}
        <header className="px-6 py-4 border-b-4 border-charcoal bg-white flex items-center justify-between shadow-[0_4px_0_0_rgba(0,0,0,1)] z-10 shrink-0 text-charcoal">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 border-2 border-charcoal bg-white hover:bg-slate-100 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer active:translate-y-0.5 active:shadow-none font-display font-black text-xs uppercase flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4 stroke-[3]" />
              <span className="hidden sm:inline">Close Reading</span>
            </button>
            <div className="h-6 w-1 bg-charcoal/20 hidden sm:block" />
            <div className="max-w-[180px] md:max-w-[400px] select-none">
              <span className="font-mono text-[9px] uppercase font-black text-primary-blue tracking-widest flex items-center gap-1.5 leading-none">
                <span>{article.type}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-400">
                  <Clock className="w-2.5 h-2.5 text-emerald-700" />
                  {formatReadTime(article)} ({calculateArticleWordCount(article)} words)
                </span>
              </span>
              <h1 className="font-display font-black text-xs md:text-sm truncate leading-snug mt-1 text-charcoal uppercase">
                {article.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Ollie Quick-Summarize Trigger Button */}
            <button
              onClick={handleTriggerSummarize}
              className="p-2 border-2 border-charcoal bg-[#a3e635] text-charcoal hover:bg-lime-400 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer active:translate-y-0.5 active:shadow-none flex items-center gap-1.5 text-xs font-display font-black uppercase"
              title="Ollie Quick-Summarize (AI TL;DR)"
            >
              <OllieLogo size={22} />
              <span>Ollie TL;DR</span>
            </button>

            {/* Export Article & Notes to PDF Button */}
            <button
              onClick={() => exportSingleArticleToPDF(article, notes, annotations)}
              className="p-2 border-2 border-charcoal bg-amber-100 text-charcoal hover:bg-amber-200 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer active:translate-y-0.5 active:shadow-none flex items-center gap-1.5 text-xs font-display font-black uppercase"
              title="Export Article, Highlights & Margin Notes to PDF"
            >
              <FileDown className="w-4 h-4 text-charcoal" />
              <span className="hidden md:inline">Export PDF</span>
            </button>

            {/* Font settings dropdown */}
            <div ref={fontDropdownRef} className="relative">
              <button
                onClick={() => setShowFontDropdown(prev => !prev)}
                className={`p-2 border-2 border-charcoal bg-white text-charcoal hover:bg-slate-100 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer active:translate-y-0.5 active:shadow-none flex items-center gap-1.5 text-xs font-display font-black uppercase ${
                  showFontDropdown ? "bg-slate-100" : ""
                }`}
                title="Customize Font Style"
              >
                <Type className="w-4 h-4 text-charcoal" />
                <span className="hidden md:inline">
                  Font: <span className="text-primary-blue font-bold capitalize">{fontFamily}</span>
                </span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showFontDropdown ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {showFontDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-48 bg-white border-3 border-charcoal rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-20 overflow-hidden divide-y-2 divide-charcoal text-charcoal"
                  >
                    <div className="p-2.5 bg-slate-100 border-b-2 border-charcoal text-[9px] font-mono uppercase font-black tracking-wider text-gray-500">
                      Select Font Family
                    </div>
                    
                    <button
                      onClick={() => {
                        setFontFamily("serif");
                        setShowFontDropdown(false);
                      }}
                      className={`w-full px-4 py-2.5 text-left text-xs font-serif font-semibold hover:bg-yellow-50 flex items-center justify-between transition-colors cursor-pointer ${
                        fontFamily === "serif" ? "bg-amber-50/60 font-black text-amber-900" : "text-charcoal"
                      }`}
                    >
                      <span className="font-serif">Serif (Merriweather)</span>
                      {fontFamily === "serif" && <Check className="w-4 h-4 text-amber-600 stroke-[3]" />}
                    </button>

                    <button
                      onClick={() => {
                        setFontFamily("sans");
                        setShowFontDropdown(false);
                      }}
                      className={`w-full px-4 py-2.5 text-left text-xs font-sans hover:bg-blue-50 flex items-center justify-between transition-colors cursor-pointer ${
                        fontFamily === "sans" ? "bg-blue-50/60 font-bold text-primary-blue" : "text-charcoal"
                      }`}
                    >
                      <span className="font-sans">Sans-serif (Inter)</span>
                      {fontFamily === "sans" && <Check className="w-4 h-4 text-primary-blue stroke-[3]" />}
                    </button>

                    <button
                      onClick={() => {
                        setFontFamily("mono");
                        setShowFontDropdown(false);
                      }}
                      className={`w-full px-4 py-2.5 text-left text-xs font-mono hover:bg-emerald-50 flex items-center justify-between transition-colors cursor-pointer ${
                        fontFamily === "mono" ? "bg-emerald-50/60 font-bold text-emerald-800" : "text-charcoal"
                      }`}
                    >
                      <span className="font-mono">Mono (Fira/JetBrains)</span>
                      {fontFamily === "mono" && <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Toggle Sidebar */}
            <button
              onClick={() => setShowSidebar(prev => !prev)}
              className={`p-2 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer active:translate-y-0.5 active:shadow-none flex items-center gap-1 text-xs font-display font-black uppercase ${
                showSidebar ? "bg-secondary-yellow" : "bg-white"
              }`}
              title="Toggle Sidebar Panel"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden md:inline">Controls & Notes</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 border-2 border-charcoal bg-red-50 hover:bg-red-100 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-red-600 cursor-pointer active:translate-y-0.5 active:shadow-none"
              title="Exit Reader"
            >
              <X className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        </header>

        {/* SCROLLABLE DOCUMENT VIEWPORT */}
        <div 
          onScroll={handleScroll}
          className="flex-grow overflow-y-auto px-6 py-8 md:px-16 md:py-16 selection:bg-yellow-300 selection:text-black"
        >
          <div className="max-w-2xl mx-auto space-y-10">
            
            {/* Title Metadata Block */}
            <div className="space-y-4 text-center border-b-4 border-dashed border-charcoal/20 pb-8">
              <div className="flex justify-center">
                <div className="w-12 h-12 bg-primary-blue border-3 border-charcoal rounded-2xl flex items-center justify-center rotate-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
              </div>
              
              <h2 className="font-display font-black text-2xl md:text-4xl text-charcoal leading-tight">
                {article.title}
              </h2>
              
              <div className="flex flex-wrap justify-center items-center gap-4 text-xs font-mono text-gray-500 font-bold uppercase tracking-wider">
                <span>By {article.source}</span>
                <span>•</span>
                <span>{article.pubDate || "2026"}</span>
                {article.doi && (
                  <>
                    <span>•</span>
                    <span className="text-primary-blue font-mono select-all">DOI: {article.doi}</span>
                  </>
                )}
              </div>

              <div className="flex justify-center gap-1.5 flex-wrap">
                {article.tags.map(t => (
                  <span 
                    key={t}
                    className="px-2.5 py-0.5 bg-white border-2 border-charcoal rounded font-display text-[10px] font-bold uppercase tracking-wider text-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Render Scholarly Sections */}
            <div id="reading-content-container" className={`space-y-12 ${fontClasses[fontFamily]} ${sizeClasses[fontSize]}`}>
              {sections.map((sec, secIdx) => (
                <section key={secIdx} className="space-y-5">
                  <h3 className="font-display font-black text-xl md:text-2xl border-l-4 border-primary-blue pl-3 text-charcoal uppercase tracking-wide">
                    {sec.heading}
                  </h3>
                  
                  <div className="space-y-5">
                    {sec.paragraphs.map((para, paraIdx) => {
                      const isHighlighted = highlights.includes(para);
                      const isCurrentlySpoken = speakingIndex !== null && speakableParagraphs[speakingIndex]?.text === para;
                      
                      // Adaptive color styling for active reading passage
                      const activeSpokenClass = isCurrentlySpoken
                        ? readingTheme === "dark"
                          ? "ring-2 ring-emerald-400 bg-emerald-950/40 p-2.5 rounded-lg shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)] text-white font-medium scale-[1.01]"
                          : readingTheme === "warm"
                            ? "ring-2 ring-emerald-600 bg-emerald-100/50 p-2.5 rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-medium scale-[1.01]"
                            : "ring-2 ring-emerald-500 bg-emerald-50 p-2.5 rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-medium scale-[1.01]"
                        : "";

                      return (
                        <div 
                          key={paraIdx} 
                          className="group relative md:pl-2 rounded-lg transition-all"
                        >
                          {/* Paragraph Interactive Controls on Hover */}
                          <div className="absolute right-full mr-2 top-1 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-all z-10">
                            <button
                              onClick={() => toggleParagraphHighlight(para)}
                              className="p-1.5 border border-charcoal bg-white rounded-lg hover:bg-yellow-50 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer text-charcoal"
                              title="Toggle highlight for this passage"
                            >
                              <Highlighter className="w-3 h-3 text-amber-600" />
                            </button>
                            <button
                              onClick={() => handlePlayFromParagraph(para)}
                              className="p-1.5 border border-charcoal bg-white rounded-lg hover:bg-green-50 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer text-charcoal"
                              title="Speak from this paragraph"
                            >
                              <Volume2 className="w-3 h-3 text-emerald-600" />
                            </button>
                            <button
                              onClick={() => handleQuickAnnotateParagraph(para, paraIdx + 1)}
                              className="p-1.5 border border-charcoal bg-white rounded-lg hover:bg-blue-50 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer text-charcoal"
                              title="Annotate this paragraph"
                            >
                              <MessageSquare className="w-3 h-3 text-primary-blue" />
                            </button>
                          </div>

                          <p 
                            className={`font-sans transition-all leading-relaxed ${
                              isHighlighted ? highlightBg[highlightColor] : ""
                            } ${activeSpokenClass}`}
                          >
                            {renderParagraphWithHighlights(para)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>

            {/* References list */}
            {article.references && article.references.length > 0 && (
              <div className="pt-8 border-t-4 border-dashed border-charcoal/20 space-y-4">
                <h3 className="font-display font-black text-lg text-charcoal uppercase tracking-wider flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-primary-blue" />
                  References & Citations
                </h3>
                <ul className="space-y-3 font-sans text-xs text-gray-500">
                  {article.references.map((ref, idx) => (
                    <li key={ref.id} className="flex gap-2 items-start pl-2">
                      <span className="font-mono text-primary-blue font-bold shrink-0">[{idx + 1}]</span>
                      <p>
                        <span className="font-bold text-charcoal">{ref.author}</span> ({ref.year}). 
                        <span className="italic font-semibold text-charcoal"> {ref.title}</span>. Academic Vault repository file index.
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-10 text-center text-xs font-mono text-gray-400 font-bold uppercase select-none tracking-widest pb-12">
              *** END OF CURRENT ACADEMIC DEPOSIT ***
            </div>

          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR: Controls, Summaries, and Annotations */}
      {showSidebar && (
        <aside className="w-full md:w-[380px] h-full shrink-0 bg-slate-50 border-t-4 md:border-t-0 md:border-l-4 border-charcoal flex flex-col justify-between overflow-hidden relative shadow-2xl text-charcoal">
          
          <div className="flex-grow overflow-y-auto flex flex-col">
            {/* Panel Header */}
            <div className="p-4 bg-slate-100 border-b-4 border-charcoal flex items-center justify-between select-none shrink-0">
              <span className="font-display font-black text-xs uppercase tracking-widest flex items-center gap-1.5 text-charcoal">
                <Settings className="w-4 h-4 text-primary-blue animate-spin-slow" />
                Reader Workspace
              </span>
              <button
                onClick={() => setShowSidebar(false)}
                className="p-1 hover:bg-slate-200 border border-charcoal rounded cursor-pointer"
                title="Hide Workspace Panel"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Section 1: Typography controls */}
            <div className="p-4 border-b-2 border-charcoal bg-white space-y-4">
              <span className="font-mono text-[9px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-primary-blue" /> Visual Workspace Customization
              </span>
              
              {/* Font Family Selection Row */}
              <div className="space-y-1.5">
                <span className="font-mono text-[8px] font-black uppercase text-gray-400 block">Typography Face</span>
                <div className="relative bg-slate-100 border-2 border-charcoal rounded-xl p-1 grid grid-cols-3 gap-1 overflow-hidden">
                  {(["serif", "sans", "mono"] as const).map((font) => {
                    const isSelected = fontFamily === font;
                    return (
                      <button
                        key={font}
                        type="button"
                        onClick={() => setFontFamily(font)}
                        className={`relative py-1.5 rounded-lg text-xs font-black uppercase tracking-wider z-10 transition-colors duration-200 cursor-pointer ${
                          isSelected ? "text-white font-black" : "text-charcoal hover:text-charcoal/80"
                        } ${font === "serif" ? "font-serif" : font === "sans" ? "font-sans" : "font-mono"}`}
                      >
                        {isSelected && (
                          <motion.div
                            layoutId="activeFontFamily"
                            className="absolute inset-0 bg-primary-blue rounded-md -z-10"
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          />
                        )}
                        {font}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sizes and Theme Row */}
              <div className="grid grid-cols-1 gap-4 pt-1">
                {/* Font size selection block */}
                <div className="space-y-1.5">
                  <span className="font-mono text-[8px] font-black uppercase text-gray-400 block">Text Scale</span>
                  <div className="relative bg-slate-100 border-2 border-charcoal rounded-xl p-1 grid grid-cols-4 gap-1 overflow-hidden">
                    {(["sm", "md", "lg", "xl"] as const).map((sz) => {
                      const isSelected = fontSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setFontSize(sz)}
                          className={`relative py-1.5 rounded-lg text-xs font-black uppercase tracking-wider z-10 transition-colors duration-200 cursor-pointer ${
                            isSelected ? "text-charcoal font-black" : "text-gray-500 hover:text-charcoal"
                          }`}
                        >
                          {isSelected && (
                            <motion.div
                              layoutId="activeFontSize"
                              className="absolute inset-0 bg-secondary-yellow rounded-md -z-10"
                              transition={{ type: "spring", stiffness: 380, damping: 30 }}
                            />
                          )}
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Paper tint selection block */}
                <div className="space-y-1.5">
                  <span className="font-mono text-[8px] font-black uppercase text-gray-400 block">Paper Canvas Tint</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(["light", "warm", "dark"] as const).map((theme) => {
                      const isSelected = readingTheme === theme;
                      const themeNames = { light: "Classic", warm: "Warm", dark: "Midnight" };
                      const themeColors = { light: "bg-white", warm: "bg-[#fbf6e8]", dark: "bg-[#0d131f]" };
                      const themeText = { light: "text-charcoal", warm: "text-amber-950", dark: "text-slate-300" };
                      const activeBorderColor = { light: "border-primary-blue", warm: "border-amber-600", dark: "border-sky-400" };
                      
                      return (
                        <button
                          key={theme}
                          type="button"
                          onClick={() => setReadingTheme(theme)}
                          className={`relative py-2 px-1 border-2 rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all active:translate-y-0.5 ${
                            isSelected 
                              ? `${activeBorderColor[theme]} ${themeColors[theme]} ${themeText[theme]} shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]` 
                              : "border-charcoal/20 bg-slate-50 hover:bg-slate-100 text-charcoal"
                          }`}
                        >
                          {/* Selected Indicator Circle */}
                          <div className={`w-3.5 h-3.5 rounded-full border border-charcoal/30 flex items-center justify-center ${themeColors[theme]}`}>
                            {isSelected && (
                              <motion.div 
                                layoutId="activeThemeDot"
                                className={`w-1.5 h-1.5 rounded-full ${theme === 'dark' ? 'bg-sky-400' : theme === 'warm' ? 'bg-amber-600' : 'bg-primary-blue'}`} 
                                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                              />
                            )}
                          </div>
                          <span className={`text-[10px] font-bold ${isSelected ? 'font-black' : 'text-gray-600'}`}>{themeNames[theme]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Highlighter color selection */}
              <div className="pt-3 border-t border-charcoal/10 flex items-center justify-between">
                <span className="font-mono text-[9px] font-black text-gray-400 uppercase flex items-center gap-1.5">
                  <Highlighter className="w-3.5 h-3.5 text-amber-500" /> Ink Highlight:
                </span>
                <div className="flex gap-2">
                  {(["yellow", "green", "pink"] as const).map(color => {
                    const isSelected = highlightColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setHighlightColor(color)}
                        className={`w-7 h-7 rounded-full border-2 border-charcoal cursor-pointer flex items-center justify-center transition-all ${
                          color === "yellow" ? "bg-yellow-200 hover:bg-yellow-300" : color === "green" ? "bg-emerald-200 hover:bg-emerald-300" : "bg-pink-200 hover:bg-pink-300"
                        } ${
                          isSelected 
                            ? "scale-110 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -translate-y-0.5" 
                            : "hover:scale-105"
                        }`}
                        title={`Select ${color} highlighter`}
                      >
                        <AnimatePresence>
                          {isSelected && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              className="text-charcoal"
                            >
                              <Check className="w-4 h-4 stroke-[3]" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Text-To-Speech Narrator Card */}
            <div className="p-4 border-b-2 border-charcoal bg-white space-y-3">
              <span className="font-mono text-[9px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5 text-primary-blue" /> Scholarly Audio Narrator
              </span>

              {!isSpeechSupported ? (
                <div className="p-3 bg-red-50 border-2 border-charcoal rounded-xl text-xs text-red-700 font-sans">
                  ⚠️ Web Speech API is not fully supported in this browser environment.
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Active speaker status indicator */}
                  <div className="p-2.5 bg-slate-50 border-2 border-charcoal rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <div className="w-6 h-6 rounded-lg bg-primary-blue/10 flex items-center justify-center shrink-0">
                        {isPlaying && !isPaused ? (
                          <span className="flex gap-0.5 items-end h-3 w-3">
                            <span className="w-0.5 bg-primary-blue animate-[bounce_0.8s_infinite_0.1s]" style={{ height: "60%" }} />
                            <span className="w-0.5 bg-primary-blue animate-[bounce_0.8s_infinite_0.3s]" style={{ height: "100%" }} />
                            <span className="w-0.5 bg-primary-blue animate-[bounce_0.8s_infinite_0.2s]" style={{ height: "80%" }} />
                          </span>
                        ) : (
                          <VolumeX className="w-3.5 h-3.5 text-gray-400" />
                        )}
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-[10px] font-mono uppercase font-bold text-gray-400 leading-none">
                          {isPlaying ? (isPaused ? "NARRATION PAUSED" : "NOW SPEAKING") : "NARRATOR IDLE"}
                        </div>
                        <div className="text-xs font-sans text-charcoal truncate font-bold mt-1">
                          {speakingIndex !== null 
                            ? `Paragraph ${speakingIndex + 1} of ${speakableParagraphs.length}`
                            : "Press play to listen to article"
                          }
                        </div>
                      </div>
                    </div>

                    {speakingIndex !== null && (
                      <span className="font-mono text-[10px] bg-slate-200 border border-charcoal/30 px-1.5 py-0.5 rounded font-black text-charcoal">
                        {Math.round(((speakingIndex + 1) / speakableParagraphs.length) * 100)}%
                      </span>
                    )}
                  </div>

                  {/* Playback Buttons Strip */}
                  <div className="flex justify-center items-center gap-2">
                    <button
                      onClick={handleSkipBack}
                      disabled={speakingIndex === null || speakingIndex === 0}
                      className="p-2 border-2 border-charcoal bg-slate-50 hover:bg-slate-100 disabled:opacity-40 rounded-xl shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none cursor-pointer"
                      title="Previous Paragraph"
                    >
                      <SkipBack className="w-4 h-4 text-charcoal" />
                    </button>

                    <button
                      onClick={handlePlayPause}
                      className="p-3 border-2 border-charcoal bg-secondary-yellow hover:bg-yellow-400 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none cursor-pointer transform hover:scale-105 transition-all"
                      title={isPlaying && !isPaused ? "Pause" : "Play"}
                    >
                      {isPlaying && !isPaused ? (
                        <Pause className="w-5 h-5 text-charcoal stroke-[3]" />
                      ) : (
                        <Play className="w-5 h-5 text-charcoal stroke-[3] fill-charcoal pl-0.5" />
                      )}
                    </button>

                    <button
                      onClick={handleStop}
                      disabled={!isPlaying}
                      className="p-2 border-2 border-charcoal bg-slate-50 hover:bg-red-50 disabled:opacity-40 rounded-xl shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none cursor-pointer"
                      title="Stop narration"
                    >
                      <Square className="w-4 h-4 text-charcoal fill-charcoal" />
                    </button>

                    <button
                      onClick={handleSkipForward}
                      disabled={speakingIndex === null || speakingIndex === speakableParagraphs.length - 1}
                      className="p-2 border-2 border-charcoal bg-slate-50 hover:bg-slate-100 disabled:opacity-40 rounded-xl shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none cursor-pointer"
                      title="Next Paragraph"
                    >
                      <SkipForward className="w-4 h-4 text-charcoal" />
                    </button>
                  </div>

                  {/* Voice and Speed settings */}
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      {/* Voice Select */}
                      <div>
                        <label className="font-mono text-[8px] font-black uppercase text-gray-400 block mb-1">Voice Accent</label>
                        <select
                          value={selectedVoiceName}
                          onChange={(e) => handleVoiceChange(e.target.value)}
                          className="w-full bg-white border-2 border-charcoal p-1 rounded-lg text-[10px] font-sans text-charcoal font-bold outline-none cursor-pointer truncate"
                        >
                          {voices.length > 0 ? (
                            voices.map((v, idx) => (
                              <option key={`${v.name}-${v.lang}-${idx}`} value={v.name}>
                                {v.name} ({v.lang})
                              </option>
                            ))
                          ) : (
                            <option value="">Default Voice</option>
                          )}
                        </select>
                      </div>

                      {/* Speed Select */}
                      <div>
                        <label className="font-mono text-[8px] font-black uppercase text-gray-400 block mb-1">Narration Pace</label>
                        <div className="flex border-2 border-charcoal rounded-lg overflow-hidden font-display text-[9px] font-bold text-center">
                          {([0.75, 1.0, 1.25, 1.5] as const).map(rate => (
                            <button
                              key={rate}
                              onClick={() => handleRateChange(rate)}
                              className={`flex-grow py-1 border-r border-charcoal last:border-0 cursor-pointer ${
                                speechRate === rate ? "bg-primary-blue text-white font-black" : "bg-slate-50 hover:bg-slate-100"
                              }`}
                            >
                              {rate}x
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 2: Margin annotations (active list and input) */}
            <div className="p-4 border-b-2 border-charcoal bg-white flex-grow flex flex-col overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[9px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-primary-blue" /> Study Notes & Margin Annotations
                </span>
                <button
                  type="button"
                  onClick={() => exportSingleArticleToPDF(article, notes, annotations)}
                  className="px-2 py-0.5 border border-charcoal bg-amber-50 hover:bg-amber-100 rounded-lg text-[9px] font-display font-black uppercase flex items-center gap-1 cursor-pointer transition-all active:translate-y-0.2"
                  title="Export to PDF"
                >
                  <FileDown className="w-3 h-3" />
                  <span>PDF</span>
                </button>
              </div>

              {/* Note addition form */}
              <form onSubmit={handleAddAnnotation} className="space-y-2 mb-3">
                <div className="flex gap-2">
                  <select
                    value={noteCategory}
                    onChange={(e) => setNoteCategory(e.target.value)}
                    className="bg-white border-2 border-charcoal px-2 py-1.5 rounded-lg text-xs font-display font-bold text-charcoal focus:border-primary-blue outline-none cursor-pointer"
                  >
                    <option value="Insight">💡 Insight</option>
                    <option value="Question">❓ Question</option>
                    <option value="Todo">📌 Action</option>
                  </select>
                  <input
                    id="annotation-input"
                    type="text"
                    placeholder="Write a margin note for this paper..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    className="flex-grow px-3 py-1.5 border-2 border-charcoal rounded-lg font-sans text-xs focus:outline-none focus:border-primary-blue bg-slate-50"
                  />
                  <button
                    type="submit"
                    disabled={!noteText.trim()}
                    className="px-3 bg-primary-blue hover:bg-blue-600 text-white border-2 border-charcoal rounded-lg shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none font-display font-bold uppercase text-[10px]"
                  >
                    Add
                  </button>
                </div>
              </form>

              {/* List of saved annotations */}
              <div className="flex-grow overflow-y-auto space-y-2 max-h-48 md:max-h-none">
                {annotations.map((ann, idx) => (
                  <div 
                    key={idx}
                    className="p-2.5 bg-slate-50 hover:bg-yellow-50/50 border-2 border-charcoal/20 rounded-xl flex items-start justify-between gap-2 text-xs font-sans transition-colors"
                  >
                    <div className="flex-grow leading-relaxed text-slate-700">
                      {ann}
                    </div>
                    <button
                      onClick={() => handleRemoveAnnotation(idx)}
                      className="p-1 hover:bg-red-50 text-red-600 rounded transition-colors"
                      title="Delete annotation"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {annotations.length === 0 && (
                  <div className="text-center py-6 text-gray-400 italic font-sans text-[11px] border-2 border-dashed border-gray-200 rounded-xl">
                    No margin annotations recorded. Hover over text passages to quickly comment.
                  </div>
                )}
              </div>

              {/* Saved Highlights sub-list */}
              {notes.length > 0 && (
                <div className="mt-4 pt-4 border-t-2 border-charcoal/15 space-y-2 shrink-0">
                  <span className="font-mono text-[9px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1 mb-1">
                    <Highlighter className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Selected Highlights ({notes.length})
                  </span>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {notes.map((note) => {
                      const colorBadgeClass = 
                        note.color === "green" 
                          ? "bg-emerald-100 border-emerald-400 text-emerald-800" 
                          : note.color === "pink"
                            ? "bg-pink-100 border-pink-400 text-pink-800"
                            : note.color === "blue"
                              ? "bg-blue-100 border-blue-400 text-blue-800"
                              : note.color === "purple"
                                ? "bg-purple-100 border-purple-400 text-purple-800"
                                : "bg-yellow-100 border-yellow-400 text-yellow-800";

                      return (
                        <div 
                          key={note.id}
                          className="p-2.5 bg-white hover:bg-slate-50 border-2 border-charcoal/15 rounded-xl flex items-start justify-between gap-2 text-xs font-sans transition-colors"
                        >
                          <div className="flex-grow space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider border ${colorBadgeClass}`}>
                                {note.category || note.color}
                              </span>
                              <span className="text-[9px] font-mono text-gray-400 font-semibold">{note.timestamp}</span>
                            </div>
                            <p className="text-slate-700 italic leading-relaxed line-clamp-3">
                              "{note.text}"
                            </p>
                          </div>
                          <button
                            onClick={() => setNotes(prev => prev.filter(n => n.id !== note.id))}
                            className="p-1 hover:bg-red-50 text-red-600 rounded transition-colors shrink-0"
                            title="Delete highlight"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Section 3: Summary Insight panel */}
            <div className="p-4 bg-slate-100 border-t-2 border-charcoal flex flex-col gap-2 shrink-0">
              <span className="font-mono text-[9px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Gemini Companion Insight
              </span>
              <div className="p-3 bg-amber-50 border-2 border-charcoal rounded-xl text-xs font-sans text-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                <p className="font-semibold leading-relaxed">
                  💡 <span className="font-bold">Ollie Study Guide:</span> Keep an eye on references to "A Theory of Cognitive Dissonance" which outlines the foundational core mathematical mechanics of neural state conflict resolution.
                </p>
              </div>
            </div>

          </div>

          {/* Footer badge */}
          <div className="p-3 border-t-2 border-charcoal bg-white flex justify-between items-center text-[9px] font-mono uppercase tracking-wider text-gray-400 font-bold select-none shrink-0">
            <span>SAVED TO VAULT</span>
            <span>Ollie Core v1.9</span>
          </div>

        </aside>
      )}

      <AnimatePresence>
        {showSummarizeSidebar && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSummarizeSidebar(false)}
              className="fixed inset-0 bg-slate-900/40 z-50 backdrop-blur-xs"
            />

            {/* Sidebar drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white border-l-4 border-charcoal flex flex-col h-full shadow-2xl overflow-hidden text-charcoal"
            >
              {/* Sidebar Header */}
              <div className="p-4 bg-secondary-yellow border-b-4 border-charcoal flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-white border-2 border-charcoal flex items-center justify-center shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] p-0.5 overflow-hidden">
                    <OllieLogo size={30} />
                  </div>
                  <div>
                    <h3 className="font-display font-black text-xs uppercase tracking-wider text-charcoal">
                      Ollie Quick-Summarize
                    </h3>
                    <span className="font-mono text-[8px] font-black uppercase text-charcoal/60 leading-none block">
                      Powered by Gemini 3.5 Flash
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowSummarizeSidebar(false)}
                  className="p-1.5 hover:bg-yellow-400 border-2 border-charcoal bg-white rounded-lg cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none flex items-center justify-center"
                  title="Close Summary"
                >
                  <X className="w-4 h-4 stroke-[3]" />
                </button>
              </div>

              {/* Sidebar Content */}
              <div className="flex-grow overflow-y-auto p-5 space-y-6 bg-slate-50">
                {/* Paper Info Summary */}
                <div className="bg-white p-4 border-2 border-charcoal rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <span className="font-mono text-[8px] font-black uppercase tracking-widest text-gray-400 block mb-1">
                    Analyzing Artifact
                  </span>
                  <h4 className="font-display font-black text-xs md:text-sm text-charcoal uppercase leading-tight">
                    {article.title}
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-gray-400 mt-2 font-bold uppercase">
                    <span>By {article.source}</span>
                    <span>•</span>
                    <span>{article.pubDate || "2026"}</span>
                  </div>
                </div>

                {/* Main summaries dynamic section */}
                {summarizeLoading ? (
                  <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="relative">
                      {/* Pulse circle */}
                      <div className="w-20 h-20 rounded-full bg-primary-blue/10 border-4 border-dashed border-primary-blue animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <OllieLogo size={44} className="animate-bounce" />
                      </div>
                    </div>
                    <div>
                      <h5 className="font-display font-black text-xs uppercase tracking-wider text-charcoal">
                        Ollie is Synthesizing...
                      </h5>
                      <p className="text-slate-500 font-sans text-xs mt-1 max-w-xs leading-relaxed">
                        Querying Gemini API to extract key methodology, findings, and core scientific takeaways.
                      </p>
                    </div>
                  </div>
                ) : summarizeError ? (
                  <div className="p-4 bg-red-50 border-2 border-charcoal rounded-2xl text-center space-y-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <span className="text-2xl block">⚠️</span>
                    <h5 className="font-display font-black text-xs uppercase tracking-wider text-red-700">
                      Synthesis Failed
                    </h5>
                    <p className="text-red-600 font-sans text-xs leading-relaxed">
                      {summarizeError}
                    </p>
                    <button
                      onClick={() => {
                        setSummaryText("");
                        handleTriggerSummarize();
                      }}
                      className="px-3 py-1.5 bg-white hover:bg-slate-50 border-2 border-charcoal rounded-xl font-display text-[10px] font-black uppercase tracking-wider shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none cursor-pointer text-charcoal"
                    >
                      Retry Summarize
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {summaryText ? (
                      renderMarkdownSummary(summaryText)
                    ) : (
                      <div className="py-12 text-center space-y-3">
                        <p className="text-slate-400 italic text-xs">
                          No summary loaded.
                        </p>
                        <button
                          onClick={handleTriggerSummarize}
                          className="px-4 py-2 bg-secondary-yellow hover:bg-yellow-400 border-2 border-charcoal rounded-xl font-display text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none cursor-pointer"
                        >
                          Generate AI Summary
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Sidebar Footer */}
              <div className="p-4 bg-white border-t-2 border-charcoal flex justify-between items-center text-[9px] font-mono uppercase tracking-wider text-gray-400 font-bold select-none shrink-0">
                <span>Ollie Intelligence Hub</span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                  API Connected
                </span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Floating Text Selection Highlighter Tooltip */}
      <AnimatePresence>
        {selectedText && selectionCoords && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            style={{
              position: "absolute",
              left: `${selectionCoords.x}px`,
              top: `${selectionCoords.y}px`,
              transform: "translateX(-50%)",
            }}
            className="z-50 flex items-center gap-2 bg-white border-3 border-charcoal px-3.5 py-2.5 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-charcoal shrink-0 select-none pointer-events-auto flex-wrap max-w-sm sm:max-w-none justify-center"
          >
            <span className="font-mono text-[9px] font-black uppercase text-gray-400 md:border-r border-charcoal/20 md:pr-2.5 block shrink-0">
              Categorize:
            </span>
            
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              <button
                onClick={() => handleHighlightSelection("yellow", "Fact")}
                className="px-2 py-1 rounded-xl bg-yellow-100 hover:bg-yellow-200 active:scale-95 border-2 border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer flex items-center gap-1.5 font-display font-black text-[9px] uppercase text-charcoal hover:-translate-y-0.5"
                title="Highlight Fact / Evidence"
              >
                <span className="w-2 h-2 rounded-full bg-yellow-400 border border-charcoal/30 shrink-0" />
                <span>Fact</span>
              </button>

              <button
                onClick={() => handleHighlightSelection("blue", "Query")}
                className="px-2 py-1 rounded-xl bg-blue-100 hover:bg-blue-200 active:scale-95 border-2 border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer flex items-center gap-1.5 font-display font-black text-[9px] uppercase text-charcoal hover:-translate-y-0.5"
                title="Highlight Question / Query"
              >
                <span className="w-2 h-2 rounded-full bg-blue-400 border border-charcoal/30 shrink-0" />
                <span>Query</span>
              </button>

              <button
                onClick={() => handleHighlightSelection("green", "Methods")}
                className="px-2 py-1 rounded-xl bg-emerald-100 hover:bg-emerald-200 active:scale-95 border-2 border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer flex items-center gap-1.5 font-display font-black text-[9px] uppercase text-charcoal hover:-translate-y-0.5"
                title="Highlight Methodology / Findings"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 border border-charcoal/30 shrink-0" />
                <span>Methods</span>
              </button>

              <button
                onClick={() => handleHighlightSelection("pink", "Critical")}
                className="px-2 py-1 rounded-xl bg-pink-100 hover:bg-pink-200 active:scale-95 border-2 border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer flex items-center gap-1.5 font-display font-black text-[9px] uppercase text-charcoal hover:-translate-y-0.5"
                title="Highlight Critical / Important"
              >
                <span className="w-2 h-2 rounded-full bg-pink-400 border border-charcoal/30 shrink-0" />
                <span>Critical</span>
              </button>

              <button
                onClick={() => handleHighlightSelection("purple", "Concept")}
                className="px-2 py-1 rounded-xl bg-purple-100 hover:bg-purple-200 active:scale-95 border-2 border-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer flex items-center gap-1.5 font-display font-black text-[9px] uppercase text-charcoal hover:-translate-y-0.5"
                title="Highlight Term / Concept"
              >
                <span className="w-2 h-2 rounded-full bg-purple-400 border border-charcoal/30 shrink-0" />
                <span>Concept</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
