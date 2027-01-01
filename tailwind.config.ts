import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        serif: ["var(--font-serif)", "ui-serif", "Georgia", "serif"],
      },
      colors: {
        tf: {
          bg: "var(--tf-bg)",
          paper: "var(--tf-paper)",
          band: "var(--tf-band)",
          "band-cool": "var(--tf-band-cool)",
          subtle: "var(--tf-subtle)",
          grouped: "var(--tf-grouped)",
          "surface-2": "var(--tf-surface-2)",
          surface: "var(--tf-surface)",
          border: "var(--tf-border)",
          line: "var(--tf-line)",
          "line-strong": "var(--tf-line-strong)",
          "line-on-white": "var(--tf-line-on-white)",
          "border-strong": "var(--tf-border-strong)",
          text: "var(--tf-text)",
          ink: "var(--tf-ink)",
          "ink-2": "var(--tf-ink-2)",
          "ink-3": "var(--tf-ink-3)",
          muted: "var(--tf-muted)",
          tertiary: "var(--tf-tertiary)",
          link: "var(--tf-link)",
          accent: "var(--tf-accent)",
          "accent-dim": "var(--tf-accent-dim)",
          "accent-soft": "var(--tf-accent-soft)",
          "accent-bar-muted": "var(--tf-accent-bar-muted)",
          "accent-bar-hover": "var(--tf-accent-bar-hover)",
          success: "var(--tf-success)",
          escrow: "var(--tf-escrow)",
          "escrow-soft": "var(--tf-escrow-soft)",
          pending: "var(--tf-pending)",
          "pending-soft": "var(--tf-pending-soft)",
          warning: "var(--tf-warning)",
          danger: "var(--tf-danger)",
          badge: "var(--tf-badge)",
        },
      },
    },
  },
  plugins: [],
};

export default config;