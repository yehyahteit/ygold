import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
          950: '#451a03',
        },
        luxury: {
          gold:   '#C9A94A',
          gold2:  '#E8C96B',
          dark:   '#0A0A0A',
          darker: '#050505',
          card:   '#111111',
          border: '#222222',
          muted:  '#888888',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        arabic: ['Cairo', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gold-gradient':
          'linear-gradient(135deg, #C9A94A 0%, #E8C96B 50%, #C9A94A 100%)',
        'dark-gradient':
          'linear-gradient(180deg, #0A0A0A 0%, #111111 100%)',
        'card-gradient':
          'linear-gradient(145deg, #161616 0%, #0e0e0e 100%)',
      },
      boxShadow: {
        gold: '0 0 20px rgba(201, 169, 74, 0.2)',
        'gold-lg': '0 0 40px rgba(201, 169, 74, 0.3)',
        card: '0 4px 24px rgba(0, 0, 0, 0.4)',
      },
      animation: {
        'pulse-gold': 'pulse-gold 2s ease-in-out infinite',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(201,169,74,0.2)' },
          '50%':       { boxShadow: '0 0 30px rgba(201,169,74,0.5)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { transform: 'translateY(20px)', opacity: '0' },
          to:   { transform: 'translateY(0)',    opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
