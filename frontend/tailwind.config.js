/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Manrope', 'sans-serif'],
      },
      colors: {
        ink: '#101624',
        panel: '#151c2b',
        muted: '#8590a5',
        accent: '#8ce5bd',
      },
    },
  },
  plugins: [],
}
