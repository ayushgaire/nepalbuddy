import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  HeartHandshake,
  CalendarDays,
  MapPin,
  ArrowRight,
  Soup,
} from 'lucide-react'
import { FESTIVALS, type Festival } from '@/data/events'
import { destinations } from '@/data/destinations'
import { PageHeader } from '@/components/layout/PageHeader'
import Seo from '@/components/Seo'
import { ROUTE_META } from '@/lib/routeMeta'
import ReportError from '@/components/ReportError'
import { SourceNote } from '@/components/SourceNote'

/* Culture & customs — a compact, visual guide to travelling respectfully in
   Nepal: etiquette essentials, the festivals you can actually catch (real data),
   dishes to seek out, and a route into authentic community experiences. Short
   text by design; every claim is a stable cultural fact or carries a source. */

type Tone = 'do' | 'mind'
interface Etiquette {
  tone: Tone
  title: string
  detail: string
}

const ETIQUETTE: Etiquette[] = [
  { tone: 'do', title: 'Greet with Namaste', detail: 'Palms together, a slight bow — a warm, respectful hello everywhere.' },
  { tone: 'do', title: 'Use your right hand', detail: 'Eat, give and receive with the right hand; the left is kept for washing.' },
  { tone: 'do', title: 'Shoes off', detail: 'Remove shoes before entering temples, monasteries and family homes.' },
  { tone: 'do', title: 'Walk clockwise', detail: 'Circle stupas and shrines clockwise, keeping them on your right.' },
  { tone: 'do', title: 'Dress modestly', detail: 'Cover shoulders and knees at religious and sacred sites.' },
  { tone: 'mind', title: 'Ask before photos', detail: 'Seek permission before photographing people, monks or temple interiors.' },
  { tone: 'mind', title: 'Mind feet & head', detail: "Don't point your feet at people or shrines; never pat someone's head." },
  { tone: 'mind', title: "Don't give to children", detail: 'Handouts encourage begging — support a school or registered NGO instead.' },
]

interface Dish {
  name: string
  where: string
  note: string
}

const DISHES: Dish[] = [
  { name: 'Dal bhat', where: 'Nationwide', note: 'Lentil soup, rice, veg and pickle — the national plate, endlessly refilled.' },
  { name: 'Momo', where: 'Nationwide', note: "Steamed or fried dumplings — Nepal's favourite anytime snack." },
  { name: 'Newa khaja set', where: 'Kathmandu Valley', note: 'Beaten rice with spiced sides — the Newar community feast.' },
  { name: 'Juju dhau', where: 'Bhaktapur', note: "The 'king of yogurt', set and served in clay pots." },
  { name: 'Thakali thali', where: 'Mustang', note: 'A balanced set meal from the Thak Khola trading route.' },
  { name: 'Sel roti', where: 'Nationwide', note: 'Ring-shaped sweet rice bread, made for festivals.' },
  { name: 'Thukpa', where: 'Mountains', note: 'Hot Himalayan noodle soup for cold, high days.' },
  { name: 'Sekuwa', where: 'Nationwide', note: 'Fire-grilled marinated meat, best eaten street-side.' },
]

const NEPAL_DATE = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kathmandu' })
function todayInNepal(): string {
  return NEPAL_DATE.format(new Date())
}
function countdown(event: Festival, today: string): string {
  if (event.tentative) return 'Approx. date'
  const days = Math.round((Date.parse(event.date) - Date.parse(today)) / 86_400_000)
  if (days < 0) return 'Passed'
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `In ${days} days`
}

export default function CulturePage() {
  const today = todayInNepal()
  const upcoming = useMemo(
    () => FESTIVALS.filter((f) => f.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6),
    [today],
  )
  const culturalPlaces = useMemo(
    () => destinations.filter((d) => d.category === 'Heritage & Cities' || d.category === 'Religious Sites').length,
    [],
  )

  return (
    <div className="pt-16 [&_section]:scroll-mt-16">
      <Seo {...ROUTE_META['/culture']} />
      <PageHeader
        title={<>Culture <em>and customs</em></>}
        subtitle="Local customs, festivals and food to know before you go."
      />

      {/* Etiquette essentials */}
      <section id="etiquette" className="container-px py-10">
        <h2 className="h-luxe text-[22px] text-ink-900">Etiquette essentials</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          {(['do', 'mind'] as const).map((tone) => (
            <section key={tone}>
              <h3 className="mb-2 text-lg font-medium text-muted">{tone === 'do' ? 'Good practice' : 'Keep in mind'}</h3>
              {ETIQUETTE.filter((e) => e.tone === tone).map((e) => (
                <div key={e.title} className="border-t border-line py-4">
                  <h4 className="text-lg font-semibold tracking-tight">{e.title}</h4>
                  <p className="mt-1 leading-relaxed text-ink-700">{e.detail}</p>
                </div>
              ))}
            </section>
          ))}
        </div>
        <div className="mt-4">
          <SourceNote source={{ label: 'Nepal Tourism Board — cultural etiquette', url: 'https://trade.ntb.gov.np/travel-essentials/cultural-etiquette' }} />
        </div>
      </section>

      {/* Festivals: the full calendar lives on What's on. Here, just the next few. */}
      <section id="festivals" className="bg-canvas py-8">
        <div className="container-px flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="h-luxe text-[22px] text-ink-900">Festivals coming up</h2>
            {upcoming.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {upcoming.slice(0, 3).map((f) => (
                  <li key={`${f.name}-${f.date}`} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink-900">
                    <CalendarDays size={13} className="text-brand-600" aria-hidden /> {f.name}
                    <span className="font-normal text-muted">· {countdown(f, today)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link to="/events" className="btn-primary shrink-0">
            Festival calendar <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* Taste Nepal */}
      <section id="food" className="container-px py-10">
        <h2 className="h-luxe text-[22px] text-ink-900">Taste Nepal</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">Dishes worth seeking out. Eat where it's busy and freshly cooked.</p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DISHES.map((d) => (
            <div key={d.name} className="rounded-token-xl border border-line bg-surface p-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/10 text-brand-600">
                <Soup size={19} />
              </span>
              <p className="mt-3 font-semibold text-ink-900">{d.name}</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-faint"><MapPin size={11} /> {d.where}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-600">{d.note}</p>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <SourceNote source={{ label: 'Nepal Tourism Board', url: 'https://ntb.gov.np/' }} />
        </div>
      </section>

      {/* Experience with communities */}
      <section id="community" className="bg-canvas py-10">
        <div className="container-px">
          <div className="rounded-token-xl border border-line bg-surface p-6 sm:p-8">
            <p className="eyebrow-luxe mb-2"><HeartHandshake size={15} /> Travel that gives back</p>
            <h2 className="h-luxe text-[22px] text-ink-900 sm:text-[26px]">Experience Nepal with its communities</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Stay with a family, learn a craft, share a meal. Nepal has {culturalPlaces}+ heritage towns and
              sacred places to explore — and community homestays that put your money straight into local hands.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to={`/explore?cat=${encodeURIComponent('Heritage & Cities')}`} className="btn-primary">
                Heritage towns <ArrowRight size={16} />
              </Link>
              <Link to={`/explore?cat=${encodeURIComponent('Religious Sites')}`} className="btn-outline">
                Sacred places
              </Link>
            </div>
            <div className="mt-4">
              <SourceNote source={{ label: 'Community Homestay Network', url: 'https://communityhomestay.com/' }} />
            </div>
          </div>
          <div className="mt-6"><ReportError context="Culture & customs" /></div>
        </div>
      </section>
    </div>
  )
}
