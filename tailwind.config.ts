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
        tf: {
          bg: "var(--tf-bg)",
          subtle: "var(--tf-subtle)",
          grouped: "var(--tf-grouped)",
          surface: "var(--tf-surface)",
          border: "var(--tf-border)",
          "border-strong": "var(--tf-border-strong)",
          text: "var(--tf-text)",
          muted: "var(--tf-muted)",
          tertiary: "var(--tf-tertiary)",
          link: "var(--tf-link)",
          accent: "var(--tf-accent)",
          "accent-dim": "var(--tf-accent-dim)",
          success: "var(--tf-success)",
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