import { Link } from 'react-router-dom'

/* Separate doors, not one big list: each opens its own page. */
const cat = (c: string) => `/explore?cat=${encodeURIComponent(c)}`

const DOORS = [
  { to: cat('Treks'), label: 'Mountains & treks', ne: 'हिमाल', img: 'annapurna-base-camp' },
  { to: cat('Wildlife & Safari'), label: 'Jungle & wildlife', ne: 'जंगल', img: 'chitwan-national-park' },
  { to: cat('Religious Sites'), label: 'Temples & stupas', ne: 'मन्दिर', img: 'boudhanath-stupa' },
  { to: cat('Heritage & Cities'), label: 'Old towns', ne: 'पुराना सहर', img: 'bhaktapur-durbar-square' },
  { to: cat('Lakes'), label: 'Lakes', ne: 'ताल', img: 'rara-lake' },
  { to: '/activities', label: 'Adventure', ne: 'साहसिक', img: 'paragliding-pokhara' },
  { to: '/events', label: 'What’s on', ne: 'चाडपर्व', img: 'event-tamu' },
  { to: '/culture', label: 'Culture & food', ne: 'संस्कृति', img: 'act-nepali-food' },
]

export default function WaysIn() {
  return (
    <section aria-labelledby="ways-h" className="pb-14 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="ways-h" className="h-luxe mb-5 text-[28px] leading-tight text-ink sm:text-[36px]">Or follow what you love</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {DOORS.map((d) => (
            <li key={d.label}>
              <Link to={d.to} className="nb-tilt group block rounded-token-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                <div className="nb-tilt-inner relative overflow-hidden rounded-token-xl bg-ink">
                  <img src={`/images/${d.img}.jpg`} alt="" loading="lazy" className="aspect-square w-full object-cover opacity-90 transition duration-700 group-hover:scale-105 sm:aspect-[4/5]" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-4">
                    <p lang="ne" className="font-deva text-[13px] text-brass-300">{d.ne}</p>
                    <p className="text-[16px] font-bold leading-tight sm:text-[18px]">{d.label}</p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
