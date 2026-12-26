import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Calendar, Clock, Gauge, Info, MapPin, Mountain, Share2, type LucideIcon } from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import { cn } from '@/lib/utils'
import WishlistButton from '@/components/WishlistButton'
import { categoryGradient } from '@/lib/images'
import type { Destination } from '@/data/types'
import { card, textLink } from './ui'

/* Only for photos we have looked at; other places are described by name. */
const HERO_ALT: Record<string, string> = {
  pokhara: 'Phewa Lake at Pokhara, with Machhapuchhre and the Annapurna range behind',
}

/* Where the default centre crop would cut off the subject. */
const HERO_CROP: Record<string, string> = {
  pokhara: 'object-[65%_20%]',
}

const overImage = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition'

export default function HubHero({ dest }: { dest: Destination }) {
  return (
    <header>
      <div className="relative flex min-h-[62vh] w-full overflow-hidden bg-ink-950 lg:min-h-[68vh]">
        <SmartImage
          src={dest.image}
          alt={HERO_ALT[dest.slug] ?? dest.name}
          gradient={categoryGradient(dest.category)}
          className="absolute inset-0 h-full w-full"
          imgClassName={cn('motion-safe:animate-ken-burns', HERO_CROP[dest.slug])}
          eager
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" aria-hidden />
        <div className="container-px relative flex w-full flex-col justify-between gap-10 pb-16 pt-6">
          <div className="flex items-center justify-between gap-3">
            <Link to="/explore" className={`${overImage} bg-black/45 text-white hover:bg-black/60`}>
              <ArrowLeft size={16} aria-hidden /> Explore
            </Link>
            <div className="flex gap-2">
              <WishlistButton slug={dest.slug} className="h-11 w-11" />
              <ShareButton title={dest.name} />
            </div>
          </div>

          <div className="max-w-3xl">
            <p className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-white px-3 py-1 text-hub-ink">{dest.category}</span>
              {dest.gem && <span className="rounded-full bg-black/55 px-3 py-1 text-white">Hidden gem</span>}
              <span className="inline-flex items-center gap-1.5 text-sm text-white">
                <MapPin size={15} aria-hidden /> {dest.region}
              </span>
            </p>
            <h1 className="mt-3 font-display text-[44px] font-medium leading-[1.02] tracking-[-0.02em] text-white sm:text-[68px]">
              {dest.name}
            </h1>
            <p className="mt-3 max-w-xl text-lg leading-snug text-white/95">{dest.tagline}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link to={`/plan?add=${dest.slug}`} className={`${overImage} bg-brand-500 text-white hover:bg-brand-700`}>
                Add to my trip plan
              </Link>
              <Link to={`/readiness?dest=${dest.slug}`} className={`${overImage} bg-white text-hub-ink hover:bg-hub-soft`}>
                Check trip readiness
              </Link>
            </div>
          </div>
        </div>
      </div>
      <QuickFacts dest={dest} />
    </header>
  )
}

/* Only facts the record holds: a missing one is left out, never guessed. */
function QuickFacts({ dest }: { dest: Destination }) {
  const facts: { label: string; value?: string; icon: LucideIcon }[] = [
    { label: 'Best season', value: dest.bestSeason, icon: Calendar },
    { label: 'Typical visit', value: dest.durationDays, icon: Clock },
    { label: 'Max altitude', value: dest.maxAltitude, icon: Mountain },
    { label: 'Difficulty', value: dest.difficulty, icon: Gauge },
    { label: 'Starts from', value: dest.startPoint, icon: MapPin },
  ]
  return (
    <div className="container-px relative z-10 -mt-9">
      <div className={`${card} p-4 shadow-desk sm:p-6`}>
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {facts
            .filter((f) => f.value)
            .map(({ label, value, icon: Icon }) => (
              <div key={label}>
                <dt className="flex items-center gap-1.5 text-[13px] text-hub-muted">
                  <Icon size={14} aria-hidden /> {label}
                </dt>
                <dd className="mt-0.5 font-display text-xl text-hub-ink">{value}</dd>
              </div>
            ))}
        </dl>
        <p className="mt-3 flex flex-wrap items-center gap-x-6 border-t border-hub-line pt-2">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${dest.name}, Nepal`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={textLink}
          >
            <MapPin size={14} aria-hidden /> Photos and reviews on Google Maps <ArrowUpRight size={13} aria-hidden />
          </a>
          {dest.officialUrl && (
            <a href={dest.officialUrl} target="_blank" rel="noopener noreferrer" className={textLink}>
              <Info size={14} aria-hidden /> {dest.officialLabel ?? 'Learn more'} <ArrowUpRight size={13} aria-hidden />
            </a>
          )}
        </p>
      </div>
    </div>
  )
}

/* Native share where available, clipboard with a short "copied" note otherwise. */
function ShareButton({ title }: { title: string }) {
  const [status, setStatus] = useState('')

  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      // Rejects when the visitor dismisses the sheet: nothing to report.
      await navigator.share({ title, url }).catch(() => undefined)
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Link copied')
    } catch {
      setStatus('Copy the address bar to share')
    }
    window.setTimeout(() => setStatus(''), 2500)
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={share}
        aria-label="Share"
        className="grid h-11 w-11 place-items-center rounded-full bg-white text-hub-ink shadow-sm transition hover:bg-hub-soft"
      >
        <Share2 size={17} aria-hidden />
      </button>
      <span role="status" className={status ? 'absolute right-0 top-12 z-10 whitespace-nowrap rounded-full bg-ink-950 px-3 py-1.5 text-xs font-semibold text-white shadow-lift' : 'sr-only'}>
        {status}
      </span>
    </div>
  )
}
