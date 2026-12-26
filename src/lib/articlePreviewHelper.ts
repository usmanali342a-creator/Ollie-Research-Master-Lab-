import { Article } from "../types";

/**
 * Returns a high-fidelity excerpt or preview snippet of an article.
 */
export function getArticlePreview(art: Article): string {
  if (art.id === "art-1") {
    return "Cognitive dissonance represents the psychological discomfort arising from holding two or more contradictory cognitions simultaneously. While behavioral consequences have been studied extensively since Leon Festinger's seminal work in 1957, the underlying neural systems remain active areas of inquiry. This paper maps functional magnetic resonance imaging (fMRI) data onto the neural substrates...";
  } else if (art.id === "art-2") {
    return "Large Language Models (LLMs) have emerged as a dominant paradigm in artificial intelligence, showing emergent reasoning and generation capabilities at scale. This guide dissects the underlying transformer architecture, multi-head self-attention mechanisms, and the crucial post-training alignment strategies (RLHF)...";
  } else if (art.id === "art-3") {
    return "This research draft documents a series of key inquiries designed to guide our upcoming dissertation on advanced human-computer interaction (HCI) inside academic workflows. We focus on the concept of 'Cognitive Friction' in scientific reading, proposing novel neobrutalist interface elements...";
  } else {
    if (art.abstract && art.abstract.length > 30) {
      return art.abstract;
    }
    if (art.content && art.content.length > 30) {
      return art.content.length > 300 ? art.content.slice(0, 300) + "..." : art.content;
    }
    const cleanTag = art.tags && art.tags.length > 0 ? art.tags[0] : "Academic Research";
    return `This study addresses critical gaps in the field of ${cleanTag}, focusing on the practical implications of current methodologies. By analyzing data collected from "${art.source || "academic databases"}", we formulate a robust framework to understand "${art.title}" in natural and artificial ecosystems.`;
  }
}
