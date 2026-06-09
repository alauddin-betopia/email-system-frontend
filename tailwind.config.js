/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class", // 🔑 required
  theme: {
    extend: {
      colors: {
        primary: "var(--primary)",
        bg: "var(--bg)",
        card: "var(--card)",
        text: "var(--text)",
        border: "var(--border)",
      },
    },
  },
  plugins: [],
};
