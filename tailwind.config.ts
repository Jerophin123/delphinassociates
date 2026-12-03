import type { Config } from "tailwindcss";

/**
 * Palette is lifted straight from the Delphin Associates logo:
 * a deep black plate with a brushed, metallic gold mark.
 */
const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        ink: {
          DEFAULT: "#0B0B0B",
          900: "#070707",
          800: "#111111",
          700: "#181818",
          600: "#222222",
          500: "#2E2E2E",
        },
        gold: {
          DEFAULT: "#C9A24A",
          50: "#FBF6E7",
          100: "#F6E9BF",
          200: "#EED89A",
          300: "#E3C474",
          400: "#D6B25C",
          500: "#C9A24A",
          600: "#A8842F",
          700: "#8A6A22",
          800: "#6B511A",
        },
        paper: {
          DEFAULT: "#F5F2EB",
          dark: "#ECE7DC",
        },
        // Legacy aliases kept so untouched components still resolve
        primary: {
          DEFAULT: "#111111",
          dark: "#0B0B0B",
          light: "#1E1E1E",
        },
        accent: {
          DEFAULT: "#C9A24A",
          light: "#E3C474",
          dark: "#8A6A22",
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Impact", "system-ui", "sans-serif"],
        logo: ["var(--font-logo)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        label: "0.28em",
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      maxWidth: {
        site: "88rem",
      },
    },
  },
  plugins: [],
};
export default config;
