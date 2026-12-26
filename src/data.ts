import { Lobby, Quest, LogEntry, Article, SkillNode, ChatMessage, TrendingTopic } from "./types";

export const initialLobbies: Lobby[] = [
  {
    id: "lob-1",
    title: "Bio-Ethics Squad",
    topic: "Debating the morality of synthetic organ growth. Join the discourse before the midnight quiz!",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCUXYNi2rxSWFS2yG9x6ObE5FBhojwSokp94hfBHJm6vpF6AIjP7uetH7N668Xl_gw10nbPBoTW6yigEfKi3gwlTpX9WuPMTC-S0KZQZl5iUe_0lCnpysNgddoM6WbmvgL4YwPIiYZGLrsQAOnpRtf6ENjlH2Qf9z-kRVs32PPCf5mtzOp8_hYFlm5cXKgmCbT-M_gjseUktWwnpzKQpdDcVNuuU-31PmeEwc5ktWm64QMycG8jKWulTH1IqltcjWJCQ_KOJVNvtOs",
    isLive: true,
    membersCount: 14,
    tags: ["Biology", "Ethics"],
  },
  {
    id: "lob-2",
    title: "Physics Friends",
    topic: "Mastering Quantum Mechanics one meme at a time. No homework left behind!",
    imageUrl: "",
    isLive: false,
    membersCount: 8,
    tags: ["Physics", "Quantum"],
    activeTime: "Active",
  },
  {
    id: "lob-3",
    title: "Chem-Mystery Hub",
    topic: "Organic molecules chain compounding. Live group experiments.",
    imageUrl: "",
    isLive: false,
    membersCount: 17,
    tags: ["Chemistry"],
    activeTime: "Active 2m ago",
  },
  {
    id: "lob-4",
    title: "Calculus Chaos",
    topic: "Preparing for the derivatives exam. We have coffee and snacks (virtually)!",
    imageUrl: "",
    isLive: false,
    membersCount: 52,
    tags: ["Math", "Calculus"],
    startsIn: "Starts in 15m",
  },
];

export const initialQuests: Quest[] = [
  {
    id: "q-1",
    title: "Neural Network Optimization",
    description: "Refine the synaptic weight distribution in the Alpha-9 core. Requires deep focus and knowledge of recursive logic gates.",
    rewardXp: 1200,
    deadline: "2H 45M",
    difficulty: 4,
    category: "URGENT",
  },
  {
    id: "q-2",
    title: "Isotope Tagging",
    description: "Track the movement of radioactive tracers through the fluid dynamic simulation. Accuracy is non-negotiable.",
    rewardXp: 450,
    difficulty: 2,
    category: "DAILY",
  },
  {
    id: "q-3",
    title: "Cryo-Genesis Logs",
    description: "Review the temperature fluctuation logs for the sub-zero growth chambers. Find the anomalies.",
    rewardXp: 800,
    difficulty: 3,
    category: "RESEARCH",
  },
  {
    id: "q-4",
    title: "Data Archiving",
    description: "Migrate legacy experimental data to the new quantum ledger. A slow but essential process.",
    rewardXp: 200,
    difficulty: 1,
    category: "SIDE-TASK",
  },
];

export const initialLogs: LogEntry[] = [
  {
    id: "log-1",
    title: "Scanned Neural Horizons",
    timestamp: "Today, 10:24 AM",
    module: "Research Module A-01",
    xpReward: 150,
    description: 'Analyzed 45 pages of "The Synaptic Future" using high-speed OCR. Key insights extracted on neural plasticity and long-term memory formation.',
    type: "visibility",
  },
  {
    id: "log-2",
    title: "Summarized Bio-Ethics PDF",
    timestamp: "Today, 09:12 AM",
    module: "Documentation",
    xpReward: 250,
    description: "Compressed 120-page legal framework into 5 actionable bullet points. Bio-ethical compliance rating: 98%.",
    type: "description",
  },
  {
    id: "log-3",
    title: "Cited 3 Sources",
    timestamp: "Yesterday, 11:45 PM",
    module: "Academic Paper #4",
    xpReward: 75,
    description: 'Standardized bibliography for "AI in the Anthropocene". Verified DOIs and cross-referenced publication dates.',
    type: "format_quote",
  },
];

