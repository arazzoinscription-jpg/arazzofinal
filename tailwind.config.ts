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
      colors: {
        // 🎨 24/12 — violet, orange et cream passent par des variables (globals.css) : une école partenaire a les
        // SIENNES sur sa page et dans son espace formatrice (lib/identite-ecole.ts). Sans école : celles d'Arazzo.
        // Violet électrique du logo Arazzo (ciseaux + « FORMATION ») — #5B16F9
        violet: {
          DEFAULT: "rgb(var(--c-violet-500) / <alpha-value>)",
          50: "rgb(var(--c-violet-50) / <alpha-value>)",
          100: "rgb(var(--c-violet-100) / <alpha-value>)",
          200: "rgb(var(--c-violet-200) / <alpha-value>)",
          300: "rgb(var(--c-violet-300) / <alpha-value>)",
          400: "rgb(var(--c-violet-400) / <alpha-value>)",
          500: "rgb(var(--c-violet-500) / <alpha-value>)",
          600: "rgb(var(--c-violet-600) / <alpha-value>)",
          700: "rgb(var(--c-violet-700) / <alpha-value>)",
          800: "rgb(var(--c-violet-800) / <alpha-value>)",
          900: "rgb(var(--c-violet-900) / <alpha-value>)",
          950: "rgb(var(--c-violet-950) / <alpha-value>)",
        },
        // Orange vif du logo Arazzo (« RAZZO » + mannequin) — #FE7223
        orange: {
          DEFAULT: "rgb(var(--c-orange-500) / <alpha-value>)",
          50: "rgb(var(--c-orange-50) / <alpha-value>)",
          100: "rgb(var(--c-orange-100) / <alpha-value>)",
          200: "rgb(var(--c-orange-200) / <alpha-value>)",
          300: "rgb(var(--c-orange-300) / <alpha-value>)",
          400: "rgb(var(--c-orange-400) / <alpha-value>)",
          500: "rgb(var(--c-orange-500) / <alpha-value>)",
          600: "rgb(var(--c-orange-600) / <alpha-value>)",
          700: "rgb(var(--c-orange-700) / <alpha-value>)",
          800: "rgb(var(--c-orange-800) / <alpha-value>)",
          900: "rgb(var(--c-orange-900) / <alpha-value>)",
        },
        cream: {
          DEFAULT: "rgb(var(--c-cream-100) / <alpha-value>)",
          50: "rgb(var(--c-cream-50) / <alpha-value>)",
          100: "rgb(var(--c-cream-100) / <alpha-value>)",
          200: "rgb(var(--c-cream-200) / <alpha-value>)",
          300: "rgb(var(--c-cream-300) / <alpha-value>)",
        },
        // Teal/pétrole — accent principal du dashboard (inspiré du site de référence)
        teal: {
          DEFAULT: "#247390",
          50: "#EAF2F5",
          100: "#CFE1E8",
          200: "#9FC3D1",
          300: "#6FA5BA",
          400: "#3F87A3",
          500: "#247390",
          600: "#1D5C73",
          700: "#164556",
          800: "#0E3340",
          900: "#082531",
        },
        blush: {
          DEFAULT: "#E9B8CD",
          50: "#FCF5F8",
          100: "#F9E9F0",
          200: "#F2D2E0",
          300: "#E9B8CD",
          400: "#DD93B2",
          500: "#C96FA0",
        },
        gold: {
          DEFAULT: "#CBA36B",
          100: "#F1E6D2",
          200: "#E3CCA8",
          300: "#CBA36B",
        },
        // ── Alias plats « -DEFAULT » ────────────────────────────────────────
        // Tailwind NE génère PAS de classe suffixée `-DEFAULT` à partir d'une
        // couleur imbriquée (ex. `orange.DEFAULT` → `bg-orange`, jamais
        // `bg-orange-DEFAULT`). Or tout le code utilise `bg-orange-DEFAULT`,
        // `bg-violet-DEFAULT`, etc. → sans ces alias, ces classes ne produisent
        // AUCUN style (boutons transparents + texte blanc invisibles).
        "violet-DEFAULT": "rgb(var(--c-violet-500) / <alpha-value>)",
        "orange-DEFAULT": "rgb(var(--c-orange-500) / <alpha-value>)",
        "cream-DEFAULT": "rgb(var(--c-cream-100) / <alpha-value>)",
        "teal-DEFAULT": "#247390",
        "blush-DEFAULT": "#E9B8CD",
        "gold-DEFAULT": "#CBA36B",
        // ── Tokens shadcn/ui (depuis les variables CSS de globals.css) ──
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        playfair: ["var(--font-playfair)", "Playfair Display", "serif"],
        ecole: ["var(--font-ecole, var(--font-playfair))", "serif"],
        dm: ["var(--font-dm)", "DM Sans", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 1s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
