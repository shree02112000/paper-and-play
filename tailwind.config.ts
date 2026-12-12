import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Paper & Play brand: logo yellow + near-black on warm white.
      // Legacy scale names are kept so every component picks up the brand automatically.
      colors: {
        brand: { DEFAULT: "#F7B718", dark: "#D99A00", light: "#FFE68A" },
        pink: { 50: "#FFFBEB", 100: "#FFF3C4", 200: "#FFE68A", 300: "#FFD84D", 400: "#F7B718", 500: "#B07D00" },
        lav: { 50: "#F7F7F4", 100: "#ECECE7", 200: "#DADAD3", 300: "#B8B8B0", 400: "#6B6B66", 500: "#1A1A1A", 700: "#000000" },
        sky: { 50: "#FFFCF0", 100: "#FFF6D6", 200: "#FFEDA8", 300: "#FFE27A", 400: "#F7B718", 500: "#8A6400" },
        mint: { 50: "#F7F7F4", 100: "#ECECE7", 200: "#DADAD3", 300: "#B8B8B0", 400: "#2A2A2A", 500: "#1A1A1A" },
        peach: { 50: "#FFFBEB", 100: "#FFF3C4", 200: "#FFE68A", 300: "#FFD84D", 400: "#F7B718", 500: "#B07D00" },
        sun: { 50: "#FFFBEB", 100: "#FFF3C4", 200: "#FFE68A", 300: "#FFD84D", 400: "#F7B718", 500: "#B07D00" },
        ink: { DEFAULT: "#1A1A1A", soft: "#4A4A46", mute: "#8A8A84" },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        logo: ["var(--font-logo)", "var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: { "4xl": "2rem", "5xl": "2.5rem" },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(26,26,26,0.18)",
        pop: "0 6px 0 0 rgba(26,26,26,0.14)",
        glow: "0 0 0 6px rgba(247,183,24,0.35)",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        wiggle: { "0%,100%": { transform: "rotate(-3deg)" }, "50%": { transform: "rotate(3deg)" } },
      },
      animation: { float: "float 5s ease-in-out infinite", wiggle: "wiggle 2.5s ease-in-out infinite" },
    },
  },
  plugins: [],
} satisfies Config;
