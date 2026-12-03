import type { Config } from "tailwindcss";

/**
 * Palette sampled from the DEL badge (public/logo-del.png):
 * a navy-black plate, polished gold ring + lettering, steel-blue towers.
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
        // Navy-black plate behind the DEL badge
        ink: {
          DEFAULT: "#05090E",
          900: "#020408",
          800: "#0A1018",
          700: "#101820",
          600: "#18222C",
          500: "#243040",
        },
        // Polished gold of the badge ring and lettering (shadow -> highlight)
        gold: {
          DEFAULT: "#E7AE30",
          50: "#FFFBEA",
          100: "#FEF6C8",
          200: "#FDF29C",
          300: "#FBDF68",
          400: "#F7CD4C",
          500: "#E7AE30",
          600: "#CF8D1C",
          700: "#9A5A06",
          800: "#6E3A02",
        },
        // Steel-blue glass of the towers
        steel: {
          DEFAULT: "#1F4E76",
          50: "#EEF5FA",
          100: "#CFE4F1",
          200: "#ACCCE1",
          300: "#6592B5",
          400: "#35638A",
          500: "#1F4E76",
          600: "#154067",
          700: "#0C3050",
          800: "#04213B",
        },
        paper: {
          DEFAULT: "#F5F2EB",
          dark: "#ECE7DC",
        },
        // Legacy aliases kept so untouched components still resolve
        primary: {
          DEFAULT: "#0A1018",
          dark: "#05090E",
          light: "#18222C",
        },
        accent: {
          DEFAULT: "#E7AE30",
          light: "#F7CD4C",
          dark: "#9A5A06",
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
