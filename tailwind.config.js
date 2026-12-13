/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pine: {
          50: '#eef4f1',
          100: '#d6e5de',
          600: '#1f5343',
          700: '#174034',
          800: '#123329',
          900: '#0f2a22',
          950: '#091a15',
        },
        terracotta: {
          400: '#ea8560',
          500: '#e06d44',
          600: '#c9562e',
        },
        cream: {
          50: '#fcfaf7',
          100: '#faf7f2',
          200: '#f5ede4',
          300: '#e8dccd',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
