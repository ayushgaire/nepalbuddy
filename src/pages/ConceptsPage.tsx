import { useState } from 'react'
import { ArrowRight, Search, MapPin, Mountain, Clock, Compass, Menu, X } from 'lucide-react'

const IMG = (s: string) => `/images/${s}.jpg`

// Nepal flag palette
const RED = '#C85A2E'
const BLUE = '#003893'
const PAPER = '#f6f4ef'
const INK = '#16213b'
const MUTE = '#55607a'
const LINE = '#e4e6ec'

const CONCEPTS = [
  { id: 1, name: 'Centered', tag: 'Centered copy, wide photo below.' },
  { id: 2, name: 'Split Right', tag: 'Copy left, tall photo right.' },
  { id: 3, name: 'Split Left', tag: 'Photo left, copy right.' },
  { id: 4, name: 'Photo Overlay', tag: 'Full photo, copy bottom-left.' },
  { id: 5, name: 'Search Hero', tag: 'Full photo, centered search.' },
  { id: 6, name: 'Red Banner', tag: 'Full crimson colour block.' },
  { id: 7, name: 'Navy Panel', tag: 'Full deep-blue colour block.' },
  { id: 8, name: 'Asymmetric', tag: 'Big headline, image card + stats.' },
  { id: 9, name: 'Search Card', tag: 'Photo with floating search card.' },
  { id: 10, name: 'Side Nav', tag: 'Vertical left nav rail.' },
  { id: 11, name: 'Bento Grid', tag: 'Text tile + three photo tiles.' },
  { id: 12, name: 'Magazine', tag: 'Wide headline, three columns.' },
  { id: 13, name: 'Hero Card', tag: 'One framed photo card, overlaid copy.' },
  { id: 14, name: 'Type Minimal', tag: 'Type only, thumbnail strip.' },
  { id: 15, name: 'Type + Bleed', tag: 'Big type, photo bleeds off edge.' },
  { id: 16, name: 'Stat Bar', tag: 'Photo with pinned stat bar.' },
  { id: 17, name: 'Diagonal', tag: 'Angled split, navy + photo.' },
  { id: 18, name: 'Search First', tag: 'Calm, big search + category chips.' },
  { id: 19, name: 'Cards First', tag: 'Short hero, row of destination cards.' },
  { id: 20, name: 'Banner + Band', tag: 'Full photo top, info band below.' },
]

export default function ConceptsPage() {
  const [open, setOpen] = useState(true)
  return (
    <div style={{ background: INK }}>
      <div className="fixed left-1/2 top-3 z-[200] w-[min(96vw,780px)] -translate-x-1/2">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/80 px-2 py-1.5 backdrop-blur-md">
          <span className="shrink-0 px-2 text-[11px] font-bold uppercase tracking-[0.15em] text-white/55">Design</span>
          {CONCEPTS.map((c) => (
            <a
              key={c.id}
              href={`#c${c.id}`}
              title={c.name}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white/80"
              onMouseOver={(e) => (e.currentTarget.style.background = RED)}
              onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              {c.id}
            </a>
          ))}
        </div>
      </div>

      {open && (
        <div className="fixed bottom-4 left-1/2 z-[200] -translate-x-1/2 px-4">
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-black/80 px-4 py-2.5 text-sm text-white/80 backdrop-blur-md">
            <span>20 layouts, same flag palette. Tell me the number you want.</span>
            <button onClick={() => setOpen(false)} aria-label="Dismiss" className="text-white/50 hover:text-white"><X size={16} /></button>
          </div>
        </div>
      )}

      {CONCEPTS.map((c) => (
        <section key={c.id} id={`c${c.id}`}>
          <div className="flex items-center justify-between px-5 py-2.5 text-white sm:px-8" style={{ background: INK }}>
            <p className="flex items-baseline gap-3">
              <span className="font-display text-base font-bold" style={{ color: RED }}>{String(c.id).padStart(2, '0')}</span>
              <span className="font-display text-base font-bold">{c.name}</span>
              <span className="hidden text-sm text-white/40 sm:inline">— {c.tag}</span>
            </p>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">Concept</span>
          </div>
          <Concept id={c.id} />
        </section>
      ))}

      <div className="py-16 text-center" style={{ background: INK }}>
        <p className="text-white/60">Pick one — e.g. “go with 12”.</p>
      </div>
    </div>
  )
}

