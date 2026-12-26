export interface ColorTheme {
  id: string;
  name: string;
  description: string;
  previewColors: string[]; // a list of colors to display as swatches
  variables: {
    "--primary-blue": string;
    "--primary-container": string;
    "--secondary-yellow": string;
    "--secondary-container": string;
    "--tertiary-red": string;
    "--tertiary-container": string;
    "--bg-paper": string;
    "--charcoal": string;
    "--bg-card": string;
    "--bg-muted": string;
    "--text-900": string;
    "--text-800": string;
    "--text-700": string;
    "--text-600": string;
    "--text-500": string;
    "--text-400": string;
    "--text-300": string;
    "--text-200": string;
    "--text-100": string;
    "--text-50": string;
  };
}

export const THEMES: ColorTheme[] = [
  {
    id: "classic",
    name: "Classic Lab",
    description: "Vibrant yellow, rich blue and bright red academic palette",
    previewColors: ["#0050cb", "#fdd400", "#b60011", "#faf9f5"],
    variables: {
      "--primary-blue": "#0050cb",
      "--primary-container": "#0066ff",
      "--secondary-yellow": "#fdd400",
      "--secondary-container": "#ffe170",
      "--tertiary-red": "#b60011",
      "--tertiary-container": "#e2111d",
      "--bg-paper": "#faf9f5",
      "--charcoal": "#1b1b1b",
      "--bg-card": "#ffffff",
      "--bg-muted": "#f8fafc",
      "--text-900": "#0f172a",
      "--text-800": "#1e293b",
      "--text-700": "#334155",
      "--text-600": "#475569",
      "--text-500": "#64748b",
      "--text-400": "#94a3b8",
      "--text-300": "#cbd5e1",
      "--text-200": "#e2e8f0",
      "--text-100": "#f1f5f9",
      "--text-50": "#f8fafc",
    }
  },
  {
    id: "midnight",
    name: "Midnight Oil",
    description: "High-contrast neobrutalist dark mode with neon glows",
    previewColors: ["#ec4899", "#3b82f6", "#10b981", "#0b0f19"],
    variables: {
      "--primary-blue": "#ec4899",
      "--primary-container": "#f43f5e",
      "--secondary-yellow": "#3b82f6",
      "--secondary-container": "#60a5fa",
      "--tertiary-red": "#10b981",
      "--tertiary-container": "#34d399",
      "--bg-paper": "#0b0f19",
      "--charcoal": "#f8fafc",
      "--bg-card": "#161f30",
      "--bg-muted": "#121824",
      "--text-900": "#f8fafc",
      "--text-800": "#f1f5f9",
      "--text-700": "#e2e8f0",
      "--text-600": "#cbd5e1",
      "--text-500": "#94a3b8",
      "--text-400": "#64748b",
      "--text-300": "#475569",
      "--text-200": "#1e293b",
      "--text-100": "#121824",
      "--text-50": "#0b0f19",
    }
  },
  {
    id: "cyber",
    name: "Cyber Scholar",
    description: "Futuristic digital matrix purple and radioactive neon",
    previewColors: ["#8b5cf6", "#10b981", "#f43f5e", "#f1f5f9"],
    variables: {
      "--primary-blue": "#8b5cf6",
      "--primary-container": "#a78bfa",
      "--secondary-yellow": "#10b981",
      "--secondary-container": "#34d399",
      "--tertiary-red": "#f43f5e",
      "--tertiary-container": "#fb7185",
      "--bg-paper": "#f1f5f9",
      "--charcoal": "#0f172a",
      "--bg-card": "#ffffff",
      "--bg-muted": "#f8fafc",
      "--text-900": "#0f172a",
      "--text-800": "#1e293b",
      "--text-700": "#334155",
      "--text-600": "#475569",
      "--text-500": "#64748b",
      "--text-400": "#94a3b8",
      "--text-300": "#cbd5e1",
      "--text-200": "#e2e8f0",
      "--text-100": "#f1f5f9",
      "--text-50": "#f8fafc",
    }
  },
  {
    id: "matcha",
    name: "Minty Matcha",
    description: "Creamy matcha tea leaves and botanical forest elements",
    previewColors: ["#0f766e", "#a3e635", "#f97316", "#f7fee7"],
    variables: {
      "--primary-blue": "#0f766e",
      "--primary-container": "#14b8a6",
      "--secondary-yellow": "#a3e635",
      "--secondary-container": "#bef264",
      "--tertiary-red": "#f97316",
      "--tertiary-container": "#fb923c",
      "--bg-paper": "#f7fee7",
      "--charcoal": "#1c1917",
      "--bg-card": "#ffffff",
      "--bg-muted": "#fbfef2",
      "--text-900": "#1c1917",
      "--text-800": "#292524",
      "--text-700": "#44403c",
      "--text-600": "#57534e",
      "--text-500": "#78716c",
      "--text-400": "#a8a29e",
      "--text-300": "#d6d3d1",
      "--text-200": "#e2e8f0",
      "--text-100": "#f1f5f9",
      "--text-50": "#f8fafc",
    }
  },
  {
    id: "citrus",
    name: "Citrus Shock",
    description: "Vivid orange, electric lime and cyan pop neobrutalism",
    previewColors: ["#ff6b00", "#00f0ff", "#22c55e", "#fffbeb"],
    variables: {
      "--primary-blue": "#ff6b00",
      "--primary-container": "#ff8c3b",
      "--secondary-yellow": "#00f0ff",
      "--secondary-container": "#a5f3fc",
      "--tertiary-red": "#22c55e",
      "--tertiary-container": "#4ade80",
      "--bg-paper": "#fffbeb",
      "--charcoal": "#1e293b",
      "--bg-card": "#ffffff",
      "--bg-muted": "#fffdf5",
      "--text-900": "#0f172a",
      "--text-800": "#1e293b",
      "--text-700": "#334155",
      "--text-600": "#475569",
      "--text-500": "#64748b",
      "--text-400": "#94a3b8",
      "--text-300": "#cbd5e1",
      "--text-200": "#e2e8f0",
      "--text-100": "#f1f5f9",
      "--text-50": "#f8fafc",
    }
  }
];

export function applyTheme(themeId: string) {
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  Object.entries(theme.variables).forEach(([key, val]) => {
    document.documentElement.style.setProperty(key, val);
  });
}
