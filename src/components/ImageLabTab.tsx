import React, { useState, useEffect } from "react";
import { Image as ImageIcon, Sparkles, Wand2, Download, RefreshCw, Layers, ChevronRight, HelpCircle, Network, Cpu, Microscope, GitFork } from "lucide-react";
import { GeneratedImage } from "../types";

interface ImageLabTabProps {
  generatedImages: GeneratedImage[];
  onAddGeneratedImage: (img: GeneratedImage) => void;
  selectedTopicArea?: string;
  onTopicChange?: (topic: string) => void;
}

export default function ImageLabTab({
  generatedImages,
  onAddGeneratedImage,
  selectedTopicArea = "Quantifying Neural Plasticity in Accelerated Learning Environments",
  onTopicChange,
}: ImageLabTabProps) {
  const [activeMode, setActiveMode] = useState<"schematic" | "freeform">("schematic");
  const [researchTitle, setResearchTitle] = useState(selectedTopicArea || "");
  const [schematicStyle, setSchematicStyle] = useState("System Architecture & Data Flow");
  
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [loading, setLoading] = useState(false);
  const [loadingMessageIdx, setLoadingMessageIdx] = useState(0);
  const [error, setError] = useState("");
  
  // Selected image for editing
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  const [editPrompt, setEditPrompt] = useState("");
  const [editing, setEditing] = useState(false);

  // Sync research title if selectedTopicArea changes
  useEffect(() => {
    if (selectedTopicArea && selectedTopicArea.trim()) {
      setResearchTitle(selectedTopicArea);
    }
  }, [selectedTopicArea]);

  const loadingMessages = [
    "Ollie is mapping research nodes and pipelines...",
    "Synthesizing vector flowcharts with Gemini AI...",
    "Calibrating neural laser resolution and arrows...",
    "Drawing neobrutalist system blocks and metrics...",
    "Fusing research title into visual schematic topology...",
  ];

  const schematicPresets = [
    {
      id: "arch",
      label: "System Architecture",
      icon: Network,
      desc: "Multi-layered blocks, input/output pipelines, and data stores",
    },
    {
      id: "exp",
      label: "Experimental Setup",
      icon: Microscope,
      desc: "Hardware/software lab topology, sensors, and control loops",
    },
    {
      id: "neural",
      label: "Neural & Algorithmic",
      icon: Cpu,
      desc: "Model weights, attention layers, feedback signals, and loss functions",
    },
    {
      id: "causal",
      label: "Causal Variable Flow",
      icon: GitFork,
      desc: "Dependent/independent variable nodes with correlation vectors",
    },
  ];

  const presets = [
    "A neobrutalist tech-fox floating in a quantum space laboratory",
    "Cartoon robot puppy wearing safety goggles and sorting green test tubes",
    "High-contrast 3D illustration of a biological DNA strand merging with glowing circuits",
    "Vibrant comic-style portrait of a futuristic scholar looking at a glowing crystal",
  ];

  const rotateLoadingMessages = () => {
    let currentIdx = 0;
    const interval = setInterval(() => {
      currentIdx = (currentIdx + 1) % loadingMessages.length;
      setLoadingMessageIdx(currentIdx);
    }, 2500);
    return interval;
  };

  const handleGenerateSchematic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!researchTitle.trim()) return;

    if (onTopicChange) onTopicChange(researchTitle.trim());

    setLoading(true);
    setError("");
    const interval = rotateLoadingMessages();

    const fullSchematicPrompt = `Detailed, technical visual schematic diagram for the research title: "${researchTitle.trim()}".
Schematic Type: ${schematicStyle}.
Style Requirements: Neobrutalist high-contrast vector infographic diagram. Clean bold outlines (#1b1b1b), labeled system component boxes, directional arrows connecting nodes, data flow channels, feedback loops, input/output terminals, and technical annotations. Vibrant primary blue (#0058bd), yellow (#fcd34d), and red accents on a crisp clean background. High legibility and precise architectural layout.`;

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: fullSchematicPrompt, aspectRatio }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate schematic diagram.");
      }

      const newImg: GeneratedImage = {
        id: `img-${Date.now()}`,
        prompt: `Schematic: "${researchTitle.trim()}" (${schematicStyle})`,
        base64: data.base64,
        mimeType: data.mimeType || "image/svg+xml",
        aspectRatio,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      onAddGeneratedImage(newImg);
      setSelectedImage(newImg);
    } catch (err: any) {
      setError(err.message || "An error occurred during schematic generation.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleGenerateFreeform = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError("");
    const interval = rotateLoadingMessages();

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, aspectRatio }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate image.");
      }

      const newImg: GeneratedImage = {
        id: `img-${Date.now()}`,
        prompt,
        base64: data.base64,
        mimeType: data.mimeType || "image/svg+xml",
        aspectRatio,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      onAddGeneratedImage(newImg);
      setSelectedImage(newImg);
      setPrompt("");
    } catch (err: any) {
      setError(err.message || "An error occurred during generation.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedImage || !editPrompt.trim()) return;

    setEditing(true);
    setError("");
    const interval = rotateLoadingMessages();

    try {
      const response = await fetch("/api/edit-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: selectedImage.base64,
          mimeType: selectedImage.mimeType,
          prompt: editPrompt,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to apply edit to the image.");
      }

      const editedImg: GeneratedImage = {
        id: `img-${Date.now()}`,
        prompt: `Edited: ${editPrompt} (${selectedImage.prompt})`,
        base64: data.base64,
        mimeType: data.mimeType || "image/svg+xml",
        aspectRatio: selectedImage.aspectRatio,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      onAddGeneratedImage(editedImg);
      setSelectedImage(editedImg);
      setEditPrompt("");
    } catch (err: any) {
      setError(err.message || "An error occurred during editing.");
    } finally {
      clearInterval(interval);
      setEditing(false);
    }
  };

  const downloadImage = (img: GeneratedImage) => {
    const link = document.createElement("a");
    link.href = `data:${img.mimeType};base64,${img.base64}`;
    link.download = `ollie-schematic-${img.id}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 font-sans text-charcoal pb-12">
      {/* Header Banner */}
      <div className="bg-white border-4 border-charcoal p-8 rounded-3xl neo-shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 bg-secondary-yellow text-charcoal px-3 py-1 border-2 border-charcoal font-mono text-xs font-black uppercase rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] mb-3">
            <Sparkles className="w-4 h-4 text-primary-blue animate-pulse" />
            Gemini Visual Schematic Engine
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-black text-charcoal uppercase tracking-tight">
            Image Studio Generator
          </h2>
          <p className="font-sans text-sm text-gray-600 font-semibold mt-1 max-w-2xl">
            Transform research titles into production-grade visual schematic diagrams, architecture flowcharts, and technical vector art using Gemini AI.
          </p>
        </div>

        {/* Mode Switcher Buttons */}
        <div className="flex border-3 border-charcoal p-1.5 rounded-2xl bg-slate-100 shadow-[3px_3px_0px_0px_var(--charcoal)] shrink-0">
          <button
            type="button"
            onClick={() => setActiveMode("schematic")}
            className={`px-4 py-2 rounded-xl font-display text-xs font-black uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeMode === "schematic"
                ? "bg-primary-blue text-white border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                : "text-gray-600 hover:text-charcoal"
            }`}
          >
            <Network className="w-4 h-4" />
            Research Schematic
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("freeform")}
            className={`px-4 py-2 rounded-xl font-display text-xs font-black uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeMode === "freeform"
                ? "bg-primary-blue text-white border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                : "text-gray-600 hover:text-charcoal"
            }`}
          >
            <Wand2 className="w-4 h-4" />
            Custom Prompt
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-tertiary-red border-4 border-tertiary-red p-4 rounded-2xl flex items-start gap-3 shadow-[4px_4px_0px_0px_var(--charcoal)]">
          <span className="material-symbols-outlined shrink-0 text-2xl font-bold">error</span>
          <div>
            <p className="font-display font-black text-sm uppercase">Generation Failed</p>
            <p className="text-xs font-semibold mt-0.5">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form Controls */}
        <section className="lg:col-span-6 space-y-6">
          {activeMode === "schematic" ? (
            /* Research Schematic Generator Form */
            <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-6">
              <div className="flex items-center gap-2 border-b-2 border-slate-100 pb-4">
                <span className="material-symbols-outlined text-primary-blue text-2xl font-bold">schema</span>
                <h3 className="font-display text-xl font-black uppercase text-charcoal">
                  Schematic From Research Title
                </h3>
              </div>

              <form onSubmit={handleGenerateSchematic} className="space-y-5">
                {/* Research Title Input */}
                <div className="space-y-2">
                  <label className="font-mono text-xs font-black uppercase tracking-wider text-gray-500 block">
                    Research Title Input:
                  </label>
                  <textarea
                    className="w-full p-4 bg-slate-50 border-3 border-charcoal rounded-2xl focus:border-primary-blue focus:ring-0 font-sans text-sm font-semibold text-charcoal shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    rows={3}
                    placeholder="Enter research paper title or thesis topic..."
                    value={researchTitle}
                    onChange={(e) => {
                      setResearchTitle(e.target.value);
                      if (onTopicChange) onTopicChange(e.target.value);
                    }}
                  />
                </div>

                {/* Preset Topic Quick Chips */}
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="font-mono text-[10px] font-black uppercase text-gray-400">Quick Topics:</span>
                  {[
                    "Quantifying Neural Plasticity in Accelerated Learning",
                    "Quantum-Neural Interfaces & Brain-Computer Ethics",
                    "Mycelium Network Architecture for Cold Storage",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setResearchTitle(preset);
                        if (onTopicChange) onTopicChange(preset);
                      }}
                      className="px-2 py-1 bg-slate-100 hover:bg-yellow-200 border border-charcoal rounded-lg font-mono text-[9px] font-bold text-charcoal cursor-pointer transition-colors"
                    >
                      {preset.slice(0, 32)}...
                    </button>
                  ))}
                </div>

                {/* Schematic Preset Style Picker */}
                <div className="space-y-2">
                  <label className="font-mono text-xs font-black uppercase tracking-wider text-gray-500 block">
                    Schematic Topology Preset:
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {schematicPresets.map((preset) => {
                      const Icon = preset.icon;
                      const isSelected = schematicStyle === preset.label;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setSchematicStyle(preset.label)}
                          className={`p-3.5 border-3 border-charcoal rounded-2xl text-left transition-all cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? "bg-secondary-yellow text-charcoal shadow-[3px_3px_0px_0px_var(--charcoal)] ring-2 ring-amber-500"
                              : "bg-white hover:bg-slate-50 text-gray-700"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <Icon className="w-4 h-4 text-primary-blue shrink-0" />
                            <span className="font-display text-xs font-black uppercase">{preset.label}</span>
                          </div>
                          <span className="font-sans text-[10px] font-semibold text-gray-600 line-clamp-2">
                            {preset.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Aspect Ratio Picker */}
                <div className="space-y-2">
                  <label className="font-mono text-xs font-black text-gray-500 uppercase tracking-wider block">
                    Aspect Ratio:
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {["16:9", "4:3", "1:1", "3:4", "9:16"].map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setAspectRatio(ratio)}
                        className={`py-2 border-2 border-charcoal rounded-xl font-display text-xs font-black transition-all cursor-pointer ${
                          aspectRatio === ratio
                            ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_var(--charcoal)]"
                            : "bg-white text-gray-600 hover:bg-slate-50"
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !researchTitle.trim()}
                  className="w-full py-4 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-2xl font-display font-black uppercase text-sm tracking-wider flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_var(--charcoal)] active:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Synthesizing Schematic...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 text-secondary-yellow" />
                      Generate Visual Schematic Diagram
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            /* Custom Prompt Form */
            <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-6">
              <div className="flex items-center gap-2 border-b-2 border-slate-100 pb-4">
                <span className="material-symbols-outlined text-primary-blue text-2xl font-bold">magic_button</span>
                <h3 className="font-display text-xl font-black uppercase text-charcoal">
                  Freeform Visual Prompt
                </h3>
              </div>

              <form onSubmit={handleGenerateFreeform} className="space-y-4">
                <div className="space-y-2">
                  <label className="font-mono text-xs font-black uppercase tracking-wider text-gray-500 block">
                    Custom Prompt
                  </label>
                  <textarea
                    className="w-full p-4 bg-slate-50 border-3 border-charcoal rounded-2xl focus:border-primary-blue focus:ring-0 font-sans text-sm font-semibold"
                    rows={4}
                    placeholder="Describe your visual concept (e.g., Neobrutalist high-tech neural network node connected to quantum server racks with bold outlines...)"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-mono text-xs font-black text-gray-500 uppercase tracking-wider block">
                    Aspect Ratio
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {["1:1", "3:4", "4:3", "9:16", "16:9"].map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setAspectRatio(ratio)}
                        className={`py-2 border-2 border-charcoal rounded-xl font-display text-xs font-black transition-all cursor-pointer ${
                          aspectRatio === ratio
                            ? "bg-primary-blue text-white shadow-[2px_2px_0px_0px_var(--charcoal)]"
                            : "bg-white text-gray-600 hover:bg-slate-50"
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  className="w-full py-4 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-2xl font-display font-black uppercase text-sm tracking-wider flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_var(--charcoal)] active:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Launch Creation
                    </>
                  )}
                </button>
              </form>

              <div className="space-y-2 pt-4 border-t-2 border-slate-100">
                <span className="font-mono text-xs font-black text-gray-400 uppercase tracking-wider block">
                  Preset Prompts
                </span>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {presets.map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setPrompt(preset)}
                      className="w-full text-left p-2.5 bg-slate-50 hover:bg-blue-50 border border-gray-200 text-xs text-charcoal font-semibold transition-colors rounded-xl"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Edit Canvas sub-panel (Conditional) */}
          {selectedImage && (
            <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-4">
              <h3 className="font-display text-xl font-black uppercase flex items-center gap-2 border-b-2 border-slate-100 pb-4 text-charcoal">
                <span className="material-symbols-outlined text-tertiary-red text-2xl font-bold">auto_fix_high</span>
                Edit Selected Schematic
              </h3>

              <div className="bg-red-50 border-2 border-tertiary-red/30 p-3.5 rounded-2xl text-xs font-semibold text-tertiary-red flex gap-2">
                <span className="material-symbols-outlined text-md font-bold shrink-0">info</span>
                <span>Ollie will update the base SVG vector schematic diagram according to your edit instructions.</span>
              </div>

              <form onSubmit={handleEdit} className="space-y-4">
                <textarea
                  className="w-full p-4 bg-slate-50 border-2 border-charcoal rounded-2xl focus:border-tertiary-red focus:ring-0 font-sans text-sm font-semibold"
                  rows={2}
                  placeholder="Describe changes (e.g., Add a feedback arrow from Module 3 to Module 1, make output node glowing yellow...)"
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                />

                <button
                  type="submit"
                  disabled={editing || !editPrompt.trim()}
                  className="w-full py-3 bg-tertiary-red hover:bg-red-600 text-white border-3 border-charcoal rounded-2xl font-display font-black uppercase text-xs tracking-wider flex items-center justify-center gap-2 shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  {editing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Applying edits...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      Apply Edit Instructions
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </section>

        {/* Right Column: Display Stage & History */}
        <section className="lg:col-span-6 space-y-6">
          <div className="bg-white border-4 border-charcoal rounded-3xl p-6 shadow-[8px_8px_0px_0px_var(--charcoal)] min-h-[460px] flex flex-col justify-between overflow-hidden relative">
            {loading || editing ? (
              <div className="flex-grow flex flex-col items-center justify-center py-20 px-6 gap-6 relative z-10 animate-pulse">
                <div className="w-20 h-20 bg-secondary-yellow border-4 border-charcoal rounded-full flex items-center justify-center rotate-12 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <Wand2 className="w-10 h-10 text-charcoal animate-spin" />
                </div>
                <div className="space-y-2 text-center">
                  <p className="font-display text-xl font-black uppercase text-charcoal">
                    {editing ? "RE-SYNTHESIZING SCHEMATIC" : "Gemini AI Drawing Schematic"}
                  </p>
                  <p className="font-mono text-xs font-bold text-gray-500 italic max-w-xs mx-auto">
                    "{loadingMessages[loadingMessageIdx]}"
                  </p>
                </div>
              </div>
            ) : selectedImage ? (
              <div className="flex-grow flex flex-col justify-between gap-6 relative z-10">
                <div className="bg-slate-50 border-3 border-charcoal rounded-2xl overflow-hidden flex items-center justify-center min-h-[340px] max-h-[440px] relative p-4">
                  <img
                    className="max-h-[380px] w-full object-contain"
                    src={`data:${selectedImage.mimeType};base64,${selectedImage.base64}`}
                    alt={selectedImage.prompt}
                  />
                  <div className="absolute top-3 left-3 bg-charcoal text-white border-2 border-charcoal text-[10px] px-2.5 py-1 font-mono font-bold uppercase rounded-md shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    Ratio: {selectedImage.aspectRatio}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-mono text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">
                      Generated Schematic Title / Prompt:
                    </h4>
                    <p className="font-sans text-sm font-bold text-charcoal leading-relaxed bg-slate-50 p-3 border-2 border-charcoal rounded-xl">
                      {selectedImage.prompt}
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => downloadImage(selectedImage)}
                      className="flex-1 py-3 bg-secondary-yellow hover:bg-yellow-200 text-charcoal font-display text-xs font-black uppercase border-3 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_var(--charcoal)] flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      Save SVG Schematic
                    </button>
                    <button
                      onClick={() => setSelectedImage(null)}
                      className="px-6 py-3 bg-slate-50 border-3 border-charcoal rounded-xl font-display text-xs font-black uppercase text-gray-600 hover:bg-slate-100 cursor-pointer"
                    >
                      Clear Stage
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center py-24 text-center">
                <div className="w-20 h-20 bg-slate-50 border-3 border-charcoal rounded-full flex items-center justify-center shadow-[4px_4px_0px_0px_var(--charcoal)] mb-4">
                  <Network className="w-10 h-10 text-primary-blue" />
                </div>
                <h4 className="font-display text-lg font-black text-charcoal uppercase">Schematic Stage Empty</h4>
                <p className="font-sans text-xs text-gray-500 font-semibold max-w-xs mt-1">
                  Type your research title on the left and click <span className="text-primary-blue font-bold">Generate Visual Schematic Diagram</span> to render architectural flowcharts with Gemini AI.
                </p>
              </div>
            )}
          </div>

          {/* History Gallery */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-black uppercase tracking-wide text-gray-500 px-1">
              Generated Schematic History ({generatedImages.length})
            </h3>
            <div className="flex gap-4 overflow-x-auto py-2">
              {generatedImages.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 flex-shrink-0 border-3 border-charcoal rounded-2xl overflow-hidden relative shadow-[3px_3px_0px_0px_var(--charcoal)] transition-all cursor-pointer ${
                    selectedImage?.id === img.id
                      ? "ring-4 ring-primary-blue scale-105"
                      : "opacity-80 hover:opacity-100"
                  }`}
                >
                  <img
                    className="w-full h-full object-cover bg-white"
                    src={`data:${img.mimeType};base64,${img.base64}`}
                    alt={img.prompt}
                  />
                </button>
              ))}
              {generatedImages.length === 0 && (
                <div className="w-full text-center py-6 bg-slate-50 border-2 border-dashed border-charcoal rounded-2xl text-xs font-mono font-bold text-gray-400">
                  No visual schematics generated in this session yet.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
