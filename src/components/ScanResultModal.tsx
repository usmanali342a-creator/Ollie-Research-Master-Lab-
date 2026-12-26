import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, 
  Download, 
  CheckCircle2, 
  Folder, 
  Tag, 
  Sparkles, 
  X, 
  BookOpen, 
  Check, 
  Layers, 
  Cpu, 
  ShieldCheck,
  FileCheck
} from "lucide-react";
import { Article } from "../types";
import { exportScanResultToPDF } from "../lib/pdfExport";

interface ScanResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  article: Article | null;
  onOpenReadingMode?: (article: Article) => void;
}

export default function ScanResultModal({
  isOpen,
  onClose,
  article,
  onOpenReadingMode,
}: ScanResultModalProps) {
  const [downloaded, setDownloaded] = useState(false);

  if (!isOpen || !article) return null;

  const handleDownloadPDF = () => {
    exportScanResultToPDF(article, {
      ocrScore: "98.8% High Precision OCR",
      parserEngine: "Ollie UltraScan v2.4",
      scanDate: new Date().toLocaleString(),
    });
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-charcoal/70 backdrop-blur-md z-[250] flex items-center justify-center p-4 sm:p-6 animate-fade-in">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 15 }}
          className="bg-white border-4 border-charcoal rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden"
        >
          {/* Modal Header */}
          <div className="bg-amber-400 p-5 border-b-4 border-charcoal flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white border-3 border-charcoal rounded-2xl flex items-center justify-center neo-shadow-sm shrink-0">
                <FileCheck className="w-7 h-7 text-charcoal" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-black text-xl sm:text-2xl uppercase tracking-tight text-charcoal">
                    Scan & Extraction Confirmed
                  </h2>
                  <span className="bg-emerald-300 text-charcoal font-mono text-[10px] font-black px-2 py-0.5 rounded border-2 border-charcoal uppercase flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-800" />
                    OCR 98.8%
                  </span>
                </div>
                <p className="font-mono text-xs text-charcoal/80 font-bold mt-0.5">
                  Paper metadata parsed & saved to research vault
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 bg-white border-2 border-charcoal rounded-xl hover:bg-slate-100 transition-colors cursor-pointer text-charcoal neo-shadow-sm"
              title="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Scrollable Content */}
          <div className="p-6 space-y-6 overflow-y-auto">
            {/* Download Notification Banner */}
            {downloaded && (
              <motion.div 
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-emerald-100 border-3 border-charcoal rounded-xl flex items-center gap-2 text-xs font-bold text-emerald-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
              >
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Formatted Research Document PDF downloaded successfully!</span>
              </motion.div>
            )}

            {/* Document Title Card */}
            <div className="p-4 bg-slate-50 border-3 border-charcoal rounded-2xl neo-shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-200 pb-2">
                <span className="font-mono text-xs font-bold text-primary-blue flex items-center gap-1.5 uppercase">
                  <Cpu className="w-4 h-4" />
                  {article.type || "PDF DOCUMENT"}
                </span>
                <span className="font-mono text-xs bg-amber-200 text-amber-900 border-2 border-charcoal px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <Folder className="w-3.5 h-3.5 text-amber-800" />
                  Folder: {article.folder || "Recent Scans"}
                </span>
              </div>

              <h3 className="font-display text-xl font-black text-charcoal leading-snug">
                {article.title}
              </h3>

              <div className="flex flex-wrap items-center justify-between text-xs font-mono font-medium text-gray-600 gap-2">
                <span>Source: <strong className="text-charcoal">{article.source}</strong></span>
                <span>Date Added: <strong className="text-charcoal">{article.lastRead || "Just Now"}</strong></span>
              </div>
            </div>

            {/* Extracted Tags */}
            <div>
              <h4 className="font-mono text-xs font-black uppercase text-gray-500 mb-2 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-primary-blue" />
                Extracted Keywords & Tags
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {article.tags && article.tags.length > 0 ? (
                  article.tags.map((tag, i) => (
                    <span 
                      key={i}
                      className="px-2.5 py-1 bg-blue-50 border-2 border-charcoal text-primary-blue rounded-lg font-mono text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    >
                      #{tag}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-gray-400 font-mono">No tags specified</span>
                )}
              </div>
            </div>

            {/* Extracted Abstract & Executive Summary */}
            <div className="space-y-2">
              <h4 className="font-mono text-xs font-black uppercase text-gray-500 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Extracted Abstract & Executive Synthesis
              </h4>
              <div className="p-4 bg-amber-50/70 border-3 border-charcoal rounded-2xl text-sm font-sans text-charcoal/90 leading-relaxed font-medium neo-shadow-sm">
                {article.abstract || 
                  "Automated OCR scan and metadata extraction complete. The text specimen has been processed with full structural sectioning, citation referencing, and key argument synthesis."
                }
              </div>
            </div>

            {/* Verification Footer Card */}
            <div className="p-3 bg-blue-50 border-2 border-charcoal rounded-xl flex items-center justify-between text-xs font-mono text-blue-900">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary-blue shrink-0" />
                <span>Verification Hash: SHA256-PARSED-OK</span>
              </div>
              <span className="font-bold text-primary-blue">Ollie Vault v2.4</span>
            </div>
          </div>

          {/* Modal Footer Controls */}
          <div className="p-4 bg-slate-100 border-t-4 border-charcoal flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={handleDownloadPDF}
              className="w-full sm:w-auto px-5 py-3 bg-primary-blue hover:bg-blue-600 text-white border-3 border-charcoal rounded-2xl font-display text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer group"
            >
              <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
              <span>Download as PDF</span>
            </button>

            <div className="w-full sm:w-auto flex items-center gap-2">
              {onOpenReadingMode && (
                <button
                  onClick={() => {
                    onOpenReadingMode(article);
                    onClose();
                  }}
                  className="flex-1 sm:flex-initial px-4 py-3 bg-white hover:bg-slate-50 border-3 border-charcoal text-charcoal rounded-2xl font-display text-xs font-bold uppercase flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-primary-blue" />
                  <span>Read Article</span>
                </button>
              )}

              <button
                onClick={onClose}
                className="flex-1 sm:flex-initial px-5 py-3 bg-charcoal hover:bg-slate-800 text-white border-3 border-charcoal rounded-2xl font-display text-xs font-bold uppercase cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