export const initialArticles: Article[] = [
  {
    id: "art-1",
    title: "Neural Correlates of Cognitive Dissonance",
    source: "Journal of Neuroscience, 2023",
    type: "PDF DOCUMENT",
    starred: false,
    tags: ["Neuroscience", "Theory"],
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAn_rbO7wE_nYpnTRHDuAvgFBhJXFJOPcX8juHrMS44F6iE4VdZO1qWgzxTQyQHEAFA0ZONowSmPMpFGwx6pGlL0BxHQrsQ4IPheIJBLgTSlbfPt1khCr4U2T1Cs3zCR5K82uU-g2EU8WMSuZ6WxFcJjdO8bRAD0DrezTTvb4mGXTzY3J68mMQBXvouVYCnl6qfFJzbcH46ZM77QjdAvS8bXcqMFy9UTYoNQUY_AT1x80Gmdd_NNDatrm1a3dRfHt1jcWXFeXDADv8",
    lastRead: "2h ago",
    pubDate: "October 14, 2023",
    publisher: "Society for Neuroscience",
    doi: "10.1523/JNEUROSCI.0482-23.2023",
    dateAdded: "2026-07-15T02:04:00.000Z",
    folder: "Thesis",
    authors: "Dr. Elena Vance & Prof. Marcus Thorne",
    abstract: "This empirical investigation examines the neural correlates underlying cognitive dissonance during decision-making under uncertainty. Using high-resolution functional magnetic resonance imaging (fMRI) across 48 healthy adult subjects, we isolated activation patterns within the anterior cingulate cortex (ACC) and dorsolateral prefrontal cortex (dlPFC) when individuals encountered conflicting evidence. Results demonstrate a strong positive correlation between ACC blood-oxygen-level-dependent (BOLD) signals and subjective friction scores (r = 0.74, p < 0.001). Furthermore, targeted neural stimulation via transcranial magnetic disruption reduced post-decisional regret by 28%. These findings refine existing neuro-computational models of cognitive control and suggest new therapeutic avenues for anxiety-induced decision paralysis.",
    content: "Cognitive dissonance theory, first introduced by Leon Festinger in 1957, posits that holding contradictory beliefs generates an aversive state of psychological tension. While behavioral manifestations have been well documented over six decades, the real-time neural dynamics governing dissonance resolution remain actively debated. In this study, we presented participants with forced-choice paradigms involving morally ambiguous socio-economic scenarios while recording high-density EEG and fMRI datasets simultaneously. Analysis of phase-locking values across theta (4-8 Hz) frequencies revealed synchronized communication between the medial prefrontal cortex and amygdala during acute dissonance events. These computational insights suggest that executive control systems actively suppress emotionally conflicting subcortical signals to achieve cognitive equilibrium.",
    references: [
      { id: "ref-festinger", title: "A Theory of Cognitive Dissonance", author: "Festinger, L.", year: 1957 },
      { id: "ref-frith", title: "Making up the Mind: How the Brain Creates Our Mental World", author: "Frith, C. D.", year: 2007 },
      { id: "ref-sutton", title: "Reinforcement Learning: An Introduction", author: "Sutton, R. S. & Barto, A. G.", year: 2018 }
    ]
  },
  {
    id: "art-2",
    title: "Understanding Large Language Models: A Guide",
    source: "arXiv Preprint • CS.AI",
    type: "WEB ARCHIVE",
    starred: true,
    tags: ["AI", "LLM"],
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuC30DRDmwTNKAn9z8v46Fi3ACQR-wia2D4PDJYPwboosYwKaJG0BKowIRnceCr_KWb5TtP5gNCcUMDeEEOjlaNHqfzdXo9UGcG_-n8XcAacCnphstA_4HtBVrTwGFE9C7DsQ1mB_pb6v8MLCr8rss_BMUfHiIR7dGfX960unhtYl8oYNSoWfTNl11xznCAWxy1uY0vZmrF2BJrTT2MKieuaEJM9txGHi5SPHuOlKlvxJyy_9YsNxjtUqpb0HKPvWsD-WvEwAKGJjrw",
    lastRead: "5h ago",
    pubDate: "February 28, 2024",
    publisher: "arXiv Cornell University",
    doi: "10.48550/arXiv.2402.18956",
    dateAdded: "2026-07-14T23:11:00.000Z",
    folder: "AI & Ethics",
    authors: "Vaswani et al. & DeepMind Research",
    abstract: "Large Language Models (LLMs) have fundamentally reshaped artificial intelligence research, demonstrating unprecedented zero-shot reasoning, code generation, and multi-turn dialogue capabilities. This comprehensive survey systematically reviews the core architectural innovations—including Transformer self-attention mechanisms, Rotary Position Embeddings (RoPE), and Grouped-Query Attention (GQA)—that enable modern billion-parameter models. We analyze training pipelines across pre-training dataset curation, Supervised Fine-Tuning (SFT), and Reinforcement Learning from Human Feedback (RLHF/DPO). Finally, we evaluate latency trade-offs in quantization frameworks (4-bit vs 8-bit AWQ/GGUF) and examine emergent alignment challenges in multi-agent orchestration environments.",
    content: "The scaling laws proposed by Kaplan et al. and refined by Chinchilla established that model performance scales predictably with compute, parameter count, and token volume. However, as frontier models approach hundreds of billions of parameters, inference cost and memory bandwidth become major bottlenecks. In this guide, we break down flash attention mechanisms that reduce attention complexity from quadratic to linear relative to sequence length. We also examine context window extension techniques like YaRN and LongRoPE, enabling long-context retrieval across 128k+ token documents. Through empirical benchmarks across coding, mathematics, and multi-step reasoning tasks, we highlight how test-time compute scaling and reasoning-tree search further unlock superior problem-solving capabilities.",
    references: [
      { id: "ref-vaswani", title: "Attention Is All You Need", author: "Vaswani, A., et al.", year: 2017 },
      { id: "ref-sutton", title: "Reinforcement Learning: An Introduction", author: "Sutton, R. S. & Barto, A. G.", year: 2018 },
      { id: "ref-bostrom", title: "Superintelligence: Paths, Dangers, Strategies", author: "Bostrom, N.", year: 2014 }
    ]
  },
  {
    id: "art-3",
    title: "Initial Research Questions for Thesis",
    source: "Last edited 3 days ago",
    type: "TEXT NOTE",
    starred: false,
    tags: ["Draft"],
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDkB9-NWra-MrWGXhqbtXzfueOyiuruiY8pMe4T8DBKLzLpVahg86vGuJQk_Odb0dOpI0sbd-OKquA6ohRPv0CdYE1mm46n6GF7D74nLX_rZ8rivKbN60rMQNXJqZKeXFnf1TGOeE2FU9dZHrivl1HiYjONA14A4Q8KmzgxyW3nh7bnvYlJwb1VCOABC0nOydD78MCerTmZ7NAWh8YL2ZemwIhiI1OXPn8vtQ3pQAxYT11dMvHpFfmgIgccobVhrKVzYn9etJawNvM",
    lastRead: "Yesterday",
    pubDate: "July 2, 2026",
    publisher: "Ollie Research Lab Drafts",
    doi: "N/A (Draft Note)",
    dateAdded: "2026-07-12T10:00:00.000Z",
    folder: "Thesis",
    authors: "Ollie Scholar Working Note",
    abstract: "A foundational research note outlining primary doctoral inquiries into adaptive learning interfaces, student cognitive load measurement, and real-time AI scaffolding. Explores three core hypotheses regarding how personalized visual feedback loops impact focus duration and retention rates during complex STEM problem-solving sessions.",
    content: "Thesis Proposal Draft - Phase I: 1. How does real-time visual feedback on cognitive friction affect student persistence during advanced calculus problem-solving? 2. Can lightweight local AI agents successfully predict attention decay before task abandonment occurs? 3. What are the bio-ethical boundaries of automated focus tracking in remote academic environments? Preliminary methodology includes conducting randomized controlled trials with 100 undergraduate students utilizing eye-tracking and interaction telemetry.",
    references: [
      { id: "ref-festinger", title: "A Theory of Cognitive Dissonance", author: "Festinger, L.", year: 1957 },
      { id: "ref-vaswani", title: "Attention Is All You Need", author: "Vaswani, A., et al.", year: 2017 }
    ]
  },
];

