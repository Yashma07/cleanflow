import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#f1f8f4",
          100: "#dceee2",
          200: "#bce0ca",
          300: "#8ec8a6",
          400: "#59aa7e",
          500: "#358d5f",
          600: "#24704a",
          700: "#1c593c",
          800: "#174630",
          900: "#133a28",
          950: "#092016",
        },
        limeflow: {
          50: "#f6fde8",
          100: "#e9facd",
          200: "#d4f59f",
          300: "#b6ec66",
          400: "#98df36",
          500: "#7ac618",
          600: "#5c9e0f",
          700: "#477810",
          800: "#3a5f13",
          900: "#325115",
        },
        river: {
          50: "#eff9fa",
          100: "#d7f0f2",
          500: "#1896a3",
          700: "#16626d",
        },
      },
      fontFamily: {
        sans: ["Segoe UI", "Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Segoe UI", "Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 30px -8px rgba(19, 58, 40, 0.08)",
        card: "0 4px 20px -4px rgba(19, 58, 40, 0.06)",
      },
      animation: {
        "fade-up": "fadeUp 0.55s ease-out forwards",
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float-gentle": "floatGentle 6s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        floatGentle: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
