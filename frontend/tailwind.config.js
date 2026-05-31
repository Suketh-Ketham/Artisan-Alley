/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        craft: {
          50: '#faf8f5',
          100: '#f5efe6',
          200: '#e6dac7',
          300: '#d1bca1',
          400: '#b89a78',
          500: '#a38059',
          600: '#8c6843',
          700: '#715132',
          800: '#563e26',
          900: '#3e2c1c',
          950: '#23180f',
        },
        terracotta: {
          50: '#fdf6f2',
          100: '#fbece2',
          200: '#f7d4c2',
          300: '#f1b398',
          400: '#e78465',
          500: '#db6040',
          600: '#c5462a',
          700: '#a4341f',
          800: '#812a1c',
          900: '#642217',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 10px 30px -10px rgba(163, 128, 89, 0.15)',
        'premium-hover': '0 20px 40px -15px rgba(163, 128, 89, 0.25)',
        'glass': '0 8px 32px 0 rgba(163, 128, 89, 0.08)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
