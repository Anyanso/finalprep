import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Syne", "sans-serif"],
        mono: ["DM Mono", "monospace"],
      },
      colors: {
        bg: "#0a0a0f",
        surface: "#12121a",
        surface2: "#1a1a26",
        border: "#2a2a3d",
        accent: "#7c5cfc",
        accent2: "#fc5c7d",
        gold: "#f7c948",
        green: "#3dffa0",
        muted: "#6b6b8a",
      },
    },
  },
  plugins: [],
};
export default config;
