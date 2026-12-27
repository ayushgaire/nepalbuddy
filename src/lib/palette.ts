/** Shared navy for actions. Map markers keep a contrasting blue. */
export const SUMMIT = {
  50: '#f1f5fb',
  100: '#e3ecfb',
  200: '#c7d9f4',
  300: '#a5c4ed',
  400: '#6496d2',
  500: '#172f53',
  600: '#163661',
  700: '#264e80',
  800: '#10223e',
  900: '#0a1630',
  950: '#060d20',
} as const

export const ACCENT = '#2568b7'

/** The accent as an rgba() string, for glows and focus halos. */
export function accentAlpha(alpha: number): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(ACCENT.slice(i, i + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
