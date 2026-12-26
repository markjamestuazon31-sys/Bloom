/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FDF8F3',
        sage: {
          50: '#F4F7F4',
          100: '#E5EDE6',
          200: '#C5D9C7',
          300: '#A3C2A6',
          400: '#7A9E7E',
          500: '#5F8563',
          600: '#4A6B4E',
          700: '#3B5540',
        },
        blush: {
          100: '#F9E8E9',
          200: '#F0D0D3',
          300: '#E8B4B8',
          400: '#D99298',
        },
        charcoal: '#2C2C2C',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.06)',
        'card': '0 2px 12px -1px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
