/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'music-blue': '#3b82f6',
        'music-purple': '#8b5cf6',
        'music-pink': '#ec4899',
        'music-orange': '#f59e0b',
        'music-green': '#10b981',
      }
    },
  },
  plugins: [],
}
