/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        espresso: {
          DEFAULT: '#2B1B12',
          50: '#F7F1EB',
          100: '#EDE0D4',
          200: '#DAC1A9',
          300: '#C09A79',
          400: '#A3724C',
          500: '#7B4E2D',
          600: '#5C3A21',
          700: '#432A18',
          800: '#2B1B12',
          900: '#1C110B',
        },
        cream: {
          DEFAULT: '#FAF6F1',
          50: '#FFFFFF',
          100: '#FAF6F1',
          200: '#F3ECE2',
          300: '#E8DDD0',
          400: '#D6C4B0',
        },
        caramel: {
          DEFAULT: '#C87D4B',
          light: '#E3A978',
          dark: '#A35E31',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(43, 27, 18, 0.12)',
        card: '0 4px 20px -8px rgba(43, 27, 18, 0.09)',
        float: '0 14px 36px -10px rgba(43, 27, 18, 0.22)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        steam: {
          '0%, 100%': { opacity: '0.25', transform: 'translateY(0) scaleX(1)' },
          '50%': { opacity: '0.8', transform: 'translateY(-8px) scaleX(1.12)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        progress: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0%)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.45s ease-out both',
        steam: 'steam 2.2s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite linear',
        progress: 'progress 2.1s ease-out forwards',
      },
    },
  },
  plugins: [],
};
