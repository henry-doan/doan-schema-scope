/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        bg2: "var(--bg2)",
        panel: "var(--panel)",
        card: "var(--card)",
        cardh: "var(--card-h)",
        line: "var(--line)",
        line2: "var(--line2)",
        ink: "var(--text)",
        dim: "var(--dim)",
        faint: "var(--faint)",
        accent: "var(--cyan)",
        fk: "var(--fk)",
        o2o: "var(--o2o)",
        m2m: "var(--m2m)",
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
        disp: ['"Bricolage Grotesque"', '"JetBrains Mono"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
