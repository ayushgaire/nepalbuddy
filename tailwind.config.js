/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        /* ── Semantic design tokens (single source of truth) ──
           Named so components stop hard-coding brand hexes inline. These mirror
           the CSS custom properties in index.css (:root). Brief §D palette:
           orange #C85A2E · ink #16213b · paper #f6f4ef · Nepal blue #003893 · line #e4e6ec */
        paper: '#f6f4ef', // warm page background
        canvas: '#faf8f5', // lighter warm canvas for inset/section panels
        surface: '#ffffff', // cards / panels
        line: '#e4e6ec', // hairline borders
        muted: '#2b2f36', // secondary / body text — near-black (Max Contrast)
        faint: '#565b63', // tertiary text / icons — darkened for readability
        verified: '#1f7a4d', // trust accent (used sparingly, reserved)
        brand: {
          50: '#fbf3ee',
          100: '#f6e1d5',
          200: '#ebc2ac',
          300: '#dc9b78',
          400: '#cf7345',
          500: '#c85a2e', // Refined terracotta (primary accent)
          600: '#a8481f',
          700: '#88391b',
          800: '#6e2f18',
          900: '#5a2814',
          950: '#311407',
        },
        flagblue: {
          DEFAULT: '#003893',
          500: '#003893',
          600: '#002d76',
        },
        /* Premium Nepali touch — temple-bell brass + deep temple red, used as
           accents (eyebrows, hairlines, the dhaka weave band), never surfaces. */
        brass: {
          50: '#faf5ea',
          100: '#f1e6cc',
          300: '#d8bc82',
          500: '#b08a4f',
          700: '#856534',
        },
        temple: {
          DEFAULT: '#7a1f1f',
          500: '#7a1f1f',
          700: '#5c1414',
        },
        ink: {
          DEFAULT: '#16181c', // near-black primary text (Max Contrast). Scale below is the neutral ramp.
          50: '#f6f6f7',
          100: '#e2e3e6',
          200: '#c5c7cd',
          300: '#5a5f67', // darkened: used as caption/meta text (Max Contrast)
          400: '#44484f', // darkened: used as secondary/meta text
          500: '#2d3138', // darkened: main body/secondary text — near-black
          600: '#4e5059',
          700: '#404148',
          800: '#2a2b30', // card dark
          900: '#1b1c20', // surface dark
          950: '#0e0f12', // page dark
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'Cambria', 'serif'],
        luxe: ['"Fraunces"', 'Georgia', 'Cambria', 'serif'],
        deva: ['"Noto Serif Devanagari"', '"Plus Jakarta Sans"', 'serif'],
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
        // Named radius tokens (brief §D). Keep component corners on this ramp.
        token: '0.75rem',
        'token-lg': '1.25rem',
        'token-xl': '1.75rem',
      },
      keyframes: {
        'hero-fade': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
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
        'hero-fade': 'hero-fade 2.4s ease-in-out both',
        'scroll-cue': 'scroll-cue 1.8s ease-in-out infinite',
        marquee: 'marquee 40s linear infinite',
        'glow-pulse': 'glow-pulse 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
