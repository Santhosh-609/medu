/**
 * Central design tokens live in src/styles/globals.css (:root).
 * Every colour utility below maps to one of those variables so a
 * rebrand only requires editing the token block.
 */
const token = (name) => `rgb(var(${name}) / <alpha-value>)`

module.exports = {
  darkMode: "class",
  presets: [require("./tailwind.preset")],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/routes/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/context/**/*.{js,ts,jsx,tsx}",
    "./src/lib/**/*.{js,ts,jsx,tsx}",
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/modules/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: token("--vl-canvas"),
        surface: token("--vl-card"),
        well: token("--vl-well"),
        ink: token("--vl-ink"),
        "ink-2": token("--vl-ink-2"),
        slate: token("--vl-slate"),
        line: token("--vl-line"),
        blue: {
          DEFAULT: token("--vl-blue"),
          hi: token("--vl-blue-hi"),
          lip: token("--vl-blue-lip"),
          tint: token("--vl-tint"),
        },
        success: token("--vl-green"),
        warning: token("--vl-amber"),
        danger: token("--vl-danger"),
        // legacy aliases used by the untouched Medusa modules
        grey: {
          0: "#FFFFFF",
          5: "#F9FAFB",
          10: "#F3F4F6",
          20: "#E5E7EB",
          30: "#D1D5DB",
          40: "#9CA3AF",
          50: "#6B7280",
          60: "#4B5563",
          70: "#374151",
          80: "#1F2937",
          90: "#111827",
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "Ubuntu", "sans-serif"],
        display: ["var(--font-display)", "Ubuntu", "sans-serif"],
        body: ["var(--font-body)", "Ubuntu", "sans-serif"],
      },
      borderRadius: {
        none: "0px",
        soft: "2px",
        base: "4px",
        rounded: "8px",
        field: "12px",
        card: "26px",
        panel: "34px",
        media: "20px",
        large: "16px",
        circle: "9999px",
      },
      maxWidth: {
        "8xl": "100rem",
        site: "1750px",
      },
      screens: {
        "2xsmall": "320px",
        xsmall: "512px",
        small: "1024px",
        medium: "1280px",
        large: "1440px",
        xlarge: "1680px",
        "2xlarge": "1920px",
      },
      boxShadow: {
        float: "var(--vl-float)",
        "float-hover": "var(--vl-float-hover)",
        key: "var(--vl-key)",
        "key-press": "var(--vl-key-press)",
        sink: "var(--vl-sink)",
        panel: "0 24px 48px -30px rgba(5,60,150,0.35)",
      },
      backgroundImage: {
        "blue-key": "linear-gradient(180deg,#1F66D1 0%,#054CB4 100%)",
        "white-key": "linear-gradient(180deg,#FFFFFF 0%,#F3F3F1 100%)",
        "black-key": "linear-gradient(180deg,#2A2A2A 0%,#0E0E0E 100%)",
        "blue-panel":
          "radial-gradient(60% 120% at 100% 0%,rgba(31,102,209,0.16),transparent 60%),radial-gradient(50% 90% at 0% 100%,rgba(5,76,180,0.10),transparent 60%),linear-gradient(180deg,#F7FAFF,#E6EEFC)",
        "hero-shade":
          "linear-gradient(20deg,rgba(6,18,44,0.82),rgba(5,40,110,0.35) 45%,rgba(5,76,180,0) 75%)",
      },
      transitionProperty: {
        width: "width margin",
        height: "height",
        bg: "background-color",
        display: "display opacity",
        visibility: "visibility",
        padding: "padding-top padding-right padding-bottom padding-left",
      },
      keyframes: {
        ring: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "fade-in-right": {
          "0%": { opacity: "0", transform: "translateX(10px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "fade-in-top": {
          "0%": { opacity: "0", transform: "translateY(-10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-out-top": {
          "0%": { height: "100%" },
          "99%": { height: "0" },
          "100%": { visibility: "hidden" },
        },
        "accordion-slide-up": {
          "0%": { height: "var(--radix-accordion-content-height)", opacity: "1" },
          "100%": { height: "0", opacity: "0" },
        },
        "accordion-slide-down": {
          "0%": { "min-height": "0", "max-height": "0", opacity: "0" },
          "100%": {
            "min-height": "var(--radix-accordion-content-height)",
            "max-height": "none",
            opacity: "1",
          },
        },
        enter: {
          "0%": { transform: "scale(0.9)", opacity: 0 },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
        leave: {
          "0%": { transform: "scale(1)", opacity: 1 },
          "100%": { transform: "scale(0.9)", opacity: 0 },
        },
        "slide-in": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(0)" },
        },
        "overlay-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "sheet-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        kenburns: {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.08)" },
        },
        "quantity-in": {
          "0%": { opacity: "0", transform: "scaleX(0.6)" },
          "100%": { opacity: "1", transform: "scaleX(1)" },
        },
        "reveal-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        ring: "ring 2.2s cubic-bezier(0.5, 0, 0.5, 1) infinite",
        "fade-in-right":
          "fade-in-right 0.3s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "fade-in-top": "fade-in-top 0.2s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "fade-out-top":
          "fade-out-top 0.2s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "accordion-open":
          "accordion-slide-down 300ms cubic-bezier(0.87, 0, 0.13, 1) forwards",
        "accordion-close":
          "accordion-slide-up 300ms cubic-bezier(0.87, 0, 0.13, 1) forwards",
        enter: "enter 200ms ease-out",
        "slide-in": "slide-in 1.2s cubic-bezier(.41,.73,.51,1.02)",
        leave: "leave 150ms ease-in forwards",
        "overlay-in": "overlay-in 180ms ease-out",
        "sheet-up": "sheet-up 260ms cubic-bezier(0,0,.3,1)",
        kenburns: "kenburns 5s ease-out both",
        "quantity-in": "quantity-in 220ms cubic-bezier(0.2, 0.9, 0.3, 1)",
        "reveal-up": "reveal-up 500ms cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [require("tailwindcss-radix")()],
}