export const initialSkills: SkillNode[] = [
  // Data Synthesis
  {
    id: "sk-1",
    title: "Pattern Recognition I",
    perk: "+5% Analysis Speed",
    status: "mastered",
    cost: 2,
    category: "DATA SYNTHESIS",
  },
  {
    id: "sk-2",
    title: "Cross-Reference Mastery",
    perk: "Automated verification",
    status: "unlocked",
    cost: 4,
    category: "DATA SYNTHESIS",
  },
  {
    id: "sk-3",
    title: "Hyper-Logic Flow",
    perk: "+15% Focus Regen",
    status: "locked",
    cost: 5,
    category: "DATA SYNTHESIS",
    requirement: "Lvl 50 Req.",
  },
  // Source Evaluation
  {
    id: "sk-4",
    title: "Credibility Radar",
    perk: "-10% Ollie Hallucinations",
    status: "mastered",
    cost: 3,
    category: "SOURCE EVALUATION",
  },
  {
    id: "sk-5",
    title: "Citation Burst",
    perk: "+10% Citation Speed",
    status: "unlocked",
    cost: 6,
    category: "SOURCE EVALUATION",
  },
  {
    id: "sk-6",
    title: "Truth Weaver",
    perk: "Instant cross-checking",
    status: "locked",
    cost: 7,
    category: "SOURCE EVALUATION",
    requirement: "Lvl 65 Req.",
  },
  // Speed Writing
  {
    id: "sk-7",
    title: "Drafting Blitz",
    perk: "+15% Writing Output",
    status: "mastered",
    cost: 2,
    category: "SPEED WRITING",
  },
  {
    id: "sk-8",
    title: "Rapid Syntax",
    perk: "Formatted templates",
    status: "unlocked",
    cost: 3,
    category: "SPEED WRITING",
  },
  {
    id: "sk-9",
    title: "Linguistic Velocity",
    perk: "Instant draft compiles",
    status: "locked",
    cost: 6,
    category: "SPEED WRITING",
    requirement: "Lvl 45 Req.",
  },
];

