import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Hand,
  Utensils,
  DoorOpen,
  RotateCw,
  Camera,
  Shirt,
  Footprints,
  HeartHandshake,
  CalendarDays,
  MapPin,
  ArrowRight,
  Soup,
} from 'lucide-react'
import { FESTIVALS, eventSource, eventLocation, type Festival } from '@/data/events'
import { destinations } from '@/data/destinations'
import { PageHeader } from './HotelsPage'
import Seo from '@/components/Seo'
import Reveal from '@/components/Reveal'
import SmartImage from '@/components/SmartImage'
import ReportError from '@/components/ReportError'
import { SourceNote } from '@/components/SourceNote'
import { categoryGradient } from '@/lib/images'

/* Culture & customs — a compact, visual guide to travelling respectfully in
   Nepal: etiquette essentials, the festivals you can actually catch (real data),
   dishes to seek out, and a route into authentic community experiences. Short
   text by design; every claim is a stable cultural fact or carries a source. */

type Tone = 'do' | 'mind'
interface Etiquette {
  icon: typeof Hand
  tone: Tone
  title: string
  detail: string
}

const ETIQUETTE: Etiquette[] = [
  { icon: Hand, tone: 'do', title: 'Greet with Namaste', detail: 'Palms together, a slight bow — a warm, respectful hello everywhere.' },
  { icon: Utensils, tone: 'do', title: 'Use your right hand', detail: 'Eat, give and receive with the right hand; the left is kept for washing.' },
  { icon: DoorOpen, tone: 'do', title: 'Shoes off', detail: 'Remove shoes before entering temples, monasteries and family homes.' },
  { icon: RotateCw, tone: 'do', title: 'Walk clockwise', detail: 'Circle stupas and shrines clockwise, keeping them on your right.' },
  { icon: Shirt, tone: 'do', title: 'Dress modestly', detail: 'Cover shoulders and knees at religious and sacred sites.' },
  { icon: Camera, tone: 'mind', title: 'Ask before photos', detail: 'Seek permission before photographing people, monks or temple interiors.' },
  { icon: Footprints, tone: 'mind', title: 'Mind feet & head', detail: "Don't point your feet at people or shrines; never pat someone's head." },
  { icon: HeartHandshake, tone: 'mind', title: "Don't give to children", detail: 'Handouts encourage begging — support a school or registered NGO instead.' },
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
      <Seo
        title="Culture & customs in Nepal"
        description="Travel Nepal respectfully: etiquette essentials, the festivals happening during your trip, dishes to seek out, and authentic community experiences."
      />
      <PageHeader
        eyebrow="Culture & customs"
        title="Experience Nepal, respectfully"
        subtitle="The essentials for travelling with respect — customs, festivals and flavours — kept short so you can get out and experience them."
      />

      {/* Etiquette essentials */}
      <section id="etiquette" className="container-px py-10">
        <h2 className="h-luxe text-[22px] text-ink-900">Etiquette essentials</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">A few customs go a long way. Green are things to do; the rest are things to be mindful of.</p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ETIQUETTE.map((e) => {
            const Icon = e.icon
            const isDo = e.tone === 'do'
            return (
              <div key={e.title} className="rounded-token-xl border border-line bg-surface p-4">
                <span
                  className={`grid h-10 w-10 place-items-center rounded-xl ${
                    isDo ? 'bg-verified/10 text-verified' : 'bg-brass-500/15 text-brass-700'
                  }`}
                >
                  <Icon size={19} />
                </span>
                <p className="mt-3 font-semibold text-ink-900">{e.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-600">{e.detail}</p>
              </div>
            )
          })}
        </div>
        <div className="mt-4">
          <SourceNote source={{ label: 'Nepal Tourism Board — cultural etiquette', url: 'https://trade.ntb.gov.np/travel-essentials/cultural-etiquette' }} />
        </div>
      </section>

      {/* Festivals to catch */}
      <section id="festivals" className="bg-canvas py-10">
        <div className="container-px">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="h-luxe text-[22px] text-ink-900">Festivals to catch</h2>
              <p className="mt-1 max-w-2xl text-sm text-muted">Real festivals in the weeks ahead — plan a day around one.</p>
            </div>
            <Link to="/conditions" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700">
              See Nepal now <ArrowRight size={15} />
            </Link>
          </div>

          {upcoming.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((f) => {
                const src = eventSource(f)
                return (
                  <Reveal key={`${f.name}-${f.date}`} className="overflow-hidden rounded-token-xl border border-line bg-surface">
                    <div className="relative">
                      <SmartImage src={f.image} alt={f.name} gradient={categoryGradient('Heritage & Cities')} className="aspect-[16/9] w-full" />
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
                        <CalendarDays size={12} /> {countdown(f, today)}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="font-semibold text-ink-900">{f.name}</p>
                      <p className="text-[13px] text-muted">{f.subtitle}</p>
                      <p className="mt-2 inline-flex items-center gap-1 text-xs text-ink-500"><MapPin size={12} /> {eventLocation(f)}</p>
                      <p className="mt-2 text-[13px] leading-relaxed text-ink-600">{f.blurb}</p>
                      <div className="mt-3"><SourceNote source={src} /></div>
                    </div>
                  </Reveal>
                )
              })}
            </div>
          ) : (
            <p className="mt-5 rounded-token-xl border border-dashed border-line bg-surface p-5 text-sm text-muted">
              No festivals in our window right now — check <Link to="/conditions" className="font-semibold text-brand-600 underline">Nepal now</Link> for the latest.
            </p>
          )}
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
