import React, { useState } from "react";
import { Download, RotateCcw, CheckCircle, Clock, AlertTriangle, Grid, FileSpreadsheet, Sliders, Layers } from "lucide-react";

interface MatrixRow {
  id: string;
  articleId: string;
  dateStamp: string;
  sentimentScore: number;
  excerpt: string;
  status: "synced" | "syncing" | "anomaly";
}

interface VariableMatrixTabProps {
  onNavigate?: (tab: string) => void;
  onAddXp?: (amount: number) => void;
}

export default function VariableMatrixTab({ onNavigate, onAddXp }: VariableMatrixTabProps) {
  const [variableSync, setVariableSync] = useState(true);
  const [autoLabel, setAutoLabel] = useState(true);
  const [selectedRow, setSelectedRow] = useState<MatrixRow | null>(null);
  const [filterText, setFilterText] = useState("");
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const [rows, setRows] = useState<MatrixRow[]>([
    { id: "01", articleId: "ART_2024_001", dateStamp: "Jan 12, 2024", sentimentScore: 0.85, excerpt: '"The transition to quantum computing is accelerating..."', status: "synced" },
    { id: "02", articleId: "ART_2024_002", dateStamp: "Jan 15, 2024", sentimentScore: 0.42, excerpt: '"Policy frameworks remain the bottleneck for adoption..."', status: "synced" },
    { id: "03", articleId: "ART_2024_003", dateStamp: "Jan 18, 2024", sentimentScore: 0.68, excerpt: '"Global markets responded with high volatility to the..."', status: "syncing" },
    { id: "04", articleId: "ART_2023_198", dateStamp: "Dec 28, 2023", sentimentScore: 0.92, excerpt: '"New benchmarks set for sustainable energy production."', status: "synced" },
    { id: "05", articleId: "ART_2023_199", dateStamp: "Dec 30, 2023", sentimentScore: 0.15, excerpt: '"Criticism mounts against central data storage models."', status: "synced" },
    { id: "06", articleId: "ART_ID_987", dateStamp: "Jan 04, 2024", sentimentScore: 0.77, excerpt: '"Algorithmic alignment protocols demonstrated stability."', status: "synced" },
    { id: "07", articleId: "ART_ID_375", dateStamp: "Jan 08, 2024", sentimentScore: 0.54, excerpt: '"Empirical evaluations of multi-agent cognitive architecture."', status: "synced" },
    { id: "08", articleId: "ART_ID_286", dateStamp: "Jan 10, 2024", sentimentScore: 0.31, excerpt: '"Data latency challenges in edge computing deployment."', status: "synced" },
    { id: "14", articleId: "ART_ID_914", dateStamp: "Jan 22, 2024", sentimentScore: 0.05, excerpt: '"[Anomaly Detected] Outlier values in sentiment calculation..."', status: "anomaly" },
  ]);

  const filteredRows = rows.filter(
    (r) =>
      r.articleId.toLowerCase().includes(filterText.toLowerCase()) ||
      r.excerpt.toLowerCase().includes(filterText.toLowerCase())
  );

  const handleExportExcel = () => {
    // Generate CSV content
    const headers = ["Index", "Article ID", "Date Stamp", "Sentiment Score", "Excerpt Preview"];
    const csvRows = [headers.join(",")];
    rows.forEach((r) => {
      csvRows.push(`"${r.id}","${r.articleId}","${r.dateStamp}","${r.sentimentScore}","${r.excerpt.replace(/"/g, '""')}"`);
    });
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Ollie_Variable_Matrix_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(true);
    if (onAddXp) onAddXp(75);
    setTimeout(() => setDownloadSuccess(false), 4000);
  };

  const handleReset = () => {
    setFilterText("");
    setSelectedRow(null);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)]">
        <div>
          <div className="inline-block bg-secondary-yellow text-charcoal px-3 py-1 border-2 border-charcoal font-mono text-xs font-black uppercase mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            DATA EXTRACTION PHASE
          </div>
          <h1 className="font-display font-black text-3xl md:text-4xl text-charcoal">Variable Matrix</h1>
          <p className="font-sans text-sm font-semibold text-gray-600 max-w-2xl mt-1">
            Review and sync the extracted data points from your article corpus before finalizing the Excel structure.
          </p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button
            onClick={handleReset}
            className="flex-1 md:flex-none bg-white border-3 border-charcoal px-5 py-3 font-mono font-black text-xs uppercase flex items-center justify-center gap-2 shadow-[3px_3px_0px_0px_var(--charcoal)] hover:bg-slate-100 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            onClick={handleExportExcel}
            className="flex-1 md:flex-none bg-primary-blue text-white border-3 border-charcoal px-6 py-3 font-mono font-black text-xs uppercase flex items-center justify-center gap-2 shadow-[3px_3px_0px_0px_var(--charcoal)] hover:bg-blue-600 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Excel (.XLSX / CSV)
          </button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="bg-emerald-100 border-3 border-charcoal p-4 rounded-2xl flex items-center gap-3 text-emerald-900 font-mono font-bold text-xs shadow-[3px_3px_0px_0px_var(--charcoal)] animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>Excel Matrix successfully generated and downloaded! +75 XP earned!</span>
        </div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Controls */}
        <div className="lg:col-span-3 space-y-6">
          {/* Sync Settings */}
          <div className="bg-white border-4 border-charcoal p-5 rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)]">
            <h3 className="font-mono font-black text-xs uppercase border-b-2 border-charcoal pb-2 mb-4 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-primary-blue" />
              Sync Settings
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border-2 border-charcoal">
                <span className="font-mono font-bold text-xs text-charcoal">Variable Sync</span>
                <button
                  onClick={() => setVariableSync(!variableSync)}
                  className={`w-12 h-6 rounded-full border-2 border-charcoal p-0.5 transition-colors relative cursor-pointer ${
                    variableSync ? "bg-primary-blue" : "bg-slate-300"
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white border-2 border-charcoal rounded-full transition-transform ${
                      variableSync ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border-2 border-charcoal">
                <span className="font-mono font-bold text-xs text-charcoal">Auto-Label</span>
                <button
                  onClick={() => setAutoLabel(!autoLabel)}
                  className={`w-12 h-6 rounded-full border-2 border-charcoal p-0.5 transition-colors relative cursor-pointer ${
                    autoLabel ? "bg-primary-blue" : "bg-slate-300"
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white border-2 border-charcoal rounded-full transition-transform ${
                      autoLabel ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Detected Variables */}
          <div className="bg-white border-4 border-charcoal p-5 rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] relative overflow-hidden">
            <h3 className="font-mono font-black text-xs uppercase border-b-2 border-charcoal pb-2 mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-secondary-yellow" />
              Detected Variables
            </h3>
            <ul className="space-y-2.5">
              <li className="flex items-center gap-2.5 p-2.5 bg-blue-50 border-2 border-primary-blue rounded-xl font-mono text-xs font-bold text-charcoal">
                <CheckCircle className="w-4 h-4 text-primary-blue shrink-0" />
                Publication Date
              </li>
              <li className="flex items-center gap-2.5 p-2.5 bg-blue-50 border-2 border-primary-blue rounded-xl font-mono text-xs font-bold text-charcoal">
                <CheckCircle className="w-4 h-4 text-primary-blue shrink-0" />
                Author Sentiment
              </li>
              <li className="flex items-center gap-2.5 p-2.5 bg-slate-50 border-2 border-charcoal rounded-xl font-mono text-xs font-bold text-gray-600">
                <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                Keyword Frequency
              </li>
              <li className="flex items-center gap-2.5 p-2.5 bg-slate-50 border-2 border-charcoal rounded-xl font-mono text-xs font-bold text-gray-600">
                <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                Citation Count
              </li>
            </ul>
          </div>

          {/* Anomaly Notice */}
          <div className="bg-tertiary-red text-white border-4 border-charcoal p-5 rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)]">
            <div className="flex items-center gap-2 font-mono font-black text-xs uppercase mb-1">
              <AlertTriangle className="w-4 h-4 text-yellow-300" />
              Notice
            </div>
            <p className="font-sans text-xs font-semibold text-white/90 leading-snug">
              3 anomalies detected in Row #14. Review recommended before export.
            </p>
          </div>
        </div>

        {/* Main Matrix Table */}
        <div className="lg:col-span-9 space-y-6">
          <div className="bg-white border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden flex flex-col h-[520px]">
            {/* Table Header Controls */}
            <div className="bg-charcoal text-white px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center gap-3">
                <Grid className="w-5 h-5 text-secondary-yellow" />
                <h3 className="font-display font-black text-lg uppercase tracking-wide">Structured Preview</h3>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Filter rows..."
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  className="bg-gray-800 text-white font-mono text-xs px-3 py-1.5 rounded-xl border border-gray-600 focus:outline-none focus:border-secondary-yellow w-full sm:w-48"
                />
                <div className="flex gap-1.5 shrink-0">
                  <div className="w-3 h-3 rounded-full bg-red-500 border border-white" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500 border border-white" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500 border border-white" />
                </div>
              </div>
            </div>

            {/* Scrollable Table */}
            <div className="overflow-auto flex-1">
              <table className="w-full border-collapse">
                <thead className="sticky top-0 bg-slate-200 border-b-3 border-charcoal z-10 text-xs font-mono font-black uppercase text-charcoal">
                  <tr>
                    <th className="p-3 border-r-2 border-charcoal bg-charcoal text-white text-center w-12">#</th>
                    <th className="p-3 border-r-2 border-charcoal text-left min-w-[160px]">ARTICLE_ID</th>
                    <th className="p-3 border-r-2 border-charcoal text-left min-w-[140px]">DATE_STAMP</th>
                    <th className="p-3 border-r-2 border-charcoal text-left min-w-[180px]">SENTIMENT_SCORE</th>
                    <th className="p-3 text-left min-w-[280px]">EXCERPT_PREVIEW</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-charcoal/20 font-sans text-xs">
                  {filteredRows.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedRow(r)}
                      className={`hover:bg-blue-50/80 transition-colors cursor-pointer ${
                        r.status === "anomaly" ? "bg-red-50" : r.status === "syncing" ? "bg-yellow-50/60" : ""
                      }`}
                    >
                      <td className="p-3 border-r-2 border-charcoal font-mono font-black text-center bg-slate-100">
                        {r.id}
                      </td>
                      <td className="p-3 border-r-2 border-charcoal font-mono font-bold text-primary-blue">
                        {r.articleId}
                      </td>
                      <td className="p-3 border-r-2 border-charcoal font-mono text-gray-700">{r.dateStamp}</td>
                      <td className="p-3 border-r-2 border-charcoal">
                        {r.status === "syncing" ? (
                          <span className="bg-secondary-yellow border-2 border-charcoal px-2 py-0.5 text-[10px] font-mono font-black uppercase inline-block shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                            Syncing...
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="w-full bg-slate-200 border-2 border-charcoal h-3 rounded-full overflow-hidden p-0.5">
                              <div
                                className={`h-full rounded-full ${
                                  r.sentimentScore < 0.2 ? "bg-tertiary-red" : "bg-primary-blue"
                                }`}
                                style={{ width: `${Math.round(r.sentimentScore * 100)}%` }}
                              />
                            </div>
                            <span className="font-mono text-[11px] font-bold shrink-0">{r.sentimentScore}</span>
                          </div>
                        )}
                      </td>
                      <td className="p-3 font-semibold text-gray-600 italic truncate max-w-[300px]">
                        {r.excerpt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Excel Structure Visualizer */}
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col md:flex-row gap-6 items-center">
            <div className="shrink-0">
              <div className="w-40 h-40 bg-secondary-yellow border-4 border-charcoal flex flex-col p-3 shadow-[5px_5px_0px_0px_var(--charcoal)] rotate-2 relative rounded-2xl">
                <div className="absolute -top-3 -left-3 bg-tertiary-red text-white font-mono font-black px-2 py-0.5 border-2 border-charcoal text-[10px] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  XLSX
                </div>
                <div className="grid grid-cols-4 grid-rows-4 gap-1.5 flex-1 mt-3">
                  {[...Array(16)].map((_, idx) => (
                    <div
                      key={idx}
                      className={`${
                        idx >= 4 && idx < 8 ? "bg-primary-blue/30 border-primary-blue" : "bg-charcoal/10"
                      } border border-charcoal/30 rounded-sm`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-3">
              <h4 className="font-display font-black text-xl text-charcoal flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-primary-blue" />
                Export Structure (.XLSX Output)
              </h4>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 bg-charcoal text-white flex items-center justify-center font-mono font-bold text-xs border-2 border-charcoal rounded-lg">
                    A
                  </div>
                  <p className="font-mono font-bold text-xs text-charcoal">Primary Article Metadata (Sheet 1)</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 bg-charcoal text-white flex items-center justify-center font-mono font-bold text-xs border-2 border-charcoal rounded-lg">
                    B
                  </div>
                  <p className="font-mono font-bold text-xs text-charcoal">Variable Matrix Cross-Ref (Sheet 2)</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 bg-charcoal text-white flex items-center justify-center font-mono font-bold text-xs border-2 border-charcoal rounded-lg">
                    C
                  </div>
                  <p className="font-mono font-bold text-xs text-charcoal">Sentiment Breakdown (Visual Pivot)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row Details Modal */}
      {selectedRow && (
        <div className="fixed inset-0 bg-charcoal/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-charcoal p-6 rounded-3xl max-w-lg w-full shadow-[8px_8px_0px_0px_var(--charcoal)] space-y-4">
            <div className="flex justify-between items-center border-b-2 border-charcoal pb-3">
              <h3 className="font-display font-black text-xl text-charcoal flex items-center gap-2">
                Row #{selectedRow.id} Details
              </h3>
              <button
                onClick={() => setSelectedRow(null)}
                className="p-1 border-2 border-charcoal rounded-xl font-mono font-black text-xs hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 font-mono text-xs">
              <p><strong className="text-gray-500 uppercase">Article ID:</strong> {selectedRow.articleId}</p>
              <p><strong className="text-gray-500 uppercase">Date Stamp:</strong> {selectedRow.dateStamp}</p>
              <p><strong className="text-gray-500 uppercase">Sentiment Score:</strong> {selectedRow.sentimentScore}</p>
              <p><strong className="text-gray-500 uppercase">Status:</strong> {selectedRow.status}</p>
              <div className="p-3 bg-slate-100 border-2 border-charcoal rounded-2xl italic font-sans text-sm text-charcoal">
                {selectedRow.excerpt}
              </div>
            </div>
            <button
              onClick={() => setSelectedRow(null)}
              className="w-full bg-primary-blue text-white font-mono font-black uppercase text-xs p-3 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)]"
            >
              Close Inspector
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
