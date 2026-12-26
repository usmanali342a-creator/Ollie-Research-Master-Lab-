import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { motion, AnimatePresence } from "motion/react";
import { Article, Reference } from "../types";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Plus,
  Search,
  BookOpen,
  FileText,
  HelpCircle,
  Folder,
  Trash2,
  X,
  Workflow,
  Check
} from "lucide-react";

interface CitationGraphProps {
  articles: Article[];
  onUpdateArticle: (id: string, updatedFields: Partial<Article>) => void;
}

interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  type: "article" | "reference";
  colorClass: string;
  originalData: any; // Article or Reference
}

interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
}

export default function CitationGraph({ articles, onUpdateArticle }: CitationGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Inspector and search states
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showHelp, setShowHelp] = useState(true);

  // New Reference form states
  const [newRefTitle, setNewRefTitle] = useState("");
  const [newRefAuthor, setNewRefAuthor] = useState("");
  const [newRefYear, setNewRefYear] = useState(new Date().getFullYear());
  const [successMsg, setSuccessMsg] = useState("");

  // Dimensions
  const [dimensions, setDimensions] = useState({ width: 600, height: 420 });

  // Update dimensions on mount & resize
  useEffect(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.clientWidth || 600,
        height: 420,
      });
    }

    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth || 600,
          height: 420,
        });
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Helper: Extract all nodes and links from library articles
  // Ensures that all articles have some references (lazily generated if missing)
  const getGraphData = () => {
    const nodesMap = new Map<string, GraphNode>();
    const links: GraphLink[] = [];

    // Pre-populate standard references to assign when an article is missing references
    const defaultAIFolderRefs = [
      { id: "ref-vaswani", title: "Attention Is All You Need", author: "Vaswani, A., et al.", year: 2017 },
      { id: "ref-bostrom", title: "Superintelligence: Paths, Dangers, Strategies", author: "Bostrom, N.", year: 2014 },
    ];
    const defaultNeuroRefs = [
      { id: "ref-festinger", title: "A Theory of Cognitive Dissonance", author: "Festinger, L.", year: 1957 },
      { id: "ref-frith", title: "Making up the Mind: How the Brain Creates Our Mental World", author: "Frith, C. D.", year: 2007 },
    ];
    const genericRefs = [
      { id: "ref-sutton", title: "Reinforcement Learning: An Introduction", author: "Sutton, R. S. & Barto, A. G.", year: 2018 },
      { id: "ref-kuhn", title: "The Structure of Scientific Revolutions", author: "Kuhn, T. S.", year: 1962 },
    ];

    articles.forEach((art) => {
      // 1. Process or lazily assign references
      let refs = art.references || [];
      if (refs.length === 0) {
        // Automatically link based on tags/title keyword to make sure it is connected
        const tagsLower = art.tags.map((t) => t.toLowerCase());
        const titleLower = art.title.toLowerCase();

        if (tagsLower.includes("neuroscience") || titleLower.includes("neuro") || titleLower.includes("brain")) {
          refs = [...defaultNeuroRefs, genericRefs[0]];
        } else if (tagsLower.includes("ai") || tagsLower.includes("llm") || titleLower.includes("language") || titleLower.includes("machine")) {
          refs = [...defaultAIFolderRefs, genericRefs[0]];
        } else {
          refs = [genericRefs[0], genericRefs[1]];
        }
      }

      // 2. Add Article Node
      const artNodeId = `article-${art.id}`;
      nodesMap.set(artNodeId, {
        id: artNodeId,
        label: art.title,
        type: "article",
        colorClass: "#ffde4d", // High contrast Neobrutalist yellow-gold
        originalData: { ...art, references: refs },
      });

      // 3. Add Reference Nodes & Links
      refs.forEach((ref) => {
        const refNodeId = `reference-${ref.id}`;
        if (!nodesMap.has(refNodeId)) {
          nodesMap.set(refNodeId, {
            id: refNodeId,
            label: ref.title,
            type: "reference",
            colorClass: "#52b788", // Neobrutalist emerald green
            originalData: ref,
          });
        }

        // Add link
        links.push({
          source: artNodeId,
          target: refNodeId,
        });
      });
    });

    return {
      nodes: Array.from(nodesMap.values()),
      links,
    };
  };

  // D3 force simulation renderer
  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous SVG content
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const { nodes, links } = getGraphData();

    // Responsive sizing
    const width = dimensions.width;
    const height = dimensions.height;

    // Main visual group for zoom
    const gContainer = svg.append("g").attr("class", "zoom-container");

    // Setup zoom behaviors
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on("zoom", (event) => {
        gContainer.attr("transform", event.transform);
      });

    svg.call(zoom);

    // Simulation Setup
    const simulation = d3.forceSimulation<GraphNode>(nodes)
      .force("link", d3.forceLink<GraphNode, GraphLink>(links)
        .id((d) => d.id)
        .distance(120)
      )
      .force("charge", d3.forceManyBody().strength(-200))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius(35).iterations(2));

    // Render Link Lines (drawn first so they sit behind nodes)
    const linkElements = gContainer.append("g")
      .attr("class", "links")
      .selectAll("line")
      .data(links)
      .enter()
      .append("line")
      .attr("stroke", "var(--charcoal)")
      .attr("stroke-width", 3)
      .attr("stroke-dasharray", (d: any) => d.type === "unverified" ? "4,4" : "none")
      .attr("opacity", 0.7);

    // Render Node Groups
    const nodeGroups = gContainer.append("g")
      .attr("class", "nodes")
      .selectAll<SVGGElement, GraphNode>("g")
      .data(nodes)
      .enter()
      .append("g")
      .attr("class", "node-group")
      .style("cursor", "pointer")
      .on("click", (event, d) => {
        event.stopPropagation();
        setSelectedNode(d);
      });

    // Draw Neobrutalist Drop Shadow (offset element underneath)
    nodeGroups.append("circle")
      .attr("r", (d) => (d.type === "article" ? 20 : 14))
      .attr("cx", 4)
      .attr("cy", 4)
      .attr("fill", "var(--charcoal)")
      .attr("stroke", "none");

    // Draw Main Node Circle
    nodeGroups.append("circle")
      .attr("r", (d) => (d.type === "article" ? 20 : 14))
      .attr("fill", (d) => d.colorClass)
      .attr("stroke", "var(--charcoal)")
      .attr("stroke-width", 3);

    // Draw Node Icons (little book or page)
    nodeGroups.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", ".3em")
      .attr("font-family", "system-ui")
      .attr("font-size", (d) => (d.type === "article" ? "12px" : "10px"))
      .attr("font-weight", "black")
      .attr("fill", "var(--charcoal)")
      .text((d) => (d.type === "article" ? "📄" : "📚"));

    // Draw Node Labels (Text placed above/below node)
    nodeGroups.append("text")
      .attr("y", (d) => (d.type === "article" ? 34 : 26))
      .attr("text-anchor", "middle")
      .attr("font-family", "'JetBrains Mono', monospace")
      .attr("font-size", "10px")
      .attr("font-weight", "bold")
      .attr("fill", "var(--charcoal)")
      .attr("stroke", "var(--bg-paper)")
      .attr("stroke-width", 3)
      .attr("paint-order", "stroke fill")
      .text((d) => {
        const title = d.label;
        return title.length > 18 ? title.slice(0, 15) + "..." : title;
      });

    // Add simple title hover tooltip
    nodeGroups.append("title")
      .text((d) => `${d.type.toUpperCase()}: ${d.label}`);

    // Drag behavior configuration
    const drag = d3.drag<SVGGElement, GraphNode>()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.2).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    nodeGroups.call(drag);

    // Simulation updates on tick
    simulation.on("tick", () => {
      linkElements
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      nodeGroups.attr("transform", (d: any) => `translate(${d.x}, ${d.y})`);
    });

    // Fit-to-screen helper functions for the Zoom Controls
    const zoomIn = () => {
      svg.transition().duration(250).call(zoom.scaleBy, 1.2);
    };
    const zoomOut = () => {
      svg.transition().duration(250).call(zoom.scaleBy, 0.8);
    };
    const resetZoom = () => {
      svg.transition().duration(350).call(
        zoom.transform,
        d3.zoomIdentity.translate(0, 0).scale(1)
      );
    };

    // Store callbacks in window or elements for the controls to trigger
    (window as any).ollieZoomIn = zoomIn;
    (window as any).ollieZoomOut = zoomOut;
    (window as any).ollieResetZoom = resetZoom;

    // Highlight search queries
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      nodeGroups.selectAll("circle").attr("opacity", (d: any) => {
        return d.label.toLowerCase().includes(query) ? 1.0 : 0.25;
      });
      nodeGroups.selectAll("text").attr("opacity", (d: any) => {
        return d.label.toLowerCase().includes(query) ? 1.0 : 0.25;
      });
      linkElements.attr("opacity", 0.1);
    } else {
      nodeGroups.selectAll("circle").attr("opacity", 1.0);
      nodeGroups.selectAll("text").attr("opacity", 1.0);
      linkElements.attr("opacity", 0.7);
    }

    return () => {
      simulation.stop();
    };
  }, [articles, dimensions, searchQuery]);

  // Handle adding custom reference to an article
  const handleAddReference = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNode || selectedNode.type !== "article") return;
    if (!newRefTitle.trim() || !newRefAuthor.trim()) return;

    const articleData = selectedNode.originalData;
    const currentRefs: Reference[] = articleData.references || [];

    const newRefId = `ref-user-${Date.now()}`;
    const newRef: Reference = {
      id: newRefId,
      title: newRefTitle.trim(),
      author: newRefAuthor.trim(),
      year: Number(newRefYear) || new Date().getFullYear(),
    };

    const updatedRefs = [...currentRefs, newRef];

    // Persist changes in the parent state
    onUpdateArticle(articleData.id, {
      references: updatedRefs,
    });

    setNewRefTitle("");
    setNewRefAuthor("");
    setNewRefYear(new Date().getFullYear());
    setSuccessMsg("Citation reference linked successfully!");

    // Refresh selectedNode references preview
    const updatedNode = {
      ...selectedNode,
      originalData: {
        ...articleData,
        references: updatedRefs,
      },
    };
    setSelectedNode(updatedNode);

    setTimeout(() => {
      setSuccessMsg("");
    }, 3000);
  };

  // Remove reference from an article
  const handleRemoveReference = (refId: string) => {
    if (!selectedNode || selectedNode.type !== "article") return;
    const articleData = selectedNode.originalData;
    const currentRefs: Reference[] = articleData.references || [];

    const updatedRefs = currentRefs.filter((r) => r.id !== refId);

    onUpdateArticle(articleData.id, {
      references: updatedRefs,
    });

    // Refresh selectedNode references preview
    const updatedNode = {
      ...selectedNode,
      originalData: {
        ...articleData,
        references: updatedRefs,
      },
    };
    setSelectedNode(updatedNode);
  };

  // Extract citing articles list for a selected reference node
  const getCitingArticles = (refId: string) => {
    const cleanRefId = refId.replace("reference-", "");
    return articles.filter((art) => {
      const refs = art.references || [];
      return refs.some((r) => r.id === cleanRefId);
    });
  };

  return (
    <div className="border-4 border-charcoal bg-white rounded-3xl neo-shadow p-5 md:p-6 space-y-6">
      {/* Tab Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-purple-100 border-2 border-charcoal rounded-lg font-mono text-[9px] font-black uppercase text-purple-700 flex items-center gap-1">
              <Workflow className="w-3 h-3 text-purple-700 animate-pulse" />
              Graph Visualizer
            </span>
            <span className="font-mono text-[10px] font-bold text-gray-400">
              D3.JS GRAPH ENGINE V2
            </span>
          </div>
          <h3 className="font-display text-2xl font-black text-charcoal uppercase tracking-tight mt-1">
            Dynamic Citation Network
          </h3>
          <p className="font-sans text-xs text-slate-600">
            Interactive mapping of scholarly relations and shared resources. Drag nodes to interact, scroll to zoom.
          </p>
        </div>

        {/* Quick Search */}
        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Search citation nodes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border-2 border-charcoal rounded-xl text-xs font-sans focus:outline-none focus:border-primary-blue"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-2.5 p-0.5 hover:bg-slate-100 rounded text-gray-400 hover:text-charcoal cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Guide Banner */}
      {showHelp && (
        <div className="p-4 bg-emerald-50 border-3 border-charcoal rounded-2xl text-xs text-charcoal relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-display font-bold uppercase text-[10px] text-emerald-800 tracking-wider">
              Scholar Map Key & Navigation
            </h4>
            <p className="font-sans leading-relaxed text-slate-700 mt-1">
              • <strong className="text-amber-600">Yellow Nodes (📄)</strong>: Represent articles currently loaded in your Research Library.
              <br />
              • <strong className="text-emerald-700">Green Nodes (📚)</strong>: Represent referenced publications. Where articles connect to the same green node, they share citations!
              <br />
              • Click on any node to open the **Citation Inspector** to view details, link additional references, or audit your bibliography!
            </p>
          </div>
          <button
            onClick={() => setShowHelp(false)}
            className="absolute right-3 top-3 p-1 hover:bg-emerald-100 rounded-lg text-emerald-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:col-span-12 xl:grid-cols-12 gap-6">
        {/* Graph Canvas Panel */}
        <div className="xl:col-span-7 bg-slate-50 border-3 border-charcoal rounded-2xl relative overflow-hidden h-[420px] neo-shadow-sm" ref={containerRef}>
          {/* Zoom Buttons overlay */}
          <div className="absolute bottom-4 left-4 z-10 flex flex-col gap-2">
            <button
              onClick={() => (window as any).ollieZoomIn?.()}
              className="p-2 bg-yellow-100 hover:bg-yellow-200 text-charcoal border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer font-bold"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => (window as any).ollieZoomOut?.()}
              className="p-2 bg-yellow-100 hover:bg-yellow-200 text-charcoal border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer font-bold"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => (window as any).ollieResetZoom?.()}
              className="p-2 bg-white hover:bg-slate-100 text-charcoal border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer font-bold"
              title="Reset Zoom"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Quick status overlays */}
          <div className="absolute top-4 left-4 z-10 pointer-events-none">
            <div className="px-3 py-1 bg-charcoal/80 border-2 border-charcoal rounded-full text-[9px] font-mono text-white tracking-wider flex items-center gap-1.5 backdrop-blur-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              DRAG NODES TO DISTORT PHYSICS
            </div>
          </div>

          {/* SVG Container */}
          <svg
            ref={svgRef}
            width={dimensions.width}
            height={dimensions.height}
            className="w-full h-full block cursor-grab active:cursor-grabbing"
          />
        </div>

        {/* Inspector Panel */}
        <div className="xl:col-span-5 bg-white border-3 border-charcoal rounded-2xl p-5 relative overflow-y-auto max-h-[420px] shadow-[2px_2px_0px_0px_#1b1b1b]">
          <AnimatePresence mode="wait">
            {!selectedNode ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 bg-slate-50 border-2 border-charcoal border-dashed rounded-full flex items-center justify-center text-gray-300">
                  <Workflow className="w-8 h-8 text-gray-400" />
                </div>
                <div>
                  <h4 className="font-display font-black text-sm uppercase text-charcoal">
                    No Node Selected
                  </h4>
                  <p className="font-sans text-xs text-gray-400 mt-1 max-w-[240px]">
                    Click any node in the citation graph to load its scholarly metadata inspector.
                  </p>
                </div>
              </div>
            ) : selectedNode.type === "article" ? (
              /* ARTICLE INSPECTOR */
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <span className="inline-block px-2.5 py-0.5 bg-yellow-100 border border-charcoal rounded font-sans text-[9px] font-bold text-yellow-800 uppercase">
                    📄 Research Library Item
                  </span>
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="p-1 hover:bg-slate-100 border border-charcoal rounded cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>

                <div>
                  <h4 className="font-display font-extrabold text-md text-charcoal leading-snug">
                    {selectedNode.originalData.title}
                  </h4>
                  <p className="font-mono text-[10px] text-gray-400 uppercase tracking-widest mt-1">
                    {selectedNode.originalData.source} • {selectedNode.originalData.pubDate || "N/A"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono text-[10px] border-y-2 border-charcoal py-2 text-slate-600">
                  <div>
                    <strong>FOLDER:</strong> {selectedNode.originalData.folder || "Unassigned"}
                  </div>
                  <div>
                    <strong>TYPE:</strong> {selectedNode.originalData.type}
                  </div>
                </div>

                {/* Connected References Lists */}
                <div className="space-y-3 pt-1">
                  <div className="flex justify-between items-center">
                    <h5 className="font-display font-bold text-xs uppercase text-charcoal">
                      References ({selectedNode.originalData.references?.length || 0})
                    </h5>
                    <span className="text-[9px] font-mono font-bold text-amber-600">
                      MAPS CONNECTED LINKS
                    </span>
                  </div>

                  <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                    {(!selectedNode.originalData.references || selectedNode.originalData.references.length === 0) ? (
                      <p className="font-sans text-[11px] italic text-gray-400">
                        No custom citations are mapped. Use form below to attach references!
                      </p>
                    ) : (
                      selectedNode.originalData.references.map((ref: Reference) => (
                        <div
                          key={ref.id}
                          className="p-2 bg-emerald-50/50 hover:bg-emerald-50 border border-charcoal rounded-xl flex justify-between items-center text-[11px]"
                        >
                          <div className="font-sans pr-4">
                            <p className="font-bold text-emerald-800">{ref.title}</p>
                            <span className="text-[10px] font-mono text-emerald-600">
                              {ref.author} ({ref.year})
                            </span>
                          </div>
                          <button
                            onClick={() => handleRemoveReference(ref.id)}
                            className="p-1 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded transition-colors"
                            title="Remove connection"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Add Reference Inline Form */}
                <form onSubmit={handleAddReference} className="border-t-2 border-dashed border-gray-200 pt-3.5 space-y-2.5">
                  <div className="flex items-center gap-1.5 font-display font-black text-[9px] uppercase tracking-wider text-charcoal">
                    <Plus className="w-3.5 h-3.5 text-primary-blue" />
                    Connect New Reference
                  </div>

                  {successMsg && (
                    <div className="px-3 py-1.5 bg-green-50 border border-green-300 rounded-lg text-[10px] font-sans text-green-700 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      {successMsg}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="Cited Work Title (e.g. Principia Mathematica)"
                      value={newRefTitle}
                      onChange={(e) => setNewRefTitle(e.target.value)}
                      required
                      className="w-full px-2.5 py-1.5 border border-charcoal rounded-lg text-[11px] font-sans focus:outline-none focus:border-primary-blue"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Author (e.g. Russell, B.)"
                        value={newRefAuthor}
                        onChange={(e) => setNewRefAuthor(e.target.value)}
                        required
                        className="col-span-2 px-2.5 py-1.5 border border-charcoal rounded-lg text-[11px] font-sans focus:outline-none focus:border-primary-blue"
                      />
                      <input
                        type="number"
                        placeholder="Year"
                        value={newRefYear}
                        onChange={(e) => setNewRefYear(Number(e.target.value))}
                        required
                        className="px-2.5 py-1.5 border border-charcoal rounded-lg text-[11px] font-sans focus:outline-none focus:border-primary-blue"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-1.5 bg-primary-blue hover:bg-blue-600 text-white border-2 border-charcoal rounded-xl font-display text-[10px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    Attach Citation Link
                  </button>
                </form>
              </div>
            ) : (
              /* REFERENCE INSPECTOR */
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <span className="inline-block px-2.5 py-0.5 bg-emerald-100 border border-charcoal rounded font-sans text-[9px] font-bold text-emerald-800 uppercase">
                    📚 Cited Publication Node
                  </span>
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="p-1 hover:bg-slate-100 border border-charcoal rounded cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>

                <div>
                  <h4 className="font-display font-extrabold text-md text-charcoal leading-snug">
                    {selectedNode.label}
                  </h4>
                  <p className="font-mono text-[10px] text-emerald-600 uppercase tracking-widest mt-1">
                    {selectedNode.originalData.author} • ({selectedNode.originalData.year})
                  </p>
                </div>

                {/* Show articles in library referencing this */}
                <div className="space-y-3 pt-3 border-t-2 border-charcoal">
                  <h5 className="font-display font-bold text-xs uppercase text-charcoal">
                    Citing Library Articles
                  </h5>
                  <p className="font-sans text-[10px] text-gray-500">
                    The following uploaded papers cite or refer to this referenced publication:
                  </p>

                  <div className="space-y-2">
                    {getCitingArticles(selectedNode.id).length === 0 ? (
                      <p className="font-sans text-[11px] italic text-gray-400">
                        This referenced publication is currently detached from library articles.
                      </p>
                    ) : (
                      getCitingArticles(selectedNode.id).map((art) => (
                        <div
                          key={art.id}
                          className="p-2.5 bg-amber-50 border border-charcoal rounded-xl text-[11px] font-sans hover:bg-amber-100 cursor-pointer transition-colors"
                          onClick={() => {
                            // Focus inspector on the article node
                            setSelectedNode({
                              id: `article-${art.id}`,
                              label: art.title,
                              type: "article",
                              colorClass: "#ffde4d",
                              originalData: art,
                            });
                          }}
                        >
                          <p className="font-bold text-slate-800 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 shrink-0 text-charcoal" />
                            {art.title}
                          </p>
                          <span className="block text-[9px] font-mono text-amber-700 uppercase mt-0.5">
                            📁 Project: {art.folder || "General"}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
