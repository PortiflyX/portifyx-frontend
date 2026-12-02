import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      // Colors are CSS variables (see app/globals.css) so light/dark switch without `dark:` prefixes.
      colors: {
        background: v("background"),
        surface: v("surface"),
        "surface-card": v("surface-card"),
        border: v("border"),
        foreground: v("foreground"),
        muted: v("muted"),
        primary: { DEFAULT: v("primary"), hover: v("primary-hover"), soft: v("primary-soft") },
        up: v("up"),
        down: v("down"),
      },
      fontFamily: {
        sans: ["var(--font-thai)", "Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      boxShadow: { lift: "0 10px 28px rgb(0 0 0 / 0.12)" },
    },
  },
  plugins: [],
};

export default config;
