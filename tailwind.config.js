/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
      },
      colors: {
        green: {
          glow: 'rgba(0,255,135,0.15)',
          start: '#00ff87',
          mid: '#00c853',
          end: '#00897b',
        },
        surface: {
          0: '#080808',
          1: '#111111',
          2: '#1a1a1a',
          3: '#222222',
          4: '#2a2a2a',
        }
      }
    },
  },
  plugins: [],
}