/* ---------- shared bits ---------- */
function Logo({ dark }: { dark?: boolean }) {
  return (
    <span className="text-xl font-extrabold tracking-tight" style={{ color: dark ? '#fff' : INK }}>
      Nepal<span style={{ color: RED }}>Buddy</span>
    </span>
  )
}
function Primary({ label = 'Start exploring' }: { label?: string }) {
  return (
    <button className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold text-white" style={{ background: RED }}>
      {label} <ArrowRight size={18} />
    </button>
  )
}
function Outline({ label, dark }: { label: string; dark?: boolean }) {
  return (
    <button className="rounded-full border px-6 py-3.5 font-semibold" style={dark ? { borderColor: 'rgba(255,255,255,.35)', color: '#fff' } : { borderColor: LINE, color: INK }}>
      {label}
    </button>
  )
}
function Kicker({ children, color = RED }: { children: React.ReactNode; color?: string }) {
  return <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em]" style={{ color }}>{children}</p>
}
function TopNav({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const dark = variant === 'dark'
  return (
    <nav className="flex items-center justify-between px-6 py-5 sm:px-10" style={{ fontFamily: 'Plus Jakarta Sans' }}>
      <Logo dark={dark} />
      <div className={`hidden gap-7 text-sm font-medium md:flex ${dark ? 'text-white/85' : ''}`} style={dark ? {} : { color: MUTE }}>
        <span>Explore</span><span>Treks</span><span>Stays</span><span>Info</span>
      </div>
      <button className="rounded-full px-5 py-2 text-sm font-semibold text-white" style={{ background: RED }}>Get started</button>
    </nav>
  )
}
const FONT = { fontFamily: 'Plus Jakarta Sans' } as const

function Concept({ id }: { id: number }) {
  const C = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20][id - 1]
  return <C />
}

/* 01 Centered */
function C1() {
  return (
    <div className="min-h-[88vh] bg-white" style={{ ...FONT, color: INK }}>
      <TopNav />
      <div className="mx-auto max-w-3xl px-6 pt-10 text-center">
        <Kicker>Plan your trek with confidence</Kicker>
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[1.02]">Explore Nepal,<br />the simple way</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg" style={{ color: MUTE }}>Routes, permits, budgets and safety for every trek, temple and trail.</p>
        <div className="mt-8 flex items-center justify-center gap-3"><Primary /><Outline label="Plan a trip" /></div>
      </div>
      <div className="mx-auto mt-12 max-w-5xl px-6"><img src={IMG('everest-base-camp')} alt="" className="aspect-[21/9] w-full rounded-3xl object-cover" /></div>
    </div>
  )
}

/* 02 Split Right */
function C2() {
  return (
    <div className="min-h-[88vh] bg-white" style={{ ...FONT, color: INK }}>
      <TopNav />
      <div className="grid items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-2 lg:py-16">
        <div>
          <Kicker>The Himalaya, simplified</Kicker>
          <h1 className="text-[clamp(2.5rem,5.5vw,4.5rem)] font-extrabold leading-[1.0]">Big mountains.<br />Simple planning.</h1>
          <p className="mt-6 max-w-md text-lg" style={{ color: MUTE }}>Everything you need before you fly — in one clear place.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Primary /><Outline label="How it works" /></div>
        </div>
        <img src={IMG('annapurna-base-camp')} alt="" className="aspect-[4/5] w-full rounded-3xl object-cover" />
      </div>
    </div>
  )
}

