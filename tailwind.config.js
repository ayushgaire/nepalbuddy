import { SUMMIT } from './src/lib/palette'

const SLATE = { 50: '#f1f4f6', 100: '#e0e7ec', 200: '#c4d0d9', 300: '#9fb1bf', 400: '#7189a0', 500: '#536d85', 600: '#43596e', 700: '#374859', 800: '#2e3c4a', 900: '#27323d', 950: '#1a2129' }
const STONE = { 50: '#f7f4ef', 100: '#ede6db', 200: '#dccfbd', 300: '#c6b49b', 400: '#ad9779', 500: '#937c60', 600: '#7a654d', 700: '#63523f', 800: '#4f4234', 900: '#42382d', 950: '#2b241d' }
const BRICK = { 50: '#f8f1ef', 100: '#efdfdb', 200: '#dfc0b8', 300: '#c79a8f', 400: '#ab7266', 500: '#8f564b', 600: '#77463d', 700: '#613a33', 800: '#4f312b', 900: '#432a25', 950: '#2b1a17' }

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        /* Travel Hub surfaces. Its accent is `brand`. */
        hub: {
          bg: '#fff',
          surface: '#fff',
          ink: '#060d20',
          muted: '#536077',
          line: '#e1e6ef',
          forest: '#101f3b',
          'forest-dark': '#060d20',
          soft: '#eff3f9',
        },
        /* ── Semantic design tokens (single source of truth) ──
           Named so components stop hard-coding brand hexes inline. These mirror
           the CSS custom properties in index.css (:root). Brief §D palette:
           navy (see src/lib/palette.ts) · ink #16213b · paper #f4f6f9 · slate navy #2b3f57 · line #e4e6ec */
        paper: '#f4f6f9', // inset background
        canvas: '#f8f9fc', // lighter canvas for inset/section panels
        surface: '#ffffff', // cards / panels
        line: '#e4e6ec', // hairline borders
        muted: '#46536a', // secondary / body text — near-black (Max Contrast)
        faint: '#505d73', // tertiary text / icons — darkened for readability
        verified: SLATE[700], // trust status: a dark neutral slate, not an action colour
        /* One accent site-wide: navy, from src/lib/palette.ts. The status
           colours below remap Tailwind's own names so every existing green,
           amber or red class turns calm in one place. */
        brand: SUMMIT,
        flagblue: {
          DEFAULT: '#2b3f57',
          500: '#2b3f57',
          600: '#22334a',
        },
        /* Stone and umber accents (eyebrows, hairlines, the woven band). */
        brass: {
          50: '#f6f3ee',
          100: '#ebe4d9',
          300: '#c8b9a3',
          500: '#8f7c65',
          700: '#6a5a47',
        },
        temple: {
          DEFAULT: '#4b3b31',
          500: '#4b3b31',
          700: '#3a2d25',
        },
        // "Good" states: a quiet slate, not green.
        emerald: SLATE,
        green: SLATE,
        teal: SLATE,
        sky: SLATE,
        blue: SLATE,
        indigo: SLATE,
        // "Note" states: stone, not yellow or orange.
        amber: STONE,
        yellow: STONE,
        orange: STONE,
        // Warnings and emergencies: a deep, muted brick, still clearly a warning.
        red: BRICK,
        rose: BRICK,
        ink: {
          DEFAULT: '#060d20', // near-black primary text (Max Contrast). Scale below is the neutral ramp.
          50: '#f6f6f7',
          100: '#e2e3e6',
          200: '#c5c7cd',
          300: '#5a5f67', // darkened: used as caption/meta text (Max Contrast)
          400: '#44484f', // darkened: used as secondary/meta text
          500: '#2d3138', // darkened: main body/secondary text — near-black
          600: '#4e5059',
          700: '#404148',
          800: '#19283e', // card dark
          900: '#0a152a', // surface dark
          950: '#060d20', // page dark
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Inter"', 'system-ui', 'sans-serif'],
        luxe: ['"Inter"', 'system-ui', 'sans-serif'],
        deva: ['"Noto Serif Devanagari"', '"Inter"', 'serif'],
      },
      maxWidth: {
        container: '1280px',
      },
      boxShadow: {
        desk: '0 14px 48px -24px rgba(16, 42, 78, .2)',
        card: '0 5px 22px -12px rgba(10, 28, 56, 0.17)',
        lift: '0 18px 45px -18px rgba(10, 28, 56, 0.23)',
      },
      borderRadius: {
        xl2: '1.25rem',
        '2xl': '1.25rem',
        '3xl': '1.65rem',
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
