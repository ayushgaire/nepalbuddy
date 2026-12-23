// Nepal's four travel seasons, shared by /when-to-go and the Permits page.
// Notes are the site's existing season guide (previously on /permits).

export interface Season {
  id: 'spring' | 'monsoon' | 'autumn' | 'winter'
  name: string
  ne: string
  months: number[] // 0-based
  note: string
}

export const SEASONS: Season[] = [
  { id: 'spring', name: 'Spring', ne: 'वसन्त', months: [2, 3, 4], note: 'Rhododendron bloom, warm days, clear mountains. Peak trekking season.' },
  { id: 'monsoon', name: 'Monsoon', ne: 'वर्षा', months: [5, 6, 7], note: 'Rain and leeches in the hills, but good for rain-shadow Mustang and Dolpo.' },
  { id: 'autumn', name: 'Autumn', ne: 'शरद', months: [8, 9, 10], note: 'The clearest skies and steadiest trails. The busiest, best season.' },
  { id: 'winter', name: 'Winter', ne: 'हिउँद', months: [11, 0, 1], note: 'Cold and snowy up high. Good for lower treks, valleys and wildlife.' },
]

export const seasonOf = (month: number) => SEASONS.find((s) => s.months.includes(month))!
