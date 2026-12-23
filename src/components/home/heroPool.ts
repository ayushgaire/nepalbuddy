// Photos the home hero rotates through. Every file is the repo's own licensed
// copy in /public/images (credits in public/images/CREDITS.md). Each entry is a
// real destination, so the place chip under the headline always names the photo.

export interface HeroShot {
  slug: string
  label: string
  alt: string
}

export const HERO_POOL: HeroShot[] = [
  { slug: 'everest-base-camp', label: 'Everest Base Camp · Khumbu', alt: 'Dawn over Everest and the snow peaks of the Khumbu' },
  { slug: 'boudhanath-stupa', label: 'Boudhanath · Kathmandu', alt: 'The white dome and painted eyes of Boudhanath stupa' },
  { slug: 'phewa-lake', label: 'Phewa Lake · Pokhara', alt: 'Boats on Phewa Lake with the Annapurna range behind' },
  { slug: 'bhaktapur-durbar-square', label: 'Bhaktapur Durbar Square', alt: 'Tiered pagoda temples in Bhaktapur Durbar Square' },
  { slug: 'annapurna-base-camp', label: 'Annapurna Base Camp', alt: 'Annapurna Base Camp ringed by high peaks' },
  { slug: 'chitwan-national-park', label: 'Chitwan National Park', alt: 'Grassland and forest in Chitwan National Park' },
  { slug: 'gokyo-lakes', label: 'Gokyo Lakes · Khumbu', alt: 'Turquoise Gokyo lake below snow mountains' },
  { slug: 'upper-mustang', label: 'Upper Mustang', alt: 'Red cliffs and desert valleys of Upper Mustang' },
  { slug: 'swayambhunath', label: 'Swayambhunath · Kathmandu', alt: 'Swayambhunath stupa above the Kathmandu Valley' },
  { slug: 'rara-lake', label: 'Rara Lake · Mugu', alt: 'Blue Rara Lake framed by pine forest' },
  { slug: 'langtang-valley', label: 'Langtang Valley', alt: 'The Langtang valley under snow peaks' },
  { slug: 'patan-durbar-square', label: 'Patan Durbar Square', alt: 'Temples and palace courtyards of Patan Durbar Square' },
  { slug: 'kanyam', label: 'Kanyam tea gardens · Ilam', alt: 'Rolling green tea gardens at Kanyam, Ilam' },
  { slug: 'tilicho-lake', label: 'Tilicho Lake · Manang', alt: 'Tilicho Lake below a wall of ice and rock' },
  { slug: 'pashupatinath-temple', label: 'Pashupatinath · Kathmandu', alt: 'Pashupatinath temple on the Bagmati river' },
  { slug: 'lumbini', label: 'Lumbini', alt: 'The sacred garden at Lumbini, birthplace of the Buddha' },
  { slug: 'nagarkot', label: 'Nagarkot', alt: 'Hills fading into the Himalaya from Nagarkot' },
  { slug: 'manaslu-circuit', label: 'Manaslu Circuit', alt: 'Mountain trail on the Manaslu Circuit' },
  { slug: 'bardia-national-park', label: 'Bardiya National Park', alt: 'River and forest in Bardiya National Park' },
  { slug: 'muktinath', label: 'Muktinath · Mustang', alt: 'Muktinath temple high in Mustang' },
  { slug: 'ghorepani-poon-hill', label: 'Poon Hill', alt: 'Sunrise over Dhaulagiri and Annapurna from Poon Hill' },
  { slug: 'janaki-mandir', label: 'Janaki Mandir · Janakpur', alt: 'The white Janaki Mandir palace-temple in Janakpur' },
]

/** How long each photo stays before the next one fades in (6 minutes). */
export const HERO_ROTATE_MS = 6 * 60 * 1000
