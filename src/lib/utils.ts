import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

const LOADING_MESSAGES = [
  'Warming up the yaks…',
  'Tightening the bootlaces…',
  'Dusting off the trekking boots…',
  'Brewing the butter tea…',
  'Checking the mountain weather…',
  'Folding the prayer flags…',
  'Counting the stone steps…',
  'Waking the Sherpa guides…',
]

export function randomLoadingMessage() {
  return LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]
}

export function formatPriceRange(min?: number, max?: number) {
  if (min == null && max == null) return null
  if (min != null && max != null) return `$${min}–$${max}/day`
  return `$${min ?? max}/day`
}
