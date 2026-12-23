/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F7F1E3",
        surface: "#EDE3CE",
        text: "#2C241E",
        accent: "#9E5A3A",
        accentHover: "#8A4B2E",
        muted: "#6B5B4E",
        border: "#D8CFC2",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Merriweather", "ui-serif", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
}
