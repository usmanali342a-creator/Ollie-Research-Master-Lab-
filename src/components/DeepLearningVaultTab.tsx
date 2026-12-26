import React, { useState } from "react";
import {
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  Plus,
  Bot,
  GripVertical,
  MoveUp,
  MoveDown,
  Trash2,
  Copy,
  RotateCcw,
  Sparkles,
  Check,
  Filter,
} from "lucide-react";
import { motion, AnimatePresence, Reorder } from "motion/react";

export interface Note {
  id: string;
  type: "consensus" | "contradiction" | "insight";
  title: string;
  body: string;
  authors?: string[];
  quotes?: { text: string; author: string }[];
  source?: string;
  refId: string;
}

interface DeepLearningVaultTabProps {
  onNavigate?: (tab: string) => void;
  onAddXp?: (amount: number) => void;
}

const INITIAL_NOTES: Note[] = [
  {
    id: "n1",
    type: "consensus",
    refId: "#KN-001",
    title: "Neural Plasticity in Adulthood",
    body: "Widely accepted across 15+ peer-reviewed studies that neuroplasticity remains functional well into the seventh decade of life, provided cognitive demand is maintained through novel problem-solving tasks.",
    authors: ["Dr. Aris (2022)", "Loomis et al. (2023)"],
  },
  {
    id: "n3",
    type: "insight",
    refId: "#KN-003",
    title: "Filtration Bottleneck Principle",
    body: '"The bottleneck of focus isn\'t capacity, it\'s filtration. Human working memory is throttled by noisy inputs rather than raw storage limit."',
    source: "The Cognitive Atlas",
  },
  {
    id: "n2",
    type: "contradiction",
    refId: "#KN-002",
    title: "Recall Speed vs. Memory Fidelity",
    body: "",
    quotes: [
      { text: '"The faster the recall, the higher the neural drift."', author: "Smith (2019)" },
      { text: '"Rapid synthesis does not inherently degrade memory fidelity."', author: "Chen (2021)" },
    ],
  },
  {
    id: "n4",
    type: "insight",
    refId: "#KN-004",
    title: "Socratic AI Scaffolding Effect",
    body: '"Active inquiry produces 3.4x higher long-term retrieval strength compared to passive highlight reading."',
    source: "Harvard Educational Review (2024)",
  },
  {
    id: "n5",
    type: "consensus",
    refId: "#KN-005",
    title: "Cognitive Load & Working Memory Thresholds",
    body: "Working memory capacity caps at 4±1 chunks when processing high-density academic literature; structured summarization reduces cognitive friction by 42%.",
    authors: ["Sweller et al. (2021)", "Vygotsky Research Group"],
  },
];

