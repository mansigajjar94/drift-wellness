/** @type {import('tailwindcss').Config} */
module.exports = {
  // Scanned for class names so the build ships only the utilities actually
  // used. JS is included in case class names are ever toggled there (today
  // the scripts only toggle custom, non-utility classes).
  content: ["./index.html", "./js/**/*.js"],
  theme: {
    extend: {
      colors: {
        cream: "#f5efe6",
        beige: "#ebe3d4",
        card: "#fbf7ef",
        ink: "#2d2a24",
        "ink-2": "#6b6357",
        "ink-3": "#9a9285",
        sage: "#6b8e6b",
        "sage-deep": "#4a6b4a",
        "sage-soft": "#c8d4c0",
        terra: "#c87f5a",
      },
      fontFamily: {
        serif: ["Fraunces", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