/* 03 Split Left */
function C3() {
  return (
    <div className="min-h-[88vh] bg-white" style={{ ...FONT, color: INK }}>
      <TopNav />
      <div className="grid items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-2 lg:py-16">
        <img src={IMG('manaslu-circuit')} alt="" className="order-2 aspect-[4/5] w-full rounded-3xl object-cover lg:order-1" />
        <div className="order-1 lg:order-2">
          <Kicker color={BLUE}>Guided by locals</Kicker>
          <h1 className="text-[clamp(2.5rem,5.5vw,4.5rem)] font-extrabold leading-[1.0]">From trail<br />to summit.</h1>
          <p className="mt-6 max-w-md text-lg" style={{ color: MUTE }}>Honest route guides, real costs and every permit — so you just walk.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Primary label="Explore treks" /><Outline label="Plan trip" /></div>
        </div>
      </div>
    </div>
  )
}

/* 04 Photo Overlay */
function C4() {
  return (
    <div className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden" style={FONT}>
      <img src={IMG('everest')} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,14,25,.85), rgba(10,14,25,.15) 60%, rgba(10,14,25,.4))' }} />
      <div className="relative"><TopNav variant="dark" /></div>
      <div className="relative px-6 pb-16 text-white sm:px-10">
        <Kicker color="#ff9db0">Featured region · Everest</Kicker>
        <h1 className="text-[clamp(2.75rem,7vw,5.5rem)] font-extrabold leading-[0.98]">Walk beneath<br />the giants.</h1>
        <p className="mt-5 max-w-lg text-lg text-white/80">Sherpa villages, high passes and the roof of the world.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Primary label="Explore Everest" /><Outline label="All regions" dark /></div>
      </div>
    </div>
  )
}

/* 05 Search Hero */
function C5() {
  return (
    <div className="relative flex min-h-[88vh] flex-col overflow-hidden" style={FONT}>
      <img src={IMG('gokyo-lakes')} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ background: 'rgba(10,14,25,.55)' }} />
      <div className="relative"><TopNav variant="dark" /></div>
      <div className="relative flex flex-1 flex-col items-center justify-center px-6 text-center text-white">
        <h1 className="max-w-3xl text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-[1.0]">Where will Nepal take you?</h1>
        <p className="mt-4 text-lg text-white/80">Search 67+ treks, temples, lakes and safaris.</p>
        <div className="mt-8 flex w-full max-w-xl items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-xl">
          <Search size={18} style={{ color: MUTE }} />
          <input className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] focus:outline-none" style={{ color: INK }} placeholder="Try “Everest”, “Pokhara”, “safari”…" readOnly />
          <button className="rounded-full px-6 py-2.5 text-sm font-semibold text-white" style={{ background: RED }}>Search</button>
        </div>
      </div>
    </div>
  )
}

/* 06 Red Banner */
function C6() {
  return (
    <div className="min-h-[88vh]" style={{ ...FONT, background: RED }}>
      <TopNav variant="dark" />
      <div className="grid items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-2 lg:py-16">
        <div className="text-white">
          <h1 className="text-[clamp(2.75rem,6vw,5rem)] font-extrabold leading-[0.98]">Your Nepal<br />adventure<br />starts here.</h1>
          <p className="mt-6 max-w-md text-lg text-white/85">From Everest Base Camp to the lakes of Pokhara — plan it all, free.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="rounded-full bg-white px-7 py-3.5 font-bold" style={{ color: RED }}>Browse destinations</button>
            <Outline label="Plan my trip" dark />
          </div>
        </div>
        <img src={IMG('annapurna-circuit')} alt="" className="aspect-[4/5] w-full rounded-3xl object-cover shadow-2xl" />
      </div>
    </div>
  )
}

/* 07 Navy Panel */
function C7() {
  return (
    <div className="min-h-[88vh]" style={{ ...FONT, background: INK }}>
      <TopNav variant="dark" />
      <div className="grid items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
        <div className="text-white">
          <Kicker color="#ff8da0">The Himalaya, made easy</Kicker>
          <h1 className="text-[clamp(2.75rem,6vw,5rem)] font-extrabold leading-[1.0]">Plan less.<br />Trek more.</h1>
          <p className="mt-6 max-w-md text-lg text-white/70">Routes, permits, costs and safety — calm, clear, in one place.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Primary /><Outline label="How it works" dark /></div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-white/10"><img src={IMG('tilicho-lake')} alt="" className="aspect-[4/5] w-full object-cover" /></div>
      </div>
    </div>
  )
}

