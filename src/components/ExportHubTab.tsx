import React, { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Presentation,
  Download,
  CheckCircle,
  Sparkles,
  FolderArchive,
  Sliders,
  RefreshCw,
  X,
  FileCheck,
  Check,
  Zap,
  Eye,
  BookOpen,
  Layers,
  BarChart3,
  History,
  Clock,
  Trash2,
  FileDown,
  Search,
  Loader2,
  Code2,
} from "lucide-react";

interface ExportHubTabProps {
  onNavigate?: (tab: string) => void;
  onAddXp?: (amount: number) => void;
}

interface ToastNotification {
  id: string;
  title: string;
  filename: string;
  fileType: "pdf" | "zip" | "docx" | "pptx" | "xlsx" | "image";
  fileSize: string;
  timestamp: string;
}

interface ExportHistoryItem {
  id: string;
  formatName: string;
  filename: string;
  fileType: "pdf" | "zip" | "docx" | "pptx" | "xlsx" | "image";
  fileSize: string;
  timestamp: string;
  dpi?: number;
}

export default function ExportHubTab({ onNavigate, onAddXp }: ExportHubTabProps) {
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);
  const [dpi, setDpi] = useState<number>(300);
  const [autoSave, setAutoSave] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportingType, setExportingType] = useState<string>("");
  const [exportComplete, setExportComplete] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [historySearch, setHistorySearch] = useState<string>("");

  // Real-time Mini Preview States
  const [previewStyle, setPreviewStyle] = useState<"apa" | "ieee" | "modern">("apa");
  const [activePreviewTab, setActivePreviewTab] = useState<"cover" | "toc" | "body" | "references">("cover");
  const [includeCoverPage, setIncludeCoverPage] = useState<boolean>(true);
  const [includeTableOfContents, setIncludeTableOfContents] = useState<boolean>(true);
  const [showStructureTree, setShowStructureTree] = useState<boolean>(false);

  const startExportProgress = (formatName: string, onDone: () => void) => {
    setIsExporting(true);
    setExportingType(formatName);
    setExportProgress(0);

    const totalDuration = 1800; // 1.8 seconds smooth simulation
    const stepInterval = 40; // ms
    const totalSteps = totalDuration / stepInterval;
    const stepIncrement = 100 / totalSteps;

    let currentProgress = 0;
    const timer = setInterval(() => {
      currentProgress += stepIncrement;
      if (currentProgress >= 100) {
        clearInterval(timer);
        setExportProgress(100);
        setTimeout(() => {
          setIsExporting(false);
          setExportProgress(0);
          setExportingType("");
          onDone();
        }, 200);
      } else {
        setExportProgress(Math.min(99, Math.round(currentProgress)));
      }
    }, stepInterval);
  };

  const [exportHistory, setExportHistory] = useState<ExportHistoryItem[]>([
    {
      id: "hist_1",
      formatName: "PDF Literature Review",
      filename: "Ollie_Literature_Review_Synthesized.pdf",
      fileType: "pdf",
      fileSize: "3.8 MB",
      timestamp: "Today at 10:42 AM",
      dpi: 300,
    },
    {
      id: "hist_2",
      formatName: "Excel Extraction Matrix",
      filename: "Ollie_Extraction_Matrix_v1.xlsx",
      fileType: "xlsx",
      fileSize: "4.1 MB",
      timestamp: "Today at 09:15 AM",
      dpi: 300,
    },
    {
      id: "hist_3",
      formatName: "PowerPoint Slide Deck",
      filename: "Ollie_Executive_Slide_Deck.pptx",
      fileType: "pptx",
      fileSize: "8.5 MB",
      timestamp: "Yesterday at 4:30 PM",
      dpi: 300,
    },
  ]);

  const addToHistory = (
    formatName: string,
    fileType: "pdf" | "zip" | "docx" | "pptx" | "xlsx" | "image",
    filename: string,
    fileSize: string
  ) => {
    const newItem: ExportHistoryItem = {
      id: `hist_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      formatName,
      filename,
      fileType,
      fileSize,
      timestamp: `Today at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
      dpi,
    };
    setExportHistory((prev) => [newItem, ...prev]);
  };

  const addToast = (
    formatName: string,
    fileType: "pdf" | "zip" | "docx" | "pptx" | "xlsx" | "image",
    filename: string,
    fileSize: string
  ) => {
    const isPdf = fileType === "pdf";
    const isZip = fileType === "zip";

    // Trigger react-hot-toast notification
    toast.success(
      (t) => (
        <div className="flex flex-col gap-1 font-mono text-xs text-charcoal pr-2">
          <div className="font-black flex items-center gap-1.5 uppercase text-xs">
            {isPdf ? "📄 PDF Downloaded" : isZip ? "📦 ZIP Archive Downloaded" : `🎉 ${formatName} Downloaded`}
          </div>
          <p className="font-sans text-xs text-gray-700">
            <strong>{filename}</strong> ({fileSize})
          </p>
          <span className="text-[10px] text-primary-blue font-black uppercase">+100 Scholar XP Awarded!</span>
        </div>
      ),
      {
        duration: 5000,
        position: "top-right",
        style: {
          border: "3px solid #1E1E1E",
          padding: "12px 16px",
          background: "#FFFFFF",
          boxShadow: "5px 5px 0px 0px #1E1E1E",
          borderRadius: "16px",
        },
        iconTheme: {
          primary: isPdf ? "#E11D48" : isZip ? "#EAB308" : "#2563EB",
          secondary: "#FFFFFF",
        },
      }
    );

    const newToast: ToastNotification = {
      id: `toast_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      title: `${formatName} Downloaded`,
      filename,
      fileType,
      fileSize,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    };

    setToasts((prev) => [newToast, ...prev.slice(0, 4)]); // max 5 active toasts

    // Auto dismiss after 6 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 6000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleTriggerExport = (formatName: string) => {
    setSelectedFormat(formatName);
  };

  const handleBatchZipExport = () => {
    startExportProgress("Batch ZIP Archive", () => {
      const filename = `Ollie_Research_Bundle_v2.4.zip`;
      const fileSize = "14.2 MB";

      // Trigger simulated file download
      const element = document.createElement("a");
      const file = new Blob(
        [
          `Ollie Research Batch ZIP Archive\nGenerated at: ${new Date().toLocaleString()}\nFiles included:\n1. Literature_Review.pdf\n2. Extraction_Matrix.xlsx\n3. Slide_Deck.pptx\n4. High_Res_Infographic.png`,
        ],
        { type: "application/zip" }
      );
      element.href = URL.createObjectURL(file);
      element.download = filename;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      if (onAddXp) onAddXp(150);
      addToast("Batch ZIP Archive", "zip", filename, fileSize);
      addToHistory("Batch ZIP Archive", "zip", filename, fileSize);
    });
  };

  const handleRedownload = (item: ExportHistoryItem) => {
    const element = document.createElement("a");
    const file = new Blob([`Ollie Research Export - ${item.formatName}\nRe-downloaded at: ${new Date().toLocaleString()}`], {
      type: "text/plain",
    });
    element.href = URL.createObjectURL(file);
    element.download = item.filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    toast.success(`Re-downloaded ${item.filename}`, {
      style: {
        border: "3px solid #1E1E1E",
        padding: "10px 14px",
        background: "#FFFFFF",
        boxShadow: "4px 4px 0px 0px #1E1E1E",
        borderRadius: "14px",
        fontWeight: "bold",
      },
    });
  };

  const handleConfirmExport = () => {
    if (!selectedFormat) return;
    const currentFormat = selectedFormat;

    startExportProgress(currentFormat, () => {
      setExportComplete(currentFormat);
      if (onAddXp) onAddXp(100);

      let ext = "txt";
      let fType: "pdf" | "zip" | "docx" | "pptx" | "xlsx" | "image" = "pdf";
      let estSize = "2.4 MB";

      if (currentFormat.includes("PDF")) {
        ext = "pdf";
        fType = "pdf";
        estSize = "3.8 MB";
      } else if (currentFormat.includes("Word")) {
        ext = "docx";
        fType = "docx";
        estSize = "1.2 MB";
      } else if (currentFormat.includes("PowerPoint")) {
        ext = "pptx";
        fType = "pptx";
        estSize = "8.5 MB";
      } else if (currentFormat.includes("Excel")) {
        ext = "xlsx";
        fType = "xlsx";
        estSize = "4.1 MB";
      } else if (currentFormat.includes("JPG")) {
        ext = "jpg";
        fType = "image";
        estSize = "2.9 MB";
      } else if (currentFormat.includes("ZIP")) {
        ext = "zip";
        fType = "zip";
        estSize = "14.2 MB";
      } else {
        ext = "png";
        fType = "image";
        estSize = "1.8 MB";
      }

      const filename = `Ollie_Research_Export_${currentFormat.toLowerCase().replace(/[^a-z0-9]/g, "_")}.${ext}`;

      // Trigger simulated file download
      const element = document.createElement("a");
      const file = new Blob([`Ollie Research Export - ${currentFormat}\nGenerated at: ${new Date().toLocaleString()}`], {
        type: "text/plain",
      });
      element.href = URL.createObjectURL(file);
      element.download = filename;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      // Trigger Toast notification and addToHistory
      addToast(currentFormat, fType, filename, estSize);
      addToHistory(currentFormat, fType, filename, estSize);

      setSelectedFormat(null);
    });
  };

  return (
    <div className="space-y-10 pb-16 relative">
      <Toaster position="top-right" reverseOrder={false} />

      {/* Toast Notification Container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full px-4 sm:px-0 pointer-events-none">
        {toasts.map((toast) => {
          const isPdf = toast.fileType === "pdf";
          const isZip = toast.fileType === "zip";
          const isXlsx = toast.fileType === "xlsx";
          const isDocx = toast.fileType === "docx";
          const isPptx = toast.fileType === "pptx";

          const headerBg = isPdf
            ? "bg-tertiary-red text-white"
            : isZip
            ? "bg-secondary-yellow text-charcoal"
            : isXlsx
            ? "bg-emerald-600 text-white"
            : isDocx
            ? "bg-primary-blue text-white"
            : isPptx
            ? "bg-amber-600 text-white"
            : "bg-purple-600 text-white";

          return (
            <div
              key={toast.id}
              className="pointer-events-auto bg-white border-4 border-charcoal rounded-2xl shadow-[6px_6px_0px_0px_var(--charcoal)] overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300 relative group"
            >
              {/* Header Badge */}
              <div className={`p-3 border-b-3 border-charcoal flex items-center justify-between font-mono text-xs font-black uppercase ${headerBg}`}>
                <div className="flex items-center gap-2">
                  {isZip ? (
                    <FolderArchive className="w-4 h-4 shrink-0" />
                  ) : isPdf ? (
                    <FileText className="w-4 h-4 shrink-0" />
                  ) : isXlsx ? (
                    <FileSpreadsheet className="w-4 h-4 shrink-0" />
                  ) : isPptx ? (
                    <Presentation className="w-4 h-4 shrink-0" />
                  ) : (
                    <FileCheck className="w-4 h-4 shrink-0" />
                  )}
                  <span>{toast.title}</span>
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="p-1 rounded hover:bg-black/10 cursor-pointer transition-colors"
                  aria-label="Close notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Toast Body */}
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono font-bold text-xs text-charcoal truncate max-w-[230px]" title={toast.filename}>
                      {toast.filename}
                    </p>
                    <p className="font-sans text-[11px] font-semibold text-gray-500">
                      Size: {toast.fileSize} • {toast.timestamp}
                    </p>
                  </div>
                  <span className="bg-emerald-100 text-emerald-800 border border-emerald-400 text-[10px] font-mono font-black px-2 py-0.5 rounded-md shrink-0 flex items-center gap-1">
                    <Check className="w-3 h-3 stroke-[3]" /> READY
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1 border-t-2 border-slate-100 text-[11px] font-mono font-bold text-charcoal">
                  <span className="flex items-center gap-1 text-primary-blue">
                    <Zap className="w-3.5 h-3.5 fill-secondary-yellow text-charcoal" />
                    +100 Scholar XP Awarded!
                  </span>
                  <span className="text-gray-400">Saved to Downloads</span>
                </div>
              </div>

              {/* Progress bar countdown */}
              <div className="h-1.5 w-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-primary-blue animate-[shrink_6s_linear_forwards]" style={{ animationDuration: "6s" }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Hero Celebration Section */}
      <div className="relative bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[8px_8px_0px_0px_var(--charcoal)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-block bg-secondary-yellow text-charcoal px-3.5 py-1 border-2 border-charcoal font-mono text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              DEPLOYMENT STATUS: READY
            </div>
            <h1 className="font-display font-black text-4xl lg:text-5xl text-charcoal leading-tight">
              Export & <br />
              <span className="text-primary-blue">Download Hub</span>
            </h1>
            <p className="font-sans text-sm md:text-base font-semibold text-gray-600 max-w-xl">
              Your hard work is complete! Ready to deploy your findings? Pick your format and let's get this show on the road. High-octane exports await!
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center relative">
            <div className="relative w-64 h-64 bg-tertiary-red border-4 border-charcoal rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col items-center justify-center p-4 rotate-2 group hover:rotate-0 transition-transform">
              {/* Animated Ollie Mascot Placeholder / Icon */}
              <div className="w-24 h-24 bg-secondary-yellow border-3 border-charcoal rounded-2xl flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] mb-3">
                <Sparkles className="w-12 h-12 text-charcoal animate-bounce" />
              </div>
              <span className="bg-white border-2 border-charcoal px-3 py-1 font-mono font-black text-[10px] uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-charcoal">
                PUBLISH DEPLOYMENT SUCCESSFUL!
              </span>

              <div className="absolute -top-4 -right-4 bg-secondary-yellow border-3 border-charcoal p-2.5 rounded-full shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] animate-pulse">
                <span className="material-symbols-outlined font-bold text-charcoal text-2xl">star</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {exportComplete && (
        <div className="bg-emerald-100 border-4 border-charcoal p-4 rounded-2xl flex items-center justify-between text-emerald-900 font-mono font-bold text-xs shadow-[4px_4px_0px_0px_var(--charcoal)]">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-emerald-700 shrink-0" />
            <span>Successfully generated & downloaded {exportComplete}! Check your browser downloads.</span>
          </div>
          <button
            onClick={() => setExportComplete(null)}
            className="font-black text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Formats */}
      <section className="space-y-6">
        <div className="flex items-center gap-4">
          <h2 className="font-display font-black text-2xl text-charcoal uppercase">Primary Formats</h2>
          <div className="h-1 flex-grow bg-charcoal rounded-full" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* PDF */}
          <button
            onClick={() => handleTriggerExport("PDF Document")}
            className="group flex flex-col items-center justify-center bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer transition-all"
          >
            <div className="mb-4 p-5 bg-tertiary-red text-white border-3 border-charcoal rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] group-hover:rotate-6 transition-transform">
              <span className="material-symbols-outlined font-bold text-4xl">picture_as_pdf</span>
            </div>
            <span className="font-display font-black text-xl uppercase text-charcoal">PDF</span>
            <span className="font-mono text-xs font-bold text-gray-500 mt-1">Print Ready</span>
          </button>

          {/* Word */}
          <button
            onClick={() => handleTriggerExport("Word Document (.DOCX)")}
            className="group flex flex-col items-center justify-center bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer transition-all"
          >
            <div className="mb-4 p-5 bg-primary-blue text-white border-3 border-charcoal rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] group-hover:-rotate-6 transition-transform">
              <FileText className="w-10 h-10" />
            </div>
            <span className="font-display font-black text-xl uppercase text-charcoal">Word</span>
            <span className="font-mono text-xs font-bold text-gray-500 mt-1">Editable Doc</span>
          </button>

          {/* JPG */}
          <button
            onClick={() => handleTriggerExport("High Quality JPG")}
            className="group flex flex-col items-center justify-center bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer transition-all"
          >
            <div className="mb-4 p-5 bg-amber-600 text-white border-3 border-charcoal rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] group-hover:scale-110 transition-transform">
              <ImageIcon className="w-10 h-10" />
            </div>
            <span className="font-display font-black text-xl uppercase text-charcoal">JPG</span>
            <span className="font-mono text-xs font-bold text-gray-500 mt-1">High Quality Image</span>
          </button>

          {/* PNG */}
          <button
            onClick={() => handleTriggerExport("Transparent PNG")}
            className="group flex flex-col items-center justify-center bg-white border-4 border-charcoal p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer transition-all"
          >
            <div className="mb-4 p-5 bg-slate-700 text-white border-3 border-charcoal rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] group-hover:translate-y-[-4px] transition-transform">
              <ImageIcon className="w-10 h-10" />
            </div>
            <span className="font-display font-black text-xl uppercase text-charcoal">PNG</span>
            <span className="font-mono text-xs font-bold text-gray-500 mt-1">Transparent Art</span>
          </button>
        </div>
      </section>

      {/* Advanced Formats */}
      <section className="space-y-6">
        <div className="flex items-center gap-4">
          <h2 className="font-display font-black text-2xl text-charcoal uppercase">Advanced Formats</h2>
          <div className="h-1 flex-grow bg-slate-300 rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* PowerPoint */}
          <div className="bg-slate-100 border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col sm:flex-row gap-6 items-center">
            <div className="w-28 h-28 shrink-0 bg-tertiary-red border-3 border-charcoal rounded-2xl flex items-center justify-center text-white shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <Presentation className="w-12 h-12" />
            </div>
            <div className="flex-1 text-center sm:text-left space-y-2">
              <h3 className="font-display font-black text-xl text-charcoal">PowerPoint Slides</h3>
              <p className="font-sans text-xs font-semibold text-gray-600">
                Fully formatted slides ready for your next big presentation pitch.
              </p>
              <button
                onClick={() => handleTriggerExport("PowerPoint Slide Deck (.PPTX)")}
                className="w-full sm:w-auto bg-primary-blue text-white font-mono font-black text-xs px-6 py-2.5 border-2 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer uppercase tracking-wider"
              >
                Prepare Deck
              </button>
            </div>
          </div>

          {/* Excel Data Matrix */}
          <div className="bg-slate-100 border-4 border-charcoal p-6 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] flex flex-col sm:flex-row gap-6 items-center">
            <div className="w-28 h-28 shrink-0 bg-secondary-yellow border-3 border-charcoal rounded-2xl flex items-center justify-center text-charcoal shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <FileSpreadsheet className="w-12 h-12" />
            </div>
            <div className="flex-1 text-center sm:text-left space-y-2">
              <h3 className="font-display font-black text-xl text-charcoal">Excel Data Matrix</h3>
              <p className="font-sans text-xs font-semibold text-gray-600">
                Raw data sets and complex calculations exported to .xlsx sheets.
              </p>
              <button
                onClick={() => handleTriggerExport("Excel Matrix (.XLSX)")}
                className="w-full sm:w-auto bg-amber-700 text-white font-mono font-black text-xs px-6 py-2.5 border-2 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer uppercase tracking-wider"
              >
                Extract Data
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Settings & Info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Full Project Codebase Download Card */}
        <div className="p-5 border-4 border-charcoal bg-emerald-50 rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] relative overflow-hidden space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-950 font-mono font-black text-xs uppercase">
              <Code2 className="w-4 h-4 text-emerald-700" />
              Full Codebase (.ZIP)
            </div>
            <p className="font-sans text-xs font-semibold text-gray-700">
              Download the entire Ollie Research Lab source code (TypeScript, React, Vite, Express, Firebase &amp; AI engines) in a complete offline .ZIP file.
            </p>
          </div>

          <a
            href="/api/download-code"
            download="ollie-research-lab-complete-code.zip"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-black text-xs py-2.5 px-3 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-2 uppercase text-center"
          >
            <Download className="w-4 h-4" />
            Download Code (.ZIP)
          </a>
        </div>

        {/* Batch ZIP Export Card */}
        <div className="p-5 border-4 border-charcoal bg-white rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] relative overflow-hidden space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary-blue font-mono font-black text-xs uppercase">
              <FolderArchive className="w-4 h-4 text-tertiary-red" />
              Batch ZIP Export
            </div>
            <p className="font-sans text-xs font-semibold text-gray-600">
              Bundle literature reviews, extraction matrices, slide decks, and infographics into a single .ZIP archive.
            </p>
          </div>

          {isExporting && exportingType === "Batch ZIP Archive" ? (
            <div className="bg-amber-50 border-3 border-charcoal p-3.5 rounded-2xl shadow-[3px_3px_0px_0px_var(--charcoal)] space-y-2">
              <div className="flex items-center justify-between text-xs font-mono font-black text-charcoal">
                <span className="flex items-center gap-1.5 text-[11px]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-tertiary-red stroke-[3]" />
                  Compressing ZIP...
                </span>
                <span className="bg-secondary-yellow text-charcoal border-2 border-charcoal px-2 py-0.5 rounded-md font-mono text-[10px] font-black shadow-[1px_1px_0px_0px_var(--charcoal)]">
                  {exportProgress}%
                </span>
              </div>
              <div className="w-full bg-slate-200 border-2.5 border-charcoal rounded-xl h-6 p-0.5 overflow-hidden relative">
                <div
                  className="h-full bg-tertiary-red stripe-animate rounded-lg transition-all duration-75 border-r-2 border-charcoal"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
            </div>
          ) : (
            <button
              onClick={handleBatchZipExport}
              disabled={isExporting}
              className="w-full bg-secondary-yellow text-charcoal font-mono font-black text-xs py-2.5 px-3 border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] hover:bg-yellow-300 active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-2 uppercase"
            >
              <Download className="w-4 h-4" />
              Download Batch ZIP (.zip)
            </button>
          )}
        </div>

        <div className="p-5 border-4 border-charcoal bg-white rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] relative overflow-hidden space-y-2">
          <div className="flex items-center gap-2 text-amber-600 font-mono font-black text-xs uppercase">
            <Sliders className="w-4 h-4" />
            Custom DPI ({dpi} DPI)
          </div>
          <div className="flex gap-2 pt-1">
            {[72, 150, 300, 600].map((d) => (
              <button
                key={d}
                onClick={() => setDpi(d)}
                className={`flex-1 py-1 font-mono text-[10px] font-black border-2 border-charcoal rounded-lg cursor-pointer ${
                  dpi === d ? "bg-secondary-yellow text-charcoal shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]" : "bg-slate-100"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 border-4 border-charcoal bg-white rounded-3xl shadow-[5px_5px_0px_0px_var(--charcoal)] relative overflow-hidden space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-tertiary-red font-mono font-black text-xs uppercase">
              <RefreshCw className="w-4 h-4" />
              Cloud Auto-Save
            </div>
            <button
              onClick={() => setAutoSave(!autoSave)}
              className={`w-10 h-5 rounded-full border-2 border-charcoal p-0.5 cursor-pointer ${
                autoSave ? "bg-emerald-500" : "bg-gray-300"
              }`}
            >
              <div className={`w-3.5 h-3.5 bg-white rounded-full transition-transform ${autoSave ? "translate-x-5" : ""}`} />
            </button>
          </div>
          <p className="font-sans text-xs font-semibold text-gray-600">
            We keep a copy of your last 10 exports in the cloud for 24 hours just in case.
          </p>
        </div>
      </div>

      {/* Export History Log Section */}
      <section className="bg-white border-4 border-charcoal p-6 md:p-8 rounded-3xl shadow-[6px_6px_0px_0px_var(--charcoal)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-3 border-charcoal pb-5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-primary-blue text-white border-3 border-charcoal rounded-2xl shadow-[3px_3px_0px_0px_var(--charcoal)]">
              <History className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-display font-black text-2xl text-charcoal uppercase tracking-tight">Export History</h2>
                <span className="bg-secondary-yellow text-charcoal font-mono font-black text-xs px-2.5 py-0.5 rounded-full border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  {exportHistory.length} {exportHistory.length === 1 ? "File" : "Files"}
                </span>
              </div>
              <p className="font-sans text-xs font-semibold text-gray-600 mt-0.5">
                Track and re-download your generated scholarly papers, matrices, and archives.
              </p>
            </div>
          </div>

          {exportHistory.length > 0 && (
            <button
              onClick={() => {
                setExportHistory([]);
                toast.success("Export history cleared", {
                  style: {
                    border: "3px solid #1E1E1E",
                    padding: "10px 14px",
                    background: "#FFFFFF",
                    boxShadow: "4px 4px 0px 0px #1E1E1E",
                    borderRadius: "14px",
                    fontWeight: "bold",
                  },
                });
              }}
              className="self-start sm:self-auto flex items-center gap-1.5 font-mono text-xs font-black text-tertiary-red bg-red-50 hover:bg-tertiary-red hover:text-white border-2.5 border-charcoal px-3.5 py-2 rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 transition-all cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Clear History
            </button>
          )}
        </div>

        {/* Filter / Search Bar if items exist */}
        {exportHistory.length > 0 && (
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-charcoal font-bold absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search history by filename or format..."
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              className="w-full bg-slate-50 border-3 border-charcoal rounded-2xl pl-10 pr-4 py-2.5 font-mono text-xs font-bold text-charcoal placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-blue shadow-[3px_3px_0px_0px_var(--charcoal)]"
            />
          </div>
        )}

        {/* History Items List */}
        {exportHistory.length === 0 ? (
          <div className="bg-amber-50/50 border-3 border-dashed border-charcoal/40 rounded-2xl p-8 text-center space-y-3">
            <Clock className="w-10 h-10 text-charcoal/60 mx-auto" />
            <p className="font-display font-black text-lg text-charcoal uppercase">No Export History Yet</p>
            <p className="font-sans text-xs text-gray-600 max-w-sm mx-auto font-semibold">
              Select any export format above to generate and automatically log your research output here.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {exportHistory
              .filter(
                (item) =>
                  item.filename.toLowerCase().includes(historySearch.toLowerCase()) ||
                  item.formatName.toLowerCase().includes(historySearch.toLowerCase())
              )
              .map((item) => {
                const isPdf = item.fileType === "pdf";
                const isZip = item.fileType === "zip";
                const isXlsx = item.fileType === "xlsx";
                const isDocx = item.fileType === "docx";
                const isPptx = item.fileType === "pptx";

                const badgeBg = isPdf
                  ? "bg-tertiary-red text-white"
                  : isZip
                  ? "bg-secondary-yellow text-charcoal"
                  : isXlsx
                  ? "bg-emerald-600 text-white"
                  : isDocx
                  ? "bg-primary-blue text-white"
                  : isPptx
                  ? "bg-amber-600 text-white"
                  : "bg-purple-600 text-white";

                return (
                  <div
                    key={item.id}
                    className="bg-white border-3 border-charcoal p-4.5 rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] hover:shadow-[6px_6px_0px_0px_var(--charcoal)] hover:-translate-y-0.5 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`p-2.5 border-2.5 border-charcoal rounded-xl shrink-0 font-mono text-xs font-black uppercase shadow-[2px_2px_0px_0px_var(--charcoal)] ${badgeBg}`}>
                        {isZip ? (
                          <FolderArchive className="w-5 h-5" />
                        ) : isPdf ? (
                          <FileText className="w-5 h-5" />
                        ) : isXlsx ? (
                          <FileSpreadsheet className="w-5 h-5" />
                        ) : isPptx ? (
                          <Presentation className="w-5 h-5" />
                        ) : (
                          <FileCheck className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-black text-sm text-charcoal truncate">{item.formatName}</span>
                          <span className="font-mono text-[10px] font-bold bg-slate-100 text-charcoal border-2 border-charcoal px-2 py-0.5 rounded-md shadow-[1px_1px_0px_0px_var(--charcoal)]">
                            {item.fileSize}
                          </span>
                        </div>
                        <p className="font-mono text-xs text-gray-600 font-semibold truncate max-w-md mt-0.5">{item.filename}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t-2 sm:border-t-0 border-slate-100 pt-3 sm:pt-0 shrink-0">
                      <div className="text-right">
                        <span className="font-mono text-[11px] text-gray-500 font-bold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-charcoal" /> {item.timestamp}
                        </span>
                        <span className="font-mono text-[10px] font-black text-emerald-700 block">
                          ✓ Downloaded
                        </span>
                      </div>

                      <button
                        onClick={() => handleRedownload(item)}
                        className="bg-slate-50 hover:bg-secondary-yellow text-charcoal font-mono font-black text-xs px-3.5 py-2 border-2.5 border-charcoal rounded-xl shadow-[3px_3px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer flex items-center gap-1.5 transition-all"
                        title="Download file again"
                      >
                        <FileDown className="w-4 h-4 text-primary-blue" />
                        <span className="hidden xs:inline uppercase text-[11px]">Re-download</span>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </section>

      {/* Trigger Export Modal with Visual Preview */}
      {selectedFormat && (
        <div className="fixed inset-0 bg-charcoal/65 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-4 border-charcoal p-6 md:p-8 rounded-3xl max-w-xl w-full shadow-[10px_10px_0px_0px_var(--charcoal)] space-y-5 my-8">
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b-3 border-charcoal pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-primary-blue text-white border-2 border-charcoal rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)]">
                  <Eye className="w-5 h-5" />
                </div>
                <h3 className="font-display font-black text-lg md:text-xl text-charcoal uppercase tracking-tight">
                  Export Preview: {selectedFormat}
                </h3>
              </div>
              <button
                onClick={() => setSelectedFormat(null)}
                className="p-1.5 bg-slate-100 hover:bg-tertiary-red hover:text-white border-2 border-charcoal rounded-xl font-mono font-black text-xs transition-colors shadow-[2px_2px_0px_0px_var(--charcoal)] active:translate-y-0.5 cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Interactive Real-Time Document Mini-Preview */}
            <div className="space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2 text-[10px] font-mono font-bold uppercase text-gray-700">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-charcoal">Interactive Mini-Preview</span>
                  <span className="text-primary-blue bg-blue-50 px-2 py-0.5 border-1.5 border-primary-blue rounded font-black shadow-[1px_1px_0px_0px_var(--charcoal)]">
                    {previewStyle.toUpperCase()} Style • {dpi} DPI
                  </span>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border-2 border-charcoal">
                  <button
                    type="button"
                    onClick={() => setShowStructureTree(false)}
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold cursor-pointer transition-colors ${
                      !showStructureTree ? "bg-primary-blue text-white shadow-[1px_1px_0px_0px_var(--charcoal)]" : "text-gray-600 hover:text-charcoal"
                    }`}
                  >
                    Rendered Page
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowStructureTree(true)}
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold cursor-pointer transition-colors ${
                      showStructureTree ? "bg-primary-blue text-white shadow-[1px_1px_0px_0px_var(--charcoal)]" : "text-gray-600 hover:text-charcoal"
                    }`}
                  >
                    Outline Structure
                  </button>
                </div>
              </div>

              {/* Format Controls Bar (Style, Cover & TOC Toggles) */}
              <div className="bg-slate-50 border-2.5 border-charcoal rounded-xl p-2.5 space-y-2 shadow-[2px_2px_0px_0px_var(--charcoal)]">
                <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                  {/* Style Select */}
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-extrabold text-gray-500 uppercase">Citation Style:</span>
                    <div className="flex items-center gap-1">
                      {(["apa", "ieee", "modern"] as const).map((styleKey) => (
                        <button
                          key={styleKey}
                          type="button"
                          onClick={() => setPreviewStyle(styleKey)}
                          className={`px-2 py-0.5 text-[10px] font-mono font-black uppercase rounded border border-charcoal cursor-pointer transition-colors ${
                            previewStyle === styleKey
                              ? "bg-secondary-yellow text-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)]"
                              : "bg-white hover:bg-slate-100 text-gray-700"
                          }`}
                        >
                          {styleKey}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Section Checkboxes */}
                  <div className="flex items-center gap-3 font-mono text-[10px] font-bold text-charcoal">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeCoverPage}
                        onChange={(e) => setIncludeCoverPage(e.target.checked)}
                        className="accent-primary-blue rounded cursor-pointer"
                      />
                      <span>Cover Page</span>
                    </label>

                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeTableOfContents}
                        onChange={(e) => setIncludeTableOfContents(e.target.checked)}
                        className="accent-primary-blue rounded cursor-pointer"
                      />
                      <span>Table of Contents</span>
                    </label>
                  </div>
                </div>

                {/* Page Navigation Tabs */}
                {!showStructureTree && (
                  <div className="flex items-center gap-1 border-t border-charcoal/20 pt-2 overflow-x-auto pb-0.5">
                    <span className="font-mono text-[10px] font-bold text-gray-500 uppercase mr-1 shrink-0">Section Preview:</span>
                    {includeCoverPage && (
                      <button
                        type="button"
                        onClick={() => setActivePreviewTab("cover")}
                        className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg border border-charcoal cursor-pointer shrink-0 transition-all ${
                          activePreviewTab === "cover"
                            ? "bg-amber-300 text-charcoal font-black shadow-[1px_1px_0px_0px_var(--charcoal)]"
                            : "bg-white hover:bg-slate-100 text-gray-700"
                        }`}
                      >
                        1. Cover Page
                      </button>
                    )}
                    {includeTableOfContents && (
                      <button
                        type="button"
                        onClick={() => setActivePreviewTab("toc")}
                        className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg border border-charcoal cursor-pointer shrink-0 transition-all ${
                          activePreviewTab === "toc"
                            ? "bg-amber-300 text-charcoal font-black shadow-[1px_1px_0px_0px_var(--charcoal)]"
                            : "bg-white hover:bg-slate-100 text-gray-700"
                        }`}
                      >
                        2. Contents (TOC)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActivePreviewTab("body")}
                      className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg border border-charcoal cursor-pointer shrink-0 transition-all ${
                        activePreviewTab === "body"
                          ? "bg-amber-300 text-charcoal font-black shadow-[1px_1px_0px_0px_var(--charcoal)]"
                          : "bg-white hover:bg-slate-100 text-gray-700"
                      }`}
                    >
                      3. Body & Synthesis
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePreviewTab("references")}
                      className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg border border-charcoal cursor-pointer shrink-0 transition-all ${
                        activePreviewTab === "references"
                          ? "bg-amber-300 text-charcoal font-black shadow-[1px_1px_0px_0px_var(--charcoal)]"
                          : "bg-white hover:bg-slate-100 text-gray-700"
                      }`}
                    >
                      4. References
                    </button>
                  </div>
                )}
              </div>

              {/* Dynamic Rendered Page Box or Outline Structure Tree */}
              <div className="bg-slate-200 border-3 border-charcoal rounded-2xl p-4 shadow-[4px_4px_0px_0px_var(--charcoal)] min-h-[220px] max-h-[300px] overflow-y-auto relative">
                {showStructureTree ? (
                  /* Document Structure Outline View */
                  <div className="bg-white border-2 border-charcoal p-4 rounded-xl shadow-[2px_2px_0px_0px_var(--charcoal)] font-mono text-xs space-y-2 text-charcoal">
                    <div className="flex items-center justify-between pb-2 border-b-2 border-charcoal/20">
                      <span className="font-black text-primary-blue uppercase text-[11px] flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" /> Document Structure Map
                      </span>
                      <span className="bg-slate-100 text-charcoal px-2 py-0.5 rounded border border-charcoal text-[9px] font-extrabold">
                        {includeCoverPage ? 1 : 0} Cover + {includeTableOfContents ? 1 : 0} TOC + 10 Body Pages
                      </span>
                    </div>

                    <div className="space-y-2 pt-1 text-[11px]">
                      {includeCoverPage && (
                        <div className="p-2 bg-amber-50 border border-amber-300 rounded-lg flex items-center justify-between">
                          <span className="font-bold flex items-center gap-1.5">
                            📄 1.0 Title & Author Cover Page
                          </span>
                          <span className="text-[9px] text-amber-800 font-black">PAGE 1</span>
                        </div>
                      )}

                      {includeTableOfContents && (
                        <div className="p-2 bg-sky-50 border border-sky-300 rounded-lg flex items-center justify-between">
                          <span className="font-bold flex items-center gap-1.5">
                            📋 2.0 Table of Contents & Executive Summary
                          </span>
                          <span className="text-[9px] text-sky-800 font-black">PAGE 2</span>
                        </div>
                      )}

                      <div className="p-2 bg-slate-50 border border-charcoal/30 rounded-lg space-y-1">
                        <div className="flex items-center justify-between font-bold text-charcoal">
                          <span>📝 3.0 Section 1: Introduction & Literature Review</span>
                          <span className="text-[9px] text-gray-500 font-bold">PAGES 3-5</span>
                        </div>
                        <ul className="pl-6 list-disc text-[10px] text-gray-600 space-y-0.5">
                          <li>1.1 Background & Problem Statement</li>
                          <li>1.2 Synthesis Matrix (12 Primary Sources)</li>
                          <li>1.3 Research Hypotheses & Variables</li>
                        </ul>
                      </div>

                      <div className="p-2 bg-slate-50 border border-charcoal/30 rounded-lg space-y-1">
                        <div className="flex items-center justify-between font-bold text-charcoal">
                          <span>📊 4.0 Section 2: Data Correlation & Evidence</span>
                          <span className="text-[9px] text-gray-500 font-bold">PAGES 6-9</span>
                        </div>
                        <ul className="pl-6 list-disc text-[10px] text-gray-600 space-y-0.5">
                          <li>2.1 Empirical Results & Statistical Significance</li>
                          <li>2.2 High-Resolution Data Charts (3 Figures)</li>
                        </ul>
                      </div>

                      <div className="p-2 bg-purple-50 border border-purple-300 rounded-lg flex items-center justify-between">
                        <span className="font-bold flex items-center gap-1.5">
                          📚 5.0 References & Master Bibliography (42 APA Sources)
                        </span>
                        <span className="text-[9px] text-purple-900 font-black">PAGES 10-12</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Rendered Page Preview Simulation */
                  <div className="bg-white border-2.5 border-charcoal p-5 rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,0.8)] min-h-[200px] flex flex-col justify-between text-charcoal font-sans relative">
                    {/* Corner Page Badge */}
                    <div className="absolute top-3 right-3 font-mono text-[9px] font-black bg-slate-100 border border-charcoal px-2 py-0.5 rounded shadow-[1px_1px_0px_0px_var(--charcoal)]">
                      {selectedFormat.includes("Word") ? "DOCX Preview" : "PDF Preview"}
                    </div>

                    {/* COVER PAGE VIEW */}
                    {activePreviewTab === "cover" && includeCoverPage && (
                      <div className="space-y-3 my-auto text-center py-2">
                        <div className="inline-block bg-primary-blue text-white px-2.5 py-0.5 font-mono text-[9px] font-black uppercase rounded border border-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)]">
                          {previewStyle === "apa" ? "APA 7th Edition" : previewStyle === "ieee" ? "IEEE Standard" : "Modern Executive"}
                        </div>
                        <h4 className="font-display font-black text-base text-charcoal leading-snug px-4">
                          The Future of Neural-Aided Education: Scaffolding Theory & Adaptive AI
                        </h4>
                        <div className="font-mono text-[10px] text-gray-600 font-bold space-y-0.5">
                          <p>Ollie Research Scholar Group</p>
                          <p className="text-gray-400">Department of Artificial Intelligence & Cognitive Science</p>
                          <p className="text-[9px] text-primary-blue pt-1">Published via Ollie Research Workspace</p>
                        </div>
                      </div>
                    )}

                    {/* TABLE OF CONTENTS VIEW */}
                    {activePreviewTab === "toc" && includeTableOfContents && (
                      <div className="space-y-2 font-mono text-[10px]">
                        <div className="flex justify-between items-center border-b border-charcoal/30 pb-1">
                          <span className="font-black uppercase text-xs text-charcoal">Table of Contents</span>
                          <span className="text-[9px] text-gray-500 font-bold">Auto-generated</span>
                        </div>
                        <div className="space-y-1.5 pt-1">
                          <div className="flex justify-between items-baseline border-b border-dotted border-gray-300 pb-0.5">
                            <span className="font-bold text-charcoal">1. Executive Overview & Abstract</span>
                            <span className="font-black">Page 3</span>
                          </div>
                          <div className="flex justify-between items-baseline border-b border-dotted border-gray-300 pb-0.5">
                            <span className="font-bold text-charcoal">2. Synthesis Matrix & Primary Literature</span>
                            <span className="font-black">Page 5</span>
                          </div>
                          <div className="flex justify-between items-baseline border-b border-dotted border-gray-300 pb-0.5">
                            <span className="font-bold text-charcoal">3. Data Correlation & Statistical Analysis</span>
                            <span className="font-black">Page 8</span>
                          </div>
                          <div className="flex justify-between items-baseline border-b border-dotted border-gray-300 pb-0.5">
                            <span className="font-bold text-charcoal">4. Master References & Citations</span>
                            <span className="font-black">Page 11</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* BODY & SYNTHESIS VIEW */}
                    {activePreviewTab === "body" && (
                      <div className="space-y-2 font-sans text-xs">
                        <div className="flex justify-between items-center font-mono text-[9px] border-b border-charcoal/20 pb-1">
                          <span className="font-black text-primary-blue uppercase">1. Literature Review & Synthesis</span>
                          <span className="text-gray-500 font-bold">Page 3</span>
                        </div>
                        <p className="font-semibold text-charcoal text-[11px] leading-relaxed">
                          Automated Socratic scaffolding significantly enhances knowledge retention in adaptive learning environments{" "}
                          <span className="bg-amber-100 text-amber-900 px-1 py-0.2 rounded font-mono font-bold text-[9px] border border-amber-300">
                            (Aris et al., 2024, p. 142)
                          </span>.
                          Cross-analysis across 12 empirical trials demonstrates a 24% velocity gain when AI-driven feedback loops are integrated into daily study sessions.
                        </p>
                        <div className="bg-slate-50 border border-charcoal/30 p-2 rounded-lg font-mono text-[10px] space-y-1">
                          <span className="font-black text-gray-700 uppercase block text-[9px]">Table 1.1: Empirical Variance</span>
                          <div className="grid grid-cols-3 text-[9px] font-bold text-center bg-slate-200 p-1 rounded">
                            <span>Trial</span>
                            <span>Cohort</span>
                            <span>p-Value</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* REFERENCES VIEW */}
                    {activePreviewTab === "references" && (
                      <div className="space-y-2 font-mono text-[10px]">
                        <div className="flex justify-between items-center border-b border-charcoal/20 pb-1">
                          <span className="font-black uppercase text-xs text-charcoal">References ({previewStyle.toUpperCase()})</span>
                          <span className="text-[9px] text-gray-500 font-bold">42 Sources</span>
                        </div>
                        <div className="space-y-2 text-[9.5px] text-gray-800 leading-snug">
                          <p className="pl-4 -indent-4">
                            Aris, J., & Chen, L. (2024). <em>Neural-aided learning models in higher education</em>. Journal of Educational Technology, 18(2), 114–130. https://doi.org/10.1016/j.jedtech.2024
                          </p>
                          <p className="pl-4 -indent-4">
                            Socratic AI Group. (2023). <em>Adaptive feedback loops for long-term retention</em>. Cognition & AI Review, 45(1), 88–102.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Page Footer Simulation */}
                    <div className="pt-2 mt-2 border-t border-charcoal/15 flex justify-between items-center font-mono text-[9px] text-gray-400 font-bold">
                      <span>Ollie Academic Export • {selectedFormat}</span>
                      <span>Page {activePreviewTab === "cover" ? 1 : activePreviewTab === "toc" ? 2 : activePreviewTab === "body" ? 3 : 11} of 12</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Content Summary Cards */}
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="bg-slate-50 border-3 border-charcoal p-3 rounded-2xl shadow-[3px_3px_0px_0px_var(--charcoal)]">
                <span className="text-[10px] text-gray-500 font-black uppercase block">Citations Included</span>
                <span className="font-display font-black text-sm text-charcoal">42 Sources</span>
              </div>
              <div className="bg-slate-50 border-3 border-charcoal p-3 rounded-2xl shadow-[3px_3px_0px_0px_var(--charcoal)]">
                <span className="text-[10px] text-gray-500 font-black uppercase block">Est. File Size</span>
                <span className="font-display font-black text-sm text-primary-blue">
                  {selectedFormat.includes("PDF") ? "3.8 MB" : selectedFormat.includes("PPTX") ? "8.5 MB" : "2.4 MB"}
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-secondary-yellow/30 border-3 border-charcoal rounded-2xl text-charcoal text-xs font-bold shadow-[3px_3px_0px_0px_var(--charcoal)]">
              ✨ Ollie automatically verifies citations, formats mathematical formulas, and renders high-res vector graphics.
            </div>

            {/* Visual Animated Progress Bar during export generation */}
            {isExporting && (
              <div className="bg-blue-50/90 border-3 border-charcoal p-4 rounded-2xl shadow-[4px_4px_0px_0px_var(--charcoal)] space-y-2.5 animate-fadeIn">
                <div className="flex items-center justify-between text-xs font-mono font-black text-charcoal">
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary-blue stroke-[3]" />
                    {exportProgress < 30
                      ? "Parsing document layout & vector assets..."
                      : exportProgress < 70
                      ? `Compiling ${selectedFormat} file stream...`
                      : "Generating final archive link..."}
                  </span>
                  <span className="bg-secondary-yellow text-charcoal border-2 border-charcoal px-2.5 py-0.5 rounded-md font-mono text-xs font-black shadow-[1.5px_1.5px_0px_0px_var(--charcoal)]">
                    {exportProgress}%
                  </span>
                </div>

                <div className="w-full bg-slate-200 border-2.5 border-charcoal rounded-xl h-7 p-0.5 overflow-hidden relative shadow-[inner_0px_2px_4px_rgba(0,0,0,0.1)]">
                  <div
                    className="h-full bg-primary-blue stripe-animate rounded-lg transition-all duration-75 border-r-2 border-charcoal"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setSelectedFormat(null)}
                className="flex-1 bg-white border-3 border-charcoal py-3 font-mono font-black uppercase text-xs rounded-2xl shadow-[3px_3px_0px_0px_var(--charcoal)] hover:bg-slate-100 active:translate-y-0.5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmExport}
                disabled={isExporting}
                className="flex-1 bg-primary-blue text-white border-3 border-charcoal py-3 font-mono font-black uppercase text-xs rounded-2xl shadow-[3px_3px_0px_0px_var(--charcoal)] hover:bg-blue-600 active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                {isExporting ? "Compiling..." : "Generate & Download"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