export default function DeepLearningVaultTab({ onNavigate, onAddXp }: DeepLearningVaultTabProps) {
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteBody, setNewNoteBody] = useState("");
  const [newNoteType, setNewNoteType] = useState<"consensus" | "contradiction" | "insight">("insight");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSource, setFilterSource] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleAddNote = () => {
    if (!newNoteTitle.trim() || !newNoteBody.trim()) return;
    const newNote: Note = {
      id: `n_${Date.now()}`,
      type: newNoteType,
      refId: `#KN-0${notes.length + 1}`,
      title: newNoteTitle.trim(),
      body: newNoteBody.trim(),
      authors: ["You (Logged-In Scholar)"],
    };
    setNotes([newNote, ...notes]);
    setNewNoteTitle("");
    setNewNoteBody("");
    setShowAddModal(false);
    if (onAddXp) onAddXp(60);
  };

  const handleResetOrder = () => {
    setNotes([...INITIAL_NOTES]);
  };

  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= notes.length) return;
    const updated = [...notes];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    setNotes(updated);
  };

  const copyNoteText = (note: Note) => {
    let textToCopy = `[${note.type.toUpperCase()}] ${note.title}\n${note.body}`;
    if (note.quotes) {
      textToCopy += "\n" + note.quotes.map((q) => `${q.text} — ${q.author}`).join("\n");
    }
    if (note.source) textToCopy += `\nSource: ${note.source}`;
    if (note.authors) textToCopy += `\nAuthors: ${note.authors.join(", ")}`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedId(note.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredNotes = notes.filter((n) => {
    if (filterType !== "all" && n.type !== filterType) return false;
    return true;
  });

  return (
    <div className="space-y-10 pb-20 relative">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)]">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-amber-200 text-charcoal px-3 py-1 border-2 border-charcoal font-mono text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Sparkles className="w-3.5 h-3.5 fill-amber-500" />
            Framer Motion Draggable Vault
          </div>
          <h1 className="font-display font-black text-3xl md:text-5xl text-charcoal">Deep Learning Vault</h1>
          <p className="font-sans text-sm md:text-base font-semibold text-gray-600">
            Drag and reorder your synthesis notes and insight boxes to prioritize your most critical takeaways.
          </p>
        </div>

        {/* Ollie Smart Tip Speech Bubble */}
        <div className="max-w-sm w-full bg-blue-500 text-white border-3 border-charcoal p-5 rounded-2xl shadow-[5px_5px_0px_0px_var(--charcoal)] relative">
          <div className="flex items-center gap-2 mb-1 font-mono font-black text-xs uppercase text-yellow-300">
            <Bot className="w-5 h-5" />
            Ollie's Smart Tip
          </div>
          <p className="font-sans text-xs font-bold italic leading-relaxed">
            "Drag any card by its handle ⠿ or body to arrange takeaways by strategic priority for your paper draft!"
          </p>
        </div>
      </div>

      {/* Control Bar: Filters, Reorder Controls & Quick Actions */}
      <div className="bg-slate-50 border-4 border-charcoal p-5 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-2 border-charcoal/20 pb-4">
          {/* Note Type Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-black text-gray-500 uppercase mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              Filter:
            </span>

            <button
              type="button"
              onClick={() => setFilterType("all")}
              className={`px-3 py-1.5 border-2 border-charcoal rounded-xl font-mono text-xs font-black uppercase cursor-pointer transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 ${
                filterType === "all" ? "bg-primary-blue text-white" : "bg-white text-charcoal hover:bg-slate-100"
              }`}
            >
              All Takeaways ({notes.length})
            </button>

            <button
              type="button"
              onClick={() => setFilterType("insight")}
              className={`px-3 py-1.5 border-2 border-charcoal rounded-xl font-mono text-xs font-black uppercase cursor-pointer transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 ${
                filterType === "insight" ? "bg-amber-400 text-charcoal" : "bg-white text-charcoal hover:bg-slate-100"
              }`}
            >
              Insight Boxes ({notes.filter((n) => n.type === "insight").length})
            </button>

            <button
              type="button"
              onClick={() => setFilterType("consensus")}
              className={`px-3 py-1.5 border-2 border-charcoal rounded-xl font-mono text-xs font-black uppercase cursor-pointer transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 ${
                filterType === "consensus" ? "bg-emerald-500 text-white" : "bg-white text-charcoal hover:bg-slate-100"
              }`}
            >
              Consensus ({notes.filter((n) => n.type === "consensus").length})
            </button>

            <button
              type="button"
              onClick={() => setFilterType("contradiction")}
              className={`px-3 py-1.5 border-2 border-charcoal rounded-xl font-mono text-xs font-black uppercase cursor-pointer transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 ${
                filterType === "contradiction" ? "bg-tertiary-red text-white" : "bg-white text-charcoal hover:bg-slate-100"
              }`}
            >
              Contradictions ({notes.filter((n) => n.type === "contradiction").length})
            </button>
          </div>

          {/* Quick Actions: Reset Order & Add Note */}
          <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleResetOrder}
              className="px-3.5 py-2 bg-white hover:bg-slate-200 text-charcoal border-2 border-charcoal rounded-xl font-mono text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex items-center gap-1.5"
              title="Reset initial priority order"
            >
              <RotateCcw className="w-3.5 h-3.5 text-gray-700" />
              <span>Reset Order</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-primary-blue hover:bg-blue-600 text-white border-2 border-charcoal rounded-xl font-mono text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Add Takeaway</span>
            </button>
          </div>
        </div>

        {/* Drag Guidance Banner */}
        <div className="flex items-center justify-between bg-amber-100 border-2 border-charcoal p-3 rounded-2xl font-mono text-xs text-amber-950">
          <div className="flex items-center gap-2 font-bold">
            <GripVertical className="w-4 h-4 text-amber-800" />
            <span>Framer Motion Drag Active: Grab card handles ⠿ to reorder priority takeaways.</span>
          </div>
          <span className="hidden md:inline-block text-[10px] bg-amber-300 font-black px-2 py-0.5 rounded border border-charcoal uppercase">
            Interactive Priority Queue
          </span>
        </div>
      </div>

      {/* Draggable Reorderable List of Synthesis Notes & Insight Boxes */}
      <Reorder.Group axis="y" values={notes} onReorder={setNotes} className="space-y-6">
        <AnimatePresence>
          {filteredNotes.map((note, index) => {
            const originalIndex = notes.findIndex((n) => n.id === note.id);
            const isInsight = note.type === "insight";
            const isConsensus = note.type === "consensus";
            const isContradiction = note.type === "contradiction";

            return (
              <Reorder.Item
                key={note.id}
                value={note}
                className="focus:outline-none"
                whileDrag={{
                  scale: 1.02,
                  boxShadow: "0px 16px 32px rgba(0,0,0,0.25)",
                  zIndex: 50,
                  cursor: "grabbing",
                }}
              >
                <div
                  className={`border-4 border-charcoal p-6 md:p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] transition-colors relative group ${
                    isContradiction
                      ? "bg-tertiary-red text-white"
                      : isInsight
                      ? "bg-secondary-yellow text-charcoal"
                      : "bg-white text-charcoal"
                  }`}
                >
                  {/* Top Header Controls Bar */}
                  <div className="flex justify-between items-center mb-4 border-b-2 border-charcoal/20 pb-3 gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Drag Handle Icon */}
                      <div
                        className="cursor-grab active:cursor-grabbing p-1.5 bg-black/10 hover:bg-black/20 rounded-lg border border-charcoal/30 flex items-center justify-center transition-all"
                        title="Drag to reorder"
                      >
                        <GripVertical className="w-5 h-5 text-current opacity-80" />
                      </div>

                      {/* Priority Rank Badge */}
                      <span className="bg-charcoal text-white px-2.5 py-1 font-mono text-[10px] font-black uppercase rounded-lg shadow-[1px_1px_0px_0px_rgba(255,255,255,0.3)]">
                        #{originalIndex + 1} PRIORITY
                      </span>

                      {/* Note Type Badge */}
                      {isConsensus && (
                        <span className="bg-emerald-700 text-white px-2.5 py-1 border border-charcoal font-mono text-[10px] font-black flex items-center gap-1 uppercase rounded-lg">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-300" />
                          CONSENSUS
                        </span>
                      )}

                      {isContradiction && (
                        <span className="bg-white text-charcoal px-2.5 py-1 border border-charcoal font-mono text-[10px] font-black flex items-center gap-1 uppercase rounded-lg">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          CONTRADICTION
                        </span>
                      )}

                      {isInsight && (
                        <span className="bg-charcoal text-white px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-wider rounded-lg">
                          INSIGHT BOX
                        </span>
                      )}
                    </div>

                    {/* Secondary Actions: Move Up / Move Down / Copy / Delete */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMove(originalIndex, "up")}
                        disabled={originalIndex === 0}
                        className="p-1.5 bg-white/80 hover:bg-white text-charcoal border border-charcoal rounded-lg disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        title="Move Up"
                      >
                        <MoveUp className="w-3.5 h-3.5 font-bold" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMove(originalIndex, "down")}
                        disabled={originalIndex === notes.length - 1}
                        className="p-1.5 bg-white/80 hover:bg-white text-charcoal border border-charcoal rounded-lg disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        title="Move Down"
                      >
                        <MoveDown className="w-3.5 h-3.5 font-bold" />
                      </button>

                      <button
                        type="button"
                        onClick={() => copyNoteText(note)}
                        className="p-1.5 bg-white/80 hover:bg-white text-charcoal border border-charcoal rounded-lg cursor-pointer"
                        title="Copy takeaway text"
                      >
                        {copiedId === note.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 font-bold" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 font-bold" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteNote(note.id)}
                        className="p-1.5 bg-red-100 hover:bg-red-200 text-tertiary-red border border-charcoal rounded-lg cursor-pointer"
                        title="Remove note"
                      >
                        <Trash2 className="w-3.5 h-3.5 font-bold" />
                      </button>

                      <span className="font-mono text-[10px] font-bold opacity-60 ml-1 hidden sm:inline">
                        {note.refId}
                      </span>
                    </div>
                  </div>

                  {/* Main Card Content */}
                  <div>
                    <h3 className="font-display font-black text-xl md:text-2xl mb-3">{note.title}</h3>

                    {note.body && (
                      <p
                        className={`font-sans text-sm md:text-base font-semibold leading-relaxed mb-4 ${
                          isInsight ? "font-display font-black text-xl leading-snug" : ""
                        }`}
                      >
                        {note.body}
                      </p>
                    )}

                    {/* Contradiction Quotes Rendering */}
                    {note.quotes && (
                      <div className="space-y-3 font-sans text-xs md:text-sm italic font-medium leading-relaxed opacity-95 my-4 bg-black/10 p-4 rounded-2xl border border-white/20">
                        {note.quotes.map((q, idx) => (
                          <div key={idx} className="border-l-3 border-white/60 pl-3">
                            <p>{q.text}</p>
                            <span className="font-mono text-[10px] font-bold opacity-80 not-italic block mt-1">
                              — {q.author}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Authors or Source */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-charcoal/20 pt-4 mt-2">
                    {note.authors && note.authors.length > 0 && (
                      <div className="flex flex-wrap gap-2 font-mono text-xs font-bold">
                        {note.authors.map((auth, idx) => (
                          <span
                            key={idx}
                            className="bg-slate-100 text-charcoal px-2.5 py-1 rounded-xl border border-charcoal"
                          >
                            {auth}
                          </span>
                        ))}
                      </div>
                    )}

                    {note.source && (
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary-blue text-white border-2 border-charcoal flex items-center justify-center rounded-xl shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                          <Lightbulb className="w-4 h-4" />
                        </div>
                        <span className="font-mono font-bold text-xs text-charcoal">
                          Source: {note.source}
                        </span>
                      </div>
                    )}

                    <span className="font-mono text-[10px] font-bold text-gray-500 uppercase ml-auto">
                      Drag Handle ⠿ to Reorder
                    </span>
                  </div>
                </div>
              </Reorder.Item>
            );
          })}
        </AnimatePresence>
      </Reorder.Group>

      {/* Source Breakdown Grid Card */}
      <div className="bg-white border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden">
        <div className="bg-primary-blue text-white p-4 border-b-3 border-charcoal flex justify-between items-center">
          <span className="font-mono font-black text-xs uppercase tracking-wide">SOURCE BREAKDOWN</span>
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-white border border-charcoal" />
            <div className="w-3 h-3 rounded-full bg-secondary-yellow border border-charcoal" />
            <div className="w-3 h-3 rounded-full bg-tertiary-red border border-charcoal" />
          </div>
        </div>

        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { type: "JOURNAL", title: "Nature Neuroscience" },
            { type: "PAPER", title: "The Myelin Theory" },
            { type: "CONFERENCE", title: "ICML 2024 Synthesis" },
            { type: "META-STUDY", title: "Learning Loops" },
          ].map((src) => (
            <button
              key={src.title}
              onClick={() => setFilterSource(filterSource === src.title ? null : src.title)}
              className={`p-4 border-3 border-charcoal rounded-2xl text-left cursor-pointer transition-all shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 ${
                filterSource === src.title ? "bg-yellow-200" : "bg-slate-50 hover:bg-blue-50"
              }`}
            >
              <span className="font-mono text-[10px] text-gray-500 font-bold block mb-1">{src.type}</span>
              <p className="font-display font-black text-sm text-charcoal">{src.title}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-2">
        <div className="flex justify-between items-center">
          <span className="font-mono font-black text-xs uppercase text-charcoal">Literature Coverage</span>
          <span className="font-display font-black text-2xl text-charcoal">84%</span>
        </div>
        <div className="h-8 w-full bg-slate-100 border-3 border-charcoal rounded-full overflow-hidden p-0.5">
          <div className="h-full bg-secondary-yellow border-r-3 border-charcoal rounded-full w-[84%]" />
        </div>
      </div>

      {/* Floating Add Note Action Button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed right-8 bottom-24 w-16 h-16 bg-primary-blue text-white border-4 border-charcoal rounded-full flex items-center justify-center shadow-[6px_6px_0px_0px_var(--charcoal)] hover:bg-blue-600 active:translate-y-0.5 cursor-pointer z-40 transition-all"
        title="Add Synthesis Takeaway"
      >
        <Plus className="w-8 h-8 stroke-[3]" />
      </button>

      {/* Add Note Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-charcoal/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl max-w-lg w-full shadow-[8px_8px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex justify-between items-center border-b-2 border-charcoal pb-3">
              <h3 className="font-display font-black text-xl text-charcoal">Add Synthesis Takeaway</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 border-2 border-charcoal rounded-xl font-mono font-black text-xs hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-gray-500 uppercase font-bold mb-1">Takeaway Type</label>
                <select
                  value={newNoteType}
                  onChange={(e) => setNewNoteType(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border-2 border-charcoal rounded-xl font-mono font-bold"
                >
                  <option value="insight">Insight Box</option>
                  <option value="consensus">Consensus</option>
                  <option value="contradiction">Contradiction</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-500 uppercase font-bold mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g., Socratic AI Scaffolding Retention"
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border-2 border-charcoal rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-gray-500 uppercase font-bold mb-1">Content / Key Finding</label>
                <textarea
                  rows={4}
                  placeholder="Summarize key findings or quotes..."
                  value={newNoteBody}
                  onChange={(e) => setNewNoteBody(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border-2 border-charcoal rounded-xl font-sans"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 bg-white border-2 border-charcoal py-3 font-mono font-black uppercase text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleAddNote}
                className="flex-1 bg-primary-blue text-white border-2 border-charcoal py-3 font-mono font-black uppercase text-xs rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] cursor-pointer"
              >
                Save Takeaway (+60 XP)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