/* 08 Asymmetric */
function C8() {
  return (
    <div className="min-h-[88vh] bg-white" style={{ ...FONT, color: INK }}>
      <TopNav />
      <div className="grid gap-8 px-6 py-12 sm:px-10 lg:grid-cols-[1.4fr_1fr] lg:py-14">
        <div>
          <h1 className="text-[clamp(2.75rem,8vw,6.5rem)] font-extrabold leading-[0.92]">Nepal, end<br />to end.</h1>
          <p className="mt-6 max-w-md text-lg" style={{ color: MUTE }}>Every trek, temple, lake and park — mapped, costed and ready to plan.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Primary /><Outline label="Browse" /></div>
          <div className="mt-10 flex gap-8 border-t pt-6" style={{ borderColor: LINE }}>
            {[['67+', 'Journeys'], ['8,849m', 'Everest'], ['14', 'Regions']].map(([a, b]) => (
              <div key={b}><p className="text-2xl font-extrabold" style={{ color: RED }}>{a}</p><p className="text-sm" style={{ color: MUTE }}>{b}</p></div>
            ))}
          </div>
        </div>
        <img src={IMG('pokhara')} alt="" className="h-full min-h-[300px] w-full rounded-3xl object-cover" />
      </div>
    </div>
  )
}

/* 09 Search Card */
function C9() {
  return (
    <div className="relative min-h-[88vh]" style={FONT}>
      <div className="relative h-[62vh] overflow-hidden">
        <img src={IMG('phewa-lake')} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'rgba(10,14,25,.35)' }} />
        <div className="relative"><TopNav variant="dark" /></div>
        <div className="relative px-6 pt-8 text-white sm:px-10">
          <h1 className="max-w-2xl text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold leading-[1.0]">Find your next trail in Nepal</h1>
        </div>
      </div>
      <div className="mx-auto -mt-16 max-w-4xl px-6">
        <div className="rounded-3xl bg-white p-6 shadow-2xl" style={{ color: INK }}>
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            {['Where to?', 'When?'].map((p) => (
              <div key={p} className="flex items-center gap-2 rounded-2xl border px-4 py-3" style={{ borderColor: LINE }}>
                <MapPin size={16} style={{ color: RED }} /><input className="w-full bg-transparent text-sm focus:outline-none" placeholder={p} readOnly />
              </div>
            ))}
            <button className="rounded-2xl px-7 py-3 font-semibold text-white" style={{ background: RED }}>Search</button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-sm" style={{ color: MUTE }}>
            {['Everest', 'Annapurna', 'Day hikes', 'Safari', 'Temples'].map((t) => (
              <span key={t} className="rounded-full border px-3 py-1" style={{ borderColor: LINE }}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* 10 Side Nav */
function C10() {
  return (
    <div className="flex min-h-[88vh] bg-white" style={{ ...FONT, color: INK }}>
      <aside className="hidden w-56 shrink-0 flex-col justify-between border-r p-6 lg:flex" style={{ borderColor: LINE }}>
        <div>
          <Logo />
          <nav className="mt-10 flex flex-col gap-4 text-sm font-semibold" style={{ color: MUTE }}>
            <span style={{ color: RED }}>Explore</span><span>Treks</span><span>Stays</span><span>Permits</span><span>Plan</span>
          </nav>
        </div>
        <p className="text-xs" style={{ color: MUTE }}>© NepalBuddy 2026</p>
      </aside>
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between px-6 py-5 lg:justify-end">
          <span className="lg:hidden"><Logo /></span>
          <button className="rounded-full px-5 py-2 text-sm font-semibold text-white" style={{ background: RED }}>Get started</button>
        </div>
        <div className="grid flex-1 items-center gap-8 px-6 pb-10 sm:px-10 lg:grid-cols-2">
          <div>
            <Kicker>Nepal, organised</Kicker>
            <h1 className="text-[clamp(2.5rem,5vw,4.25rem)] font-extrabold leading-[1.0]">A calmer way to plan the Himalaya.</h1>
            <p className="mt-6 max-w-md text-lg" style={{ color: MUTE }}>Browse by region, days or difficulty — everything in one tidy workspace.</p>
            <div className="mt-8"><Primary /></div>
          </div>
          <img src={IMG('langtang-valley')} alt="" className="aspect-square w-full rounded-3xl object-cover" />
        </div>
      </div>
    </div>
  )
}

/* 11 Bento Grid */
function C11() {
  const tiles = ['pokhara', 'chitwan-national-park', 'muktinath']
  return (
    <div className="min-h-[88vh] bg-white" style={{ ...FONT, color: INK }}>
      <TopNav />
      <div className="px-6 py-8 sm:px-10">
        <div className="grid gap-4 lg:grid-cols-3 lg:grid-rows-2">
          <div className="flex flex-col justify-center rounded-3xl p-8 text-white lg:row-span-2" style={{ background: RED }}>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold leading-[1.0]">Discover Nepal, tile by tile.</h1>
            <p className="mt-4 text-white/85">Treks, lakes, temples and parks — pick where to begin.</p>
            <button className="mt-6 w-fit rounded-full bg-white px-6 py-3 font-bold" style={{ color: RED }}>Start exploring</button>
          </div>
          <div className="relative overflow-hidden rounded-3xl lg:col-span-2">
            <img src={IMG('everest-base-camp')} alt="" className="h-full min-h-[200px] w-full object-cover" />
            <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold">Everest Base Camp</span>
          </div>
          {tiles.map((t) => (
            <div key={t} className="relative overflow-hidden rounded-3xl">
              <img src={IMG(t)} alt="" className="h-full min-h-[160px] w-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* 12 Magazine */
function C12() {
  return (
    <div className="min-h-[88vh] bg-white" style={{ ...FONT, color: INK }}>
      <TopNav />
      <div className="px-6 sm:px-10">
        <div className="border-y py-8" style={{ borderColor: INK }}>
          <h1 className="text-[clamp(3rem,9vw,8rem)] font-extrabold uppercase leading-[0.86] tracking-tight">Discover Nepal</h1>
        </div>
        <div className="grid gap-8 py-10 lg:grid-cols-3">
          <img src={IMG('bhaktapur-durbar-square')} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover" />
          <div>
            <Kicker>The guide</Kicker>
            <p className="text-xl leading-relaxed" style={{ color: INK }}>From the temples of the Kathmandu Valley to the world's highest trails — honest routes, real costs and every permit.</p>
            <div className="mt-6"><Primary /></div>
          </div>
          <div className="flex flex-col gap-4 border-l pl-8" style={{ borderColor: LINE }}>
            {[['67+', 'Journeys mapped'], ['14', 'Regions covered'], ['Free', 'To plan & save']].map(([a, b]) => (
              <div key={b}><p className="text-3xl font-extrabold" style={{ color: RED }}>{a}</p><p className="text-sm" style={{ color: MUTE }}>{b}</p></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* 13 Hero Card */
function C13() {
  return (
    <div className="min-h-[88vh] px-5 py-6 sm:px-8" style={{ ...FONT, background: PAPER }}>
      <div className="relative overflow-hidden rounded-[2.5rem]">
        <img src={IMG('rara-lake')} alt="" className="h-[82vh] w-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,14,25,.8), rgba(10,14,25,.1) 55%)' }} />
        <div className="absolute inset-x-0 top-0"><TopNav variant="dark" /></div>
        <div className="absolute inset-x-0 bottom-0 p-8 text-white sm:p-12">
          <Kicker color="#ff9db0">Hidden Nepal</Kicker>
          <h1 className="max-w-2xl text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-[1.0]">Quiet lakes, high trails, no crowds.</h1>
          <div className="mt-7 flex flex-wrap gap-3"><Primary label="Explore gems" /><Outline label="Plan a trip" dark /></div>
        </div>
      </div>
    </div>
  )
}

/* 14 Type Minimal */
function C14() {
  return (
    <div className="flex min-h-[88vh] flex-col bg-white" style={{ ...FONT, color: INK }}>
      <div className="flex items-center justify-between px-6 py-6 sm:px-10">
        <Logo /><div className="hidden gap-7 text-sm font-semibold md:flex" style={{ color: MUTE }}><span>Explore</span><span>Treks</span><span>Info</span></div>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <h1 className="max-w-4xl text-[clamp(2.75rem,7vw,6rem)] font-extrabold leading-[1.0]">
          Everything you need to{' '}
          <span className="relative whitespace-nowrap">trek Nepal<span className="absolute -bottom-1 left-0 h-1.5 w-full rounded-full" style={{ background: RED }} /></span>
        </h1>
        <p className="mt-7 max-w-xl text-lg" style={{ color: MUTE }}>One simple place for routes, permits, costs and safety.</p>
        <div className="mt-8"><Primary /></div>
      </div>
      <div className="flex gap-3 overflow-hidden px-6 pb-8">
        {['everest', 'pokhara', 'muktinath', 'phewa-lake', 'upper-mustang'].map((s) => (
          <img key={s} src={IMG(s)} alt="" className="h-24 flex-1 rounded-xl object-cover" />
        ))}
      </div>
    </div>
  )
}

/* 15 Type + Bleed */
function C15() {
  return (
    <div className="relative min-h-[88vh] overflow-hidden bg-white" style={{ ...FONT, color: INK }}>
      <TopNav />
      <div className="relative px-6 pt-8 sm:px-10">
        <h1 className="text-[clamp(3rem,12vw,10rem)] font-extrabold uppercase leading-[0.85] tracking-tight">
          Trek<br />Nepal<span style={{ color: RED }}>.</span>
        </h1>
        <p className="mt-6 max-w-sm text-lg" style={{ color: MUTE }}>Honest route guides, real costs and every permit — in one place.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Primary /><Outline label="Browse" /></div>
      </div>
      <img src={IMG('muktinath')} alt="" className="pointer-events-none absolute -right-10 bottom-0 hidden h-[70%] w-[42%] rounded-l-[3rem] object-cover lg:block" />
    </div>
  )
}

/* 16 Stat Bar */
function C16() {
  return (
    <div className="relative flex min-h-[88vh] flex-col overflow-hidden" style={FONT}>
      <img src={IMG('upper-mustang')} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,14,25,.9), rgba(10,14,25,.2) 55%, rgba(10,14,25,.45))' }} />
      <div className="relative"><TopNav variant="dark" /></div>
      <div className="relative flex flex-1 items-center px-6 sm:px-10">
        <div className="text-white">
          <Kicker color="#ff9db0">Upper Mustang</Kicker>
          <h1 className="max-w-2xl text-[clamp(2.75rem,6vw,5rem)] font-extrabold leading-[1.0]">The last forbidden kingdom.</h1>
          <div className="mt-7"><Primary label="Explore the route" /></div>
        </div>
      </div>
      <div className="relative grid grid-cols-2 gap-px border-t border-white/15 sm:grid-cols-4" style={{ background: 'rgba(255,255,255,.12)' }}>
        {[['10 days', 'Typical trek'], ['3,840m', 'Max altitude'], ['Spring/Autumn', 'Best season'], ['Restricted', 'Permit']].map(([a, b]) => (
          <div key={b} className="px-5 py-5 text-white" style={{ background: 'rgba(10,14,25,.65)' }}>
            <p className="text-lg font-bold">{a}</p><p className="text-sm text-white/60">{b}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/* 17 Diagonal */
function C17() {
  return (
    <div className="relative min-h-[88vh] overflow-hidden bg-white" style={{ ...FONT, color: INK }}>
      <div className="absolute inset-y-0 left-0 w-full lg:w-[58%]" style={{ background: INK, clipPath: 'polygon(0 0, 100% 0, 85% 100%, 0 100%)' }} />
      <img src={IMG('annapurna-base-camp')} alt="" className="absolute inset-y-0 right-0 hidden h-full w-[48%] object-cover lg:block" />
      <div className="relative"><TopNav variant="dark" /></div>
      <div className="relative flex min-h-[70vh] items-center px-6 sm:px-10">
        <div className="max-w-xl text-white">
          <Kicker color="#ff9db0">Plan with confidence</Kicker>
          <h1 className="text-[clamp(2.5rem,5.5vw,4.75rem)] font-extrabold leading-[1.0]">The Himalaya,<br />handled.</h1>
          <p className="mt-6 max-w-md text-lg text-white/75">Routes, permits, budgets and safety — sorted before you fly.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Primary /><Outline label="How it works" dark /></div>
        </div>
      </div>
    </div>
  )
}

/* 18 Search First */
function C18() {
  return (
    <div className="flex min-h-[88vh] flex-col" style={{ ...FONT, background: PAPER, color: INK }}>
      <TopNav />
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-6 flex h-1.5 w-20 overflow-hidden rounded-full">
          <span className="h-full w-1/2" style={{ background: RED }} /><span className="h-full w-1/2" style={{ background: BLUE }} />
        </div>
        <h1 className="max-w-2xl text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[1.0]">Plan any trip in Nepal</h1>
        <div className="mt-8 flex w-full max-w-xl items-center gap-2 rounded-full border bg-white p-1.5 pl-5 shadow-sm" style={{ borderColor: LINE }}>
          <Search size={18} style={{ color: MUTE }} />
          <input className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] focus:outline-none" placeholder="Search a trek, temple, lake or park…" readOnly />
          <button className="rounded-full px-6 py-2.5 text-sm font-semibold text-white" style={{ background: RED }}>Search</button>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
          {[['Treks', Mountain], ['Day hikes', Compass], ['Temples', MapPin], ['Safari', Clock]].map(([t, Ic]: any) => (
            <span key={t} className="inline-flex items-center gap-1.5 rounded-full border bg-white px-4 py-2 font-medium" style={{ borderColor: LINE }}>
              <Ic size={14} style={{ color: RED }} /> {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/* 19 Cards First */
function C19() {
  const cards = [
    { s: 'everest-base-camp', n: 'Everest Base Camp', m: '12–14 days' },
    { s: 'pokhara', n: 'Pokhara', m: 'Lakeside' },
    { s: 'chitwan-national-park', n: 'Chitwan Safari', m: 'Wildlife' },
  ]
  return (
    <div className="min-h-[88vh] bg-white" style={{ ...FONT, color: INK }}>
      <TopNav />
      <div className="px-6 py-10 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="max-w-xl text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[1.0]">Start with a destination.</h1>
          <Primary label="See all 67+" />
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {cards.map((c) => (
            <div key={c.s} className="group overflow-hidden rounded-3xl border" style={{ borderColor: LINE }}>
              <img src={IMG(c.s)} alt="" className="aspect-[4/3] w-full object-cover" />
              <div className="p-5">
                <h3 className="text-lg font-bold">{c.n}</h3>
                <p className="mt-1 text-sm" style={{ color: MUTE }}>{c.m}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: RED }}>View route <ArrowRight size={15} /></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* 20 Banner + Band */
function C20() {
  return (
    <div className="min-h-[88vh] bg-white" style={{ ...FONT, color: INK }}>
      <div className="relative h-[60vh] overflow-hidden">
        <img src={IMG('kanchenjunga-base-camp-trek')} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'rgba(10,14,25,.4)' }} />
        <div className="relative"><TopNav variant="dark" /></div>
        <div className="relative flex h-[44vh] items-center px-6 sm:px-10">
          <div className="text-white">
            <h1 className="max-w-2xl text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-[1.0]">Nepal, from first step to summit.</h1>
            <div className="mt-6"><Primary /></div>
          </div>
        </div>
      </div>
      <div className="grid gap-6 px-6 py-10 sm:px-10 lg:grid-cols-3">
        {[['Plan the route', 'Day-by-day trails and tea-house intel.'], ['Sort the permits', 'Every permit and fee, before you fly.'], ['Travel safe', 'Altitude, weather and emergency numbers.']].map(([t, d]) => (
          <div key={t} className="border-t pt-5" style={{ borderColor: INK }}>
            <h3 className="text-lg font-bold">{t}</h3>
            <p className="mt-1.5 text-sm" style={{ color: MUTE }}>{d}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
