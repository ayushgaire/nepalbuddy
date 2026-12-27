// One source for the header photograph and the navigation over it.
const scenes: Record<string, { image: string; position: string }> = {
  '/about': { image: '/summit/sunrise.webp', position: '50% 51%' },
  '/activities': { image: '/images/mardi-himal.jpg', position: '50% 50%' },
  '/agencies': { image: '/summit/trekker.webp', position: '50% 36%' },
  '/culture': { image: '/images/patan-durbar-square.jpg', position: '50% 54%' },
  '/events': { image: '/images/event-holi.jpg', position: '50% 41%' },
  '/experiences': { image: '/images/ghorepani-poon-hill.jpg', position: '50% 45%' },
  '/explore': { image: '/summit/sunrise.webp', position: '50% 50%' },
  '/getting-around': { image: '/images/annapurna-circuit.jpg', position: '50% 54%' },
  '/hotels': { image: '/summit/boats.webp', position: '50% 42%' },
  '/journeys': { image: '/summit/trekker.webp', position: '50% 37%' },
  '/when-to-go': { image: '/images/sarangkot.jpg', position: '50% 54%' },
}

export function sceneFor(path: string) {
  return scenes[path.toLowerCase().replace(/\/+$/, '')]
}
