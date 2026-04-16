import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        terminal: ["var(--font-terminal)", "'Courier New'", "monospace"],
        syne: ["var(--font-syne)", "system-ui", "sans-serif"],
      },
      colors: {
        gold: {
          DEFAULT: "#B8924A",
          muted: "#7A6035",
          bright: "#D4A853",
          faint: "#2A2218",
          border: "#3A3020",
        },
        ink: {
          DEFAULT: "#080807",
          card: "#111110",
          raised: "#1A1A18",
          border: "#252520",
          line: "#1C1C18",
        },
        parchment: {
          DEFAULT: "#E8DCC8",
          muted: "#9A8E7A",
          dim: "#706858",
          faint: "#504840",
        },
      },
      animation: {
        ticker: "ticker-scroll 45s linear infinite",
        "fade-up": "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in": "fade-in 0.4s ease-out forwards",
        "live-dot": "live-dot 1.8s ease-in-out infinite",
        "line-draw": "line-draw 0.8s ease-out forwards",
      },
      keyframes: {
        "ticker-scroll": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(18px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "live-dot": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.25", transform: "scale(0.75)" },
        },
        "line-draw": {
          from: { transform: "scaleX(0)" },
          to: { transform: "scaleX(1)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
