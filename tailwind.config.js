/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf3ef',
          100: '#fce4da',
          200: '#f8c6b2',
          300: '#f3a281',
          400: '#ed7a4f',
          500: '#e2571e', // Terracotta / burnt orange (primary accent)
          600: '#c2410c',
          700: '#9a3412',
          800: '#7c2d12',
          900: '#682814',
          950: '#3a1508',
        },
        flagblue: {
          DEFAULT: '#003893',
          500: '#003893',
          600: '#002d76',
        },
        ink: {
          50: '#f6f6f7',
          100: '#e2e3e6',
          200: '#c5c7cd',
          300: '#a0a3ac',
          400: '#7c808b',
          500: '#62656f',
          600: '#4e5059',
          700: '#404148',
          800: '#2a2b30', // card dark
          900: '#1b1c20', // surface dark
          950: '#0e0f12', // page dark
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Clash Display"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        container: '1200px',
      },
      boxShadow: {
        card: '0 2px 24px -8px rgba(16, 16, 20, 0.18)',
        lift: '0 24px 60px -20px rgba(16, 16, 20, 0.45)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'ken-burns': {
          '0%': { transform: 'scale(1) translate3d(0,0,0)' },
          '100%': { transform: 'scale(1.12) translate3d(-1.5%,-1.5%,0)' },
        },
        'scroll-cue': {
          '0%, 100%': { transform: 'translateY(0)', opacity: '0.4' },
          '50%': { transform: 'translateY(6px)', opacity: '1' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.45' },
          '50%': { opacity: '0.8' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'ken-burns': 'ken-burns 12s ease-out both',
        'scroll-cue': 'scroll-cue 1.8s ease-in-out infinite',
        marquee: 'marquee 40s linear infinite',
        'glow-pulse': 'glow-pulse 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
