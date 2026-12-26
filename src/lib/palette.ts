/* The one accent for the whole site. tailwind.config.js uses this ramp as
   `brand`; maps, charts and inline styles that cannot use a class import it.
   500 is the terracotta itself, 600 and 700 are the text and hover shades. */
export const TERRACOTTA = {
  50: '#fcf3ee',
  100: '#f9e4d8',
  200: '#f2c6ad',
  300: '#eea77c',
  400: '#dc7a48',
  500: '#b74b1b',
  600: '#a94317',
  700: '#963c14',
  800: '#763012',
  900: '#5f2912',
  950: '#381507',
} as const

export const ACCENT = TERRACOTTA[500]

/** The accent as an rgba() string, for glows and focus halos. */
export function accentAlpha(alpha: number): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(ACCENT.slice(i, i + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
