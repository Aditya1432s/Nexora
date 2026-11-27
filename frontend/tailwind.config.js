/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        ink: { 950: '#0A0E14', 900: '#0E1218', 800: '#151B24', 700: '#1E2632', 600: '#2A3443' },
        paper: '#F4F5F7',
        brand: {
          50: '#EEFAF6', 100: '#D3F3EA', 200: '#A8E6D4', 400: '#4CC9AB',
          500: '#1FAA8A', 600: '#12896F', 700: '#0F6E5A', 800: '#0D5748',
        },
      },
    },
  },
  plugins: [],
};
