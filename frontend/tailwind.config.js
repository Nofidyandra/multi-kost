/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        cream: {
          50: '#FDFCFA',
          100: '#FAF8F5',
          200: '#F2EDE4',
          300: '#E5DCCD',
        },
        forest: {
          700: '#164638',
          800: '#10382C',
          900: '#0C2D23',
          950: '#071E17',
        },
        champagne: {
          300: '#E8D5A7',
          400: '#D4B46A',
          500: '#C59B43',
          600: '#A67F2E',
        },
      },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(12, 45, 35, 0.05), 0 1px 4px -1px rgba(12, 45, 35, 0.03)',
        elevated: '0 14px 36px -8px rgba(12, 45, 35, 0.09), 0 4px 12px -2px rgba(12, 45, 35, 0.04)',
      },
    },
  },
  plugins: [],
};