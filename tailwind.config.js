/** @type {import('tailwindcss').Config} */

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0A0A0C',
        charcoal: '#141417',
        surface: '#1C1C21',
        gold: '#F5B700',
        amberAccent: '#D95D1E',
      },
    },
  },
  plugins: [],
  fontFamily: {
  serif: ['"Playfair Display"', 'Georgia', 'serif'],
}
};