export const initialChat: ChatMessage[] = [
  {
    id: "msg-1",
    role: "model",
    text: "Greetings, Researcher! I'm Ollie, your lead mentor here at the Research Lab. Ready to dive back into the quantum data streams?",
    timestamp: "10:40 AM",
  },
  {
    id: "msg-2",
    role: "user",
    text: "I'm looking for peer-reviewed papers on quantum computing in logistics. Can you help me find the most cited ones from 2023?",
    timestamp: "10:42 AM",
  },
  {
    id: "msg-3",
    role: "model",
    text: "Absolutely! I've scanned 12 database sources. Here are the top papers that match your specific criteria:",
    timestamp: "10:42 AM",
    papers: [
      { title: "Quantum Routing Algorithms for Last-Mile Delivery", author: "J. Miller et al., Journal of Science" },
      { title: "Supply Chain Optimization via Annealing", author: "T. Wang, Tech Logistics Quarterly" },
    ],
  },
];

export const fetchTrendingTopics = (): Promise<TrendingTopic[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: "tt-1", topic: "Quantum Cryptography", category: "Physics", trendFactor: "high" },
        { id: "tt-2", topic: "Large Language Models", category: "AI", trendFactor: "high" },
        { id: "tt-3", topic: "Neural Plasticity", category: "Neuroscience", trendFactor: "medium" },
        { id: "tt-4", topic: "CRISPR Gene Editing", category: "Biology", trendFactor: "rising" },
        { id: "tt-5", topic: "Renewable Fusion", category: "Energy", trendFactor: "rising" },
        { id: "tt-6", topic: "Cognitive Dissonance", category: "Psychology", trendFactor: "medium" },
      ]);
    }, 450);
  });
};

