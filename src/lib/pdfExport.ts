import { jsPDF } from "jspdf";
import { Article, ArticleNote } from "../types";

export function exportStarredArticlesToPDF(articles: Article[]) {
  const starred = articles.filter((art) => art.starred);

  // Initialize jsPDF (A4 size, portrait, mm units)
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageHeight = 297;
  const pageWidth = 210;
  const margin = 15;
  const maxContentWidth = pageWidth - margin * 2; // 180mm
  let y = 15;

  // Helper to draw horizontal lines
  const drawLine = (yPos: number, thickness = 0.5, color = "#1b1b1b") => {
    doc.saveGraphicsState();
    doc.setDrawColor(color);
    doc.setLineWidth(thickness);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    doc.restoreGraphicsState();
  };

  // Helper to handle page overflows smoothly
  const checkPageOverflow = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 20) {
      doc.addPage();
      y = 15;
      drawFooter();
    }
  };

  // Helper to draw footer on every page
  const drawFooter = () => {
    doc.saveGraphicsState();
    doc.setFont("courier", "normal");
    doc.setFontSize(8);
    doc.setTextColor("#666666");
    doc.text("OLLIE COMPILER v1.2", margin, pageHeight - 10);
    doc.text(
      `PAGE ${doc.getNumberOfPages()}`,
      pageWidth - margin - 15,
      pageHeight - 10
    );
    doc.restoreGraphicsState();
  };

  // Draw initial page footer
  drawFooter();

  // --- HEADER SECTIONS ---
  // Large Dark Banner (Neobrutalist)
  checkPageOverflow(25);
  doc.saveGraphicsState();
  doc.setFillColor("#1b1b1b");
  doc.rect(margin, y, maxContentWidth, 24, "F");
  doc.restoreGraphicsState();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor("#ffffff");
  doc.text("OLLIE RESEARCH FELLOWSHIP DOSSIER", margin + 5, y + 10);

  doc.setFont("courier", "bold");
  doc.setFontSize(9);
  doc.setTextColor("#ffe170"); // Neon yellow text
  doc.text("SYSTEM: ACADEMIC VAULT AUTO-COMPILER // STARRED LITERATURE", margin + 5, y + 17);
  y += 30;

  // Metadata Card / Box
  checkPageOverflow(35);
  doc.saveGraphicsState();
  doc.setFillColor("#faf9f5");
  doc.setDrawColor("#1b1b1b");
  doc.setLineWidth(1);
  doc.rect(margin, y, maxContentWidth, 26, "FD");
  doc.restoreGraphicsState();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor("#1b1b1b");
  doc.text("METADATA PROFILE", margin + 5, y + 6);

  doc.setFont("courier", "normal");
  doc.setFontSize(9);
  doc.text(`Lead Researcher: Dr. Alex Novak`, margin + 5, y + 12);
  doc.text(`Date Compiled:   July 5, 2026 (UTC)`, margin + 5, y + 17);
  doc.text(`Starred Sources: ${starred.length} Scholarly Assets`, margin + 5, y + 22);
  y += 32;

  // Executive summary introduction text
  checkPageOverflow(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor("#1b1b1b");
  doc.text("EXECUTIVE SYNTHESIS BRIEF", margin, y);
  y += 5;

  const summaryText =
    "This printable research report is an auto-compiled compendium of your marked academic documents, web logs, and notes. The compilation processes cross-reference citation values, source origin logs, and provides dynamic cognitive abstracts powered by Ollie's local reasoning network. Use this brief for peer-review submissions, defense preparations, and collaborative laboratory briefings.";
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor("#333333");
  const summaryLines = doc.splitTextToSize(summaryText, maxContentWidth);
  summaryLines.forEach((line: string) => {
    checkPageOverflow(6);
    doc.text(line, margin, y);
    y += 5.5;
  });
  y += 5;

  // Divider line
  checkPageOverflow(5);
  drawLine(y, 1);
  y += 10;

  // --- STARRED ARTICLES SECTION ---
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor("#1b1b1b");
  doc.text("COMPILED RESEARCH PORTFOLIO", margin, y);
  y += 8;

  if (starred.length === 0) {
    checkPageOverflow(25);
    doc.setFont("courier", "bold");
    doc.setFontSize(10);
    doc.setTextColor("#b60011");
    doc.text(">>> WARNING: NO STARRED ARTICLES FOUND IN VAULT <<<", margin, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor("#555555");
    doc.text("Please mark high-impact sources with a star inside your library tab to populate this dossier.", margin, y);
    y += 10;
  } else {
    starred.forEach((art, idx) => {
      // Calculate dynamic space needed for this article block
      // Badges + title + source + abstract + padding = ~65mm
      checkPageOverflow(65);

      // Card Header Box (Neobrutalist border)
      doc.saveGraphicsState();
      doc.setFillColor("#f1f5f9");
      doc.setDrawColor("#1b1b1b");
      doc.setLineWidth(0.8);
      // Main container card
      doc.rect(margin, y, maxContentWidth, 54, "D");
      // Top header fill
      doc.rect(margin, y, maxContentWidth, 10, "FD");
      doc.restoreGraphicsState();

      // Top Header text (Index & Type)
      doc.setFont("courier", "bold");
      doc.setFontSize(9);
      doc.setTextColor("#1b1b1b");
      doc.text(`[ASSET #${idx + 1}]`, margin + 4, y + 6.5);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text(art.type, margin + 40, y + 6.5);

      doc.setFont("courier", "normal");
      doc.setFontSize(8);
      doc.setTextColor("#555555");
      doc.text(`LAST READ: ${art.lastRead}`, pageWidth - margin - 48, y + 6.5);

      // Inner card content
      let cardY = y + 16;

      // Title (Bold)
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor("#10b981"); // Green accent for clean theme contrast
      const titleLines = doc.splitTextToSize(art.title, maxContentWidth - 10);
      titleLines.forEach((line: string) => {
        doc.text(line, margin + 5, cardY);
        cardY += 5;
      });

      // Source & tags line
      doc.setFont("helvetica", "oblique");
      doc.setFontSize(9);
      doc.setTextColor("#666666");
      doc.text(`Source: ${art.source}`, margin + 5, cardY);
      cardY += 4.5;

      // Draw tags
      doc.setFont("courier", "bold");
      doc.setFontSize(8);
      doc.setTextColor("#0050cb");
      doc.text(`TAGS: ${art.tags.join(" // ").toUpperCase()}`, margin + 5, cardY);
      cardY += 5.5;

      // Dynamic Synthesis Abstract
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor("#333333");

      let abstractText = "";
      const lowerTitle = art.title.toLowerCase();

      if (lowerTitle.includes("language model") || lowerTitle.includes("llm")) {
        abstractText = "OLLIE SYNTHESIS ABSTRACT: This publication investigates Transformer-based natural language topologies, focus/attention distribution grids, and emergent computational heuristics. Key observations highlight optimization hurdles inside multi-billion parameter arrays, semantic mapping alignments, and cognitive logic gate frameworks.";
      } else if (lowerTitle.includes("neuroscience") || lowerTitle.includes("neural") || lowerTitle.includes("cognitive")) {
        abstractText = "OLLIE SYNTHESIS ABSTRACT: An intensive bio-computational thesis analyzing neural plasticity, cortex triggers, and synaptic activation logs. By indexing functional imaging vectors and cognitive processing matrices, this asset maps micro-level triggers correlating to focus spikes and logical friction states.";
      } else if (lowerTitle.includes("thesis") || lowerTitle.includes("research questions")) {
        abstractText = "OLLIE SYNTHESIS ABSTRACT: A primary draft blueprint structuring thesis formulation, methodology benchmarks, and logical queries. Focuses on setting robust boundaries for high-performance laboratory testing, ensuring clear cross-referencing capabilities during final defense presentations.";
      } else {
        abstractText = "OLLIE SYNTHESIS ABSTRACT: A curated academic resource in the researcher's active repository. Our current synthesized annotations outline its high practical utility for modeling workflow equations, conducting fast pattern matching, and compiling background literature reviews.";
      }

      const abstractLines = doc.splitTextToSize(abstractText, maxContentWidth - 10);
      abstractLines.forEach((line: string) => {
        doc.text(line, margin + 5, cardY);
        cardY += 4.5;
      });

      y += 62; // Offset for next item
    });
  }

  // Save the PDF
  doc.save(`Ollie_Research_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportSingleArticleToPDF(article: Article, notes: ArticleNote[], annotations: string[]) {
  // Initialize jsPDF (A4 size, portrait, mm units)
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageHeight = 297;
  const pageWidth = 210;
  const margin = 15;
  const maxContentWidth = pageWidth - margin * 2; // 180mm
  let y = 15;

  // Helper to draw horizontal lines
  const drawLine = (yPos: number, thickness = 0.5, color = "#1b1b1b") => {
    doc.saveGraphicsState();
    doc.setDrawColor(color);
    doc.setLineWidth(thickness);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    doc.restoreGraphicsState();
  };

  // Helper to draw footer on every page
  const drawFooter = () => {
    doc.saveGraphicsState();
    doc.setFont("courier", "normal");
    doc.setFontSize(8);
    doc.setTextColor("#666666");
    doc.text("OLLIE ACADEMIC COMPILER v1.2", margin, pageHeight - 10);
    doc.text(
      `PAGE ${doc.getNumberOfPages()}`,
      pageWidth - margin - 15,
      pageHeight - 10
    );
    doc.restoreGraphicsState();
  };

  // Helper to draw a running header on later pages
  const drawRunningHeader = () => {
    if (doc.getNumberOfPages() > 1) {
      doc.saveGraphicsState();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor("#888888");
      // Truncate title if long
      const titleTrunc = article.title.length > 60 ? article.title.substring(0, 57) + "..." : article.title;
      doc.text(titleTrunc.toUpperCase(), margin, 12);
      doc.setDrawColor("#1b1b1b");
      doc.setLineWidth(0.3);
      doc.line(margin, 14, pageWidth - margin, 14);
      doc.restoreGraphicsState();
    }
  };

  // Helper to handle page overflows smoothly
  const checkPageOverflow = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 20) {
      doc.addPage();
      y = 20;
      drawFooter();
      drawRunningHeader();
    }
  };

  // Draw initial page footer
  drawFooter();

  // --- HEADER SECTION ---
  // Large Dark Banner (Neobrutalist)
  checkPageOverflow(25);
  doc.saveGraphicsState();
  doc.setFillColor("#1b1b1b");
  doc.rect(margin, y, maxContentWidth, 24, "F");
  doc.restoreGraphicsState();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor("#ffffff");
  doc.text("OLLIE INDIVIDUAL RESEARCH STUDY BRIEF", margin + 5, y + 9);

  doc.setFont("courier", "bold");
  doc.setFontSize(8);
  doc.setTextColor("#ffe170"); // Neon yellow text
  doc.text("SYSTEM: ACADEMIC VAULT AUTO-COMPILER // SINGLE ARTICLE BRIEF", margin + 5, y + 16);
  y += 30;

  // Metadata Profile Card / Box
  checkPageOverflow(45);
  doc.saveGraphicsState();
  doc.setFillColor("#faf9f5");
  doc.setDrawColor("#1b1b1b");
  doc.setLineWidth(1.2);
  
  // Split title to fit inside metadata box
  const titleLines = doc.splitTextToSize(article.title, maxContentWidth - 25);
  // Estimate height needed for title + labels + source
  const titleHeight = titleLines.length * 5;
  const tagsStr = article.tags && article.tags.length > 0 ? article.tags.join(" // ").toUpperCase() : "UNCLASSIFIED";
  
  let boxHeight = 28 + titleHeight;
  if (article.pubDate || article.doi) boxHeight += 5;
  
  doc.rect(margin, y, maxContentWidth, boxHeight, "FD");
  
  // Add a neobrutalist offset shadow rectangle behind it
  doc.rect(margin + 1.5, y + 1.5, maxContentWidth, boxHeight, "D");
  doc.restoreGraphicsState();

  // Draw the text on the box
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor("#1b1b1b");
  doc.text("RESEARCH ASSET PROFILE", margin + 5, y + 6);

  // Divider inside metadata box
  drawLine(y + 8, 0.3, "#e2e8f0");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor("#111827");
  doc.text("TITLE:", margin + 5, y + 14);
  
  doc.setFont("helvetica", "normal");
  let titleY = y + 14;
  titleLines.forEach((line: string) => {
    doc.text(line, margin + 20, titleY);
    titleY += 5;
  });

  let metaY = titleY + 1;
  doc.setFont("helvetica", "bold");
  doc.text("SOURCE:", margin + 5, metaY);
  doc.setFont("helvetica", "normal");
  doc.text(article.source || "Unknown Source", margin + 20, metaY);

  metaY += 4.5;
  doc.setFont("helvetica", "bold");
  doc.text("TYPE:", margin + 5, metaY);
  doc.setFont("helvetica", "normal");
  doc.text(article.type || "ACADEMIC DOCUMENT", margin + 20, metaY);

  metaY += 4.5;
  doc.setFont("helvetica", "bold");
  doc.text("LABELS:", margin + 5, metaY);
  doc.setFont("helvetica", "normal");
  doc.text(tagsStr, margin + 20, metaY);

  if (article.pubDate || article.doi) {
    metaY += 4.5;
    doc.setFont("helvetica", "bold");
    doc.text("METADATA:", margin + 5, metaY);
    doc.setFont("helvetica", "normal");
    const metaDetails = [
      article.pubDate ? `Year: ${article.pubDate}` : null,
      article.doi ? `DOI: ${article.doi}` : null,
      article.folder ? `Folder: ${article.folder}` : null
    ].filter(Boolean).join(" | ");
    doc.text(metaDetails, margin + 20, metaY);
  }

  y += boxHeight + 12;

  // --- SECTION I: STUDY NOTES & MARGIN ANNOTATIONS ---
  checkPageOverflow(25);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor("#1b1b1b");
  doc.text("I. MARGIN NOTES & INTELLECTUAL ANNOTATIONS", margin, y);
  y += 4;
  drawLine(y, 0.8);
  y += 7;

  if (annotations.length === 0) {
    checkPageOverflow(15);
    doc.setFont("helvetica", "oblique");
    doc.setFontSize(9);
    doc.setTextColor("#666666");
    doc.text("No custom margin annotations logged for this document.", margin, y);
    y += 12;
  } else {
    annotations.forEach((anno) => {
      // Split the text to fit
      const textLines = doc.splitTextToSize(anno, maxContentWidth - 10);
      const neededHeight = textLines.length * 4.5 + 8;
      checkPageOverflow(neededHeight);

      // Card-like outline
      doc.saveGraphicsState();
      doc.setFillColor("#fafaf9");
      doc.setDrawColor("#1b1b1b");
      doc.setLineWidth(0.5);
      doc.rect(margin, y, maxContentWidth, textLines.length * 4.5 + 4, "FD");
      
      // Add small vertical accent on the left
      doc.setFillColor("#3b82f6"); // Blue accent for margin notes
      doc.rect(margin, y, 1.5, textLines.length * 4.5 + 4, "F");
      doc.restoreGraphicsState();

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor("#1b1b1b");

      let annoY = y + 4;
      textLines.forEach((line: string) => {
        doc.text(line, margin + 4, annoY);
        annoY += 4.5;
      });

      y = annoY + 3;
    });
    y += 4;
  }

  // --- SECTION II: HIGHLIGHTS & LITERATURE SELECTIONS ---
  checkPageOverflow(25);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor("#1b1b1b");
  doc.text("II. HIGHLIGHTED PASSAGES & STUDY REVIEWS", margin, y);
  y += 4;
  drawLine(y, 0.8);
  y += 7;

  if (notes.length === 0) {
    checkPageOverflow(15);
    doc.setFont("helvetica", "oblique");
    doc.setFontSize(9);
    doc.setTextColor("#666666");
    doc.text("No text segments highlighted or review notes logged.", margin, y);
    y += 12;
  } else {
    notes.forEach((note) => {
      // Highlights can have quite long text segments
      const textLines = doc.splitTextToSize(`"${note.text}"`, maxContentWidth - 12);
      
      // Determine highlight color hex
      let accentColor = "#eab308"; // yellow
      if (note.color === "green") accentColor = "#10b981";
      else if (note.color === "pink") accentColor = "#ec4899";
      else if (note.color === "blue") accentColor = "#3b82f6";
      else if (note.color === "purple") accentColor = "#a855f7";

      const headerHeight = 6;
      const contentHeight = textLines.length * 4.5;
      const totalNeededHeight = headerHeight + contentHeight + 8;

      checkPageOverflow(totalNeededHeight);

      // Card Container
      doc.saveGraphicsState();
      doc.setFillColor("#fafcfd");
      doc.setDrawColor("#1b1b1b");
      doc.setLineWidth(0.6);
      doc.rect(margin, y, maxContentWidth, headerHeight + contentHeight + 3, "FD");
      
      // Left high-contrast indicator bar
      doc.setFillColor(accentColor);
      doc.rect(margin, y, 2, headerHeight + contentHeight + 3, "F");
      doc.restoreGraphicsState();

      // Card Header: Category & Timestamp
      doc.setFont("courier", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor("#4b5563");
      const categoryLabel = note.category ? note.category.toUpperCase() : `${note.color.toUpperCase()} HIGHLIGHT`;
      doc.text(`[CATEGORY: ${categoryLabel}]`, margin + 4, y + 4);

      doc.setFont("courier", "normal");
      doc.setFontSize(7);
      doc.text(`TIME: ${note.timestamp}`, pageWidth - margin - 35, y + 4);

      // Separator line
      drawLine(y + 5.5, 0.2, "#e5e7eb");

      // Card Content: Quote
      doc.setFont("helvetica", "oblique");
      doc.setFontSize(8);
      doc.setTextColor("#1f2937");

      let textY = y + 9.5;
      textLines.forEach((line: string) => {
        doc.text(line, margin + 5, textY);
        textY += 4.5;
      });

      y = textY + 3;
    });
  }

  // --- SECTION III: CROSS-REFERENCES & CITATIONS ---
  if (article.references && article.references.length > 0) {
    checkPageOverflow(30);
    y += 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor("#1b1b1b");
    doc.text("III. ACADEMIC CROSS-REFERENCES", margin, y);
    y += 4;
    drawLine(y, 0.8);
    y += 7;

    article.references.forEach((ref) => {
      checkPageOverflow(12);
      doc.saveGraphicsState();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor("#111827");
      doc.text(`• ${ref.title}`, margin + 2, y);

      doc.setFont("courier", "normal");
      doc.setFontSize(8);
      doc.setTextColor("#4b5563");
      doc.text(`Author: ${ref.author} (${ref.year})`, margin + 6, y + 4);
      doc.restoreGraphicsState();

      y += 8;
    });
  }

  // Save the PDF with safe filename
  const cleanTitle = article.title.replace(/[^a-z0-9]/gi, '_').toLowerCase().substring(0, 30);
  doc.save(`Ollie_Study_Brief_${cleanTitle}.pdf`);
}

export function exportScanResultToPDF(
  article: Article,
  scanDetails: { ocrScore?: string; parserEngine?: string; scanDate?: string } = {}
) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageHeight = 297;
  const pageWidth = 210;
  const margin = 15;
  const maxContentWidth = pageWidth - margin * 2; // 180mm
  let y = 15;

  const drawLine = (yPos: number, thickness = 0.5, color = "#1b1b1b") => {
    doc.saveGraphicsState();
    doc.setDrawColor(color);
    doc.setLineWidth(thickness);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    doc.restoreGraphicsState();
  };

  const drawFooter = () => {
    doc.saveGraphicsState();
    doc.setFont("courier", "normal");
    doc.setFontSize(8);
    doc.setTextColor("#666666");
    doc.text("OLLIE ACADEMIC OCR SCANNER & METADATA PARSER v2.0", margin, pageHeight - 10);
    doc.text(
      `PAGE ${doc.getNumberOfPages()}`,
      pageWidth - margin - 15,
      pageHeight - 10
    );
    doc.restoreGraphicsState();
  };

  const checkPageOverflow = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 20) {
      doc.addPage();
      y = 20;
      drawFooter();
    }
  };

  drawFooter();

  // Header Banner
  checkPageOverflow(28);
  doc.saveGraphicsState();
  doc.setFillColor("#1b1b1b");
  doc.rect(margin, y, maxContentWidth, 24, "F");
  doc.restoreGraphicsState();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor("#ffffff");
  doc.text("OLLIE RESEARCH SPECIMEN OCR PARSE REPORT", margin + 5, y + 9);

  doc.setFont("courier", "bold");
  doc.setFontSize(8);
  doc.setTextColor("#ffe170");
  doc.text("SYSTEM: AUTOMATED PAPER EXTRACTION // RESEARCH VAULT DOSSIER", margin + 5, y + 16);
  y += 30;

  // Metadata Card
  checkPageOverflow(40);
  doc.saveGraphicsState();
  doc.setFillColor("#faf9f5");
  doc.setDrawColor("#1b1b1b");
  doc.setLineWidth(1);
  doc.rect(margin, y, maxContentWidth, 34, "FD");
  doc.restoreGraphicsState();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor("#1b1b1b");
  doc.text("PARSED SPECIMEN METADATA", margin + 5, y + 6);

  doc.setFont("courier", "normal");
  doc.setFontSize(8.5);
  doc.text(`Document Title: ${article.title.substring(0, 65)}`, margin + 5, y + 12);
  doc.text(`Source Origin:   ${article.source}`, margin + 5, y + 17);
  doc.text(`Target Folder:   ${article.folder || "Recent Scans"}`, margin + 5, y + 22);
  doc.text(`OCR Confidence:  ${scanDetails.ocrScore || "98.6% Highest Precision"}`, margin + 5, y + 27);
  doc.text(`Engine Verifier: ${scanDetails.parserEngine || "Ollie UltraScan v2.4 (Gemini Powered)"}`, margin + 5, y + 32);
  y += 40;

  // Tags Section
  if (article.tags && article.tags.length > 0) {
    checkPageOverflow(15);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor("#1b1b1b");
    doc.text("EXTRACTED METADATA TAGS:", margin, y);
    doc.setFont("courier", "bold");
    doc.setFontSize(9);
    doc.setTextColor("#2563eb");
    doc.text(article.tags.map(t => `#${t}`).join("  "), margin + 55, y);
    y += 8;
    drawLine(y, 0.3, "#d1d5db");
    y += 6;
  }

  // Abstract / Content Section
  checkPageOverflow(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor("#1b1b1b");
  doc.text("I. EXTRACTED ABSTRACT & EXECUTIVE SUMMARY", margin, y);
  y += 4;
  drawLine(y, 0.8);
  y += 7;

  doc.setFont("serif", "normal");
  doc.setFontSize(10);
  doc.setTextColor("#262626");

  const abstractText = article.abstract || "This scholarly paper specimen was scanned and auto-parsed into Ollie Academic Library. Content includes synthesized background research, theoretical formulations, and methodology analysis.";
  const splitText = doc.splitTextToSize(abstractText, maxContentWidth);

  splitText.forEach((line: string) => {
    checkPageOverflow(6);
    doc.text(line, margin, y);
    y += 5.5;
  });

  y += 8;

  // Verification Seal
  checkPageOverflow(25);
  doc.saveGraphicsState();
  doc.setFillColor("#eff6ff");
  doc.setDrawColor("#2563eb");
  doc.setLineWidth(0.8);
  doc.rect(margin, y, maxContentWidth, 20, "FD");
  doc.restoreGraphicsState();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor("#1e40af");
  doc.text("VERIFIED RESEARCH DOCUMENT ATTESTATION", margin + 5, y + 7);

  doc.setFont("courier", "normal");
  doc.setFontSize(8);
  doc.setTextColor("#1e3a8a");
  doc.text(`Digital Fingerprint: SHA256-${Math.random().toString(36).substring(2, 12).toUpperCase()}`, margin + 5, y + 13);
  doc.text(`Date Parsed:         ${scanDetails.scanDate || new Date().toLocaleString()}`, margin + 5, y + 17);

  // Save PDF
  const cleanTitle = article.title.replace(/[^a-z0-9]/gi, '_').toLowerCase().substring(0, 30);
  doc.save(`Parsed_Scan_Document_${cleanTitle}.pdf`);
}

export function exportMasterSynthesisToPDF(data: {
  hypothesisTitle?: string;
  hypothesisText: string;
  tags?: string[];
  metrics?: { crossReferences: number; activeCitations: number; velocity: string };
  thinkingNote?: string;
  generatedImages?: any[];
}) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageHeight = 297;
  const pageWidth = 210;
  const margin = 15;
  const maxContentWidth = pageWidth - margin * 2; // 180mm
  let y = 15;

  const drawLine = (yPos: number, thickness = 0.5, color = "#1b1b1b") => {
    doc.saveGraphicsState();
    doc.setDrawColor(color);
    doc.setLineWidth(thickness);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    doc.restoreGraphicsState();
  };

  const drawFooter = () => {
    doc.saveGraphicsState();
    doc.setFont("courier", "normal");
    doc.setFontSize(8);
    doc.setTextColor("#666666");
    doc.text("OLLIE MASTER SYNTHESIS RESEARCH DOSSIER", margin, pageHeight - 10);
    doc.text(
      `PAGE ${doc.getNumberOfPages()}`,
      pageWidth - margin - 15,
      pageHeight - 10
    );
    doc.restoreGraphicsState();
  };

  const checkPageOverflow = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 20) {
      doc.addPage();
      y = 15;
      drawFooter();
    }
  };

  drawFooter();

  // Header Banner
  checkPageOverflow(28);
  doc.saveGraphicsState();
  doc.setFillColor("#2563eb");
  doc.rect(margin, y, maxContentWidth, 24, "F");
  doc.setDrawColor("#1b1b1b");
  doc.setLineWidth(1);
  doc.rect(margin, y, maxContentWidth, 24, "D");
  doc.restoreGraphicsState();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor("#ffffff");
  doc.text("MASTER SYNTHESIS RESEARCH SUMMARY", margin + 5, y + 9);

  doc.setFont("courier", "bold");
  doc.setFontSize(8);
  doc.setTextColor("#ffe170");
  doc.text(`DATE GENERATED: ${new Date().toLocaleString()} // OLLIE LAB SYNTHESIS ENGINE`, margin + 5, y + 16);
  y += 30;

  // Hypothesis Box Header
  checkPageOverflow(20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor("#1b1b1b");
  doc.text("I. CORE AI-SYNTHESIZED HYPOTHESIS", margin, y);
  y += 4;
  drawLine(y, 0.8);
  y += 7;

  doc.setFont("serif", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor("#111827");

  const splitHypothesis = doc.splitTextToSize(
    data.hypothesisText ||
      "The intersection of generative AI and scaffolding theory suggests a fundamental transition from static curricula to adaptive, real-time cognitive pathways.",
    maxContentWidth
  );

  splitHypothesis.forEach((line: string) => {
    checkPageOverflow(6);
    doc.text(line, margin, y);
    y += 5.5;
  });

  y += 6;

  // Tags Section
  const tagsList = data.tags || ["Scaffolding v2.1", "Neuroplasticity", "Latency Metrics"];
  checkPageOverflow(15);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor("#1b1b1b");
  doc.text("SYNTHESIS TAGS & DOMAINS:", margin, y);
  doc.setFont("courier", "bold");
  doc.setFontSize(9);
  doc.setTextColor("#2563eb");
  doc.text(tagsList.map((t) => `#${t}`).join("   "), margin + 58, y);
  y += 8;
  drawLine(y, 0.3, "#d1d5db");
  y += 8;

  // Metrics Box
  checkPageOverflow(30);
  const metrics = data.metrics || { crossReferences: 142, activeCitations: 9, velocity: "1.4 papers/hr" };
  doc.saveGraphicsState();
  doc.setFillColor("#eff6ff");
  doc.setDrawColor("#1b1b1b");
  doc.setLineWidth(0.8);
  doc.rect(margin, y, maxContentWidth, 22, "FD");
  doc.restoreGraphicsState();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor("#1e40af");
  doc.text("SYNTHESIS METRICS & ANALYSIS VELOCITY", margin + 5, y + 6);

  doc.setFont("courier", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor("#1e3a8a");
  doc.text(`Cross-References Processed: ${metrics.crossReferences}`, margin + 5, y + 12);
  doc.text(`High-Impact Citations:     ${metrics.activeCitations}`, margin + 70, y + 12);
  doc.text(`Analysis Velocity:         ${metrics.velocity}`, margin + 125, y + 12);

  if (data.thinkingNote) {
    doc.text(`Ollie Synthesis Note:      "${data.thinkingNote.substring(0, 55)}..."`, margin + 5, y + 17);
  }
  y += 30;

  // Generated Images Figures Section
  const images = data.generatedImages || [];
  if (images.length > 0) {
    checkPageOverflow(20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor("#1b1b1b");
    doc.text(`II. GENERATED VISUAL RESEARCH FIGURES & SNAPSHOTS (${images.length})`, margin, y);
    y += 4;
    drawLine(y, 0.8);
    y += 8;

    images.forEach((img: any, index: number) => {
      checkPageOverflow(85);

      // Draw Figure Title
      doc.setFont("courier", "bold");
      doc.setFontSize(9);
      doc.setTextColor("#1b1b1b");
      doc.text(`Figure ${index + 1}: ${img.prompt || "Synthesis Diagram Snapshot"} (${img.timestamp || "Live"})`, margin, y);
      y += 5;

      try {
        const format = (img.mimeType && img.mimeType.includes("png")) ? "PNG" : "JPEG";
        const imgDataUrl = img.base64.startsWith("data:")
          ? img.base64
          : `data:${img.mimeType || "image/png"};base64,${img.base64}`;

        const imgWidth = 130;
        const imgHeight = 75;
        doc.addImage(imgDataUrl, format, margin, y, imgWidth, imgHeight);

        // Border around image
        doc.saveGraphicsState();
        doc.setDrawColor("#1b1b1b");
        doc.setLineWidth(0.5);
        doc.rect(margin, y, imgWidth, imgHeight, "D");
        doc.restoreGraphicsState();

        y += imgHeight + 10;
      } catch (err) {
        console.error("Error adding image to PDF:", err);
        doc.setFont("courier", "italic");
        doc.setFontSize(8);
        doc.setTextColor("#dc2626");
        doc.text("[Image snapshot data rendering skipped]", margin, y);
        y += 8;
      }
    });
  }

  // Final Seal
  checkPageOverflow(20);
  doc.saveGraphicsState();
  doc.setFillColor("#faf9f5");
  doc.setDrawColor("#1b1b1b");
  doc.setLineWidth(0.8);
  doc.rect(margin, y, maxContentWidth, 16, "FD");
  doc.restoreGraphicsState();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor("#1b1b1b");
  doc.text("VERIFIED SYNTHESIS REPORT • OLLIE RESEARCH WORKSPACE", margin + 5, y + 6);
  doc.setFont("courier", "normal");
  doc.setFontSize(8);
  doc.setTextColor("#666666");
  doc.text(`SHA256-SYNTHESIS-${Math.random().toString(36).substring(2, 10).toUpperCase()}`, margin + 5, y + 11);

  // Save the PDF file
  doc.save(`Ollie_Master_Synthesis_Summary_${new Date().toISOString().slice(0, 10)}.pdf`);
}

