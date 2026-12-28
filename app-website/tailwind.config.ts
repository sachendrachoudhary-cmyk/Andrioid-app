import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-manrope)", "Manrope", "system-ui", "sans-serif"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: "var(--card)",
        "card-foreground": "var(--card-foreground)",
        muted: "var(--muted)",
        "muted-foreground": "var(--muted-foreground)",
        border: "var(--border)",
        ring: "var(--ring)",
        primary: "var(--primary)",
        "primary-foreground": "var(--primary-foreground)",
        brand: {
          navy: "#011338",
          teal: "#00B79E",
          "teal-dark": "#009984",
          "teal-soft": "#E6F8F5",
          alabaster: "#F7FAF9",
          mist: "#EEF4F2",
          border: "#DCE8E4",
          graphite: "#111313",
          surface: "#191C1C",
        },
      },
      boxShadow: {
        editorial:
          "0 1px 2px rgba(1, 19, 56, 0.04), 0 12px 32px -12px rgba(1, 19, 56, 0.08)",
        "editorial-hover":
          "0 4px 12px rgba(0, 183, 158, 0.12), 0 20px 44px -16px rgba(1, 19, 56, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
