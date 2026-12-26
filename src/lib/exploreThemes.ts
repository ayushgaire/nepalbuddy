// Broad groups over the catalogue's categories, for the Nature and Culture
// entry points (/explore?theme=nature).

import type { Category } from '@/data/types'

export const EXPLORE_THEMES = {
  nature: {
    label: 'Nature',
    categories: ['Treks', 'Day Hikes', 'Wildlife & Safari', 'Lakes', 'Viewpoints', 'Waterfalls', 'Caves'],
  },
  culture: {
    label: 'Culture & heritage',
    categories: ['Religious Sites', 'Heritage & Cities'],
  },
} as const satisfies Record<string, { label: string; categories: readonly Category[] }>

export type ExploreTheme = keyof typeof EXPLORE_THEMES

export const asExploreTheme = (v: string | null): ExploreTheme | null =>
  v === 'nature' || v === 'culture' ? v : null

export const inTheme = (category: Category, theme: ExploreTheme): boolean =>
  (EXPLORE_THEMES[theme].categories as readonly Category[]).includes(category)
