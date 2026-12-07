import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { X, Plus, Calendar, Users, Wallet, Clock, MapPin, Sparkles, Map, Loader2 } from 'lucide-react'
import { useWishlist } from '@/context/WishlistContext'
import { useAuth } from '@/context/AuthContext'
import { getDestination } from '@/data/destinations'
import { categoryGradient } from '@/lib/images'
import SmartImage from '@/components/SmartImage'
import EmptyState from '@/components/EmptyState'
import BookingModal from '@/components/BookingModal'
import { createTrip, addTripItem } from '@/lib/trips'

const durationNum = (s?: string) => (s ? parseInt(s.replace(/[^\d]/g, ''), 10) || 0 : 0)

const SEASON_MONTHS: Record<string, string> = {
  Spring: 'Mar–May', Autumn: 'Oct–Nov', Winter: 'Dec–Feb', Monsoon: 'Jun–Sep',
}
const MONTH_SEASON: Record<string, string> = {
  jan: 'Winter', feb: 'Winter', mar: 'Spring', apr: 'Spring', may: 'Spring', jun: 'Monsoon',
  jul: 'Monsoon', aug: 'Monsoon', sep: 'Autumn', oct: 'Autumn', nov: 'Autumn', dec: 'Winter',
}
const WHENS = ['flexible', 'Spring', 'Autumn', 'Winter', 'Monsoon'] as const

export default function PlanPage() {
  const { saved, toggle } = useWishlist()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [people, setPeople] = useState(2)
  const [when, setWhen] = useState<string>('flexible')
  const [quoting, setQuoting] = useState(false)
  const [savingTrip, setSavingTrip] = useState(false)

  const items = saved.map(getDestination).filter(Boolean)

  async function saveAsTrip() {
    if (!user || items.length === 0) return
    setSavingTrip(true)
    try {
      const trip = await createTrip(user.id, tripLabel)
      await Promise.all(
        items.map((d, i) =>
          addTripItem(trip.id, { kind: 'destination', slug: d!.slug, day_index: null, position: i }),
        ),
      )
      navigate(`/trips/${trip.id}`)
    } catch {
      setSavingTrip(false)
    }
  }

  const tripLabel =
    items.length === 0
      ? 'Custom Nepal trip'
      : `Custom trip — ${items.slice(0, 3).map((d) => d!.name).join(', ')}${
          items.length > 3 ? ` +${items.length - 3} more` : ''
        }`

  // Suggest the season from the user's saved picks, rather than forcing a date.
  const suggested = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const d of items) {
      const ms = (d?.bestSeason ?? '').toLowerCase().match(/jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec/g) ?? []
      for (const m of ms) {
        const s = MONTH_SEASON[m]
        if (s) counts[s] = (counts[s] ?? 0) + 1
      }
    }
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
    return top ? top[0] : 'Autumn'
  }, [items])

  const totals = useMemo(() => {
    let minDays = 0
    let maxDays = 0
    let minBudget = 0
    let maxBudget = 0
    for (const d of items) {
      if (!d) continue
      const nums = (d.durationDays ?? '').match(/\d+/g)?.map(Number) ?? []
      const lo = nums[0] ?? durationNum(d.durationDays) ?? 1
      const hi = nums[1] ?? lo
      minDays += lo
      maxDays += hi
      minBudget += (d.costPerDayMin ?? 0) * lo
      maxBudget += (d.costPerDayMax ?? d.costPerDayMin ?? 0) * hi
    }
    return { minDays, maxDays, minBudget, maxBudget }
  }, [items])

  return (
    <div className="pt-16">
      <div className="border-b border-ink-900/[0.07] bg-white">
        <div className="container-px py-10">
          <p className="eyebrow mb-2 inline-flex items-center gap-2">
            <Sparkles size={14} /> Trip planner
          </p>
          <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">Build your Nepal trip</h1>
          <p className="mt-2 max-w-2xl text-ink-500">
            Add destinations to your shortlist and we'll tally the days and a rough budget. When you're ready,
            request quotes from vetted local agencies.
          </p>
        </div>
      </div>

      <div className="container-px grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        {/* Itinerary */}
        <div>
          {items.length === 0 ? (
            <EmptyState
              icon={Plus}
              title="Your plan is empty"
              description="Add destinations from Explore (or the heart icon) and they'll show up here as your itinerary."
              ctaTo="/explore"
              ctaLabel="Browse destinations"
            />
          ) : (
            <div className="space-y-3">
              {items.map((d, i) => (
                <div key={d!.slug} className="flex gap-4 rounded-2xl border border-ink-900/[0.06] bg-white p-3 shadow-card">
                  <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <SmartImage src={d!.image} alt={d!.name} gradient={categoryGradient(d!.category)} className="h-20 w-28 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1 py-0.5">
                    <Link to={`/destinations/${d!.slug}`} className="font-bold text-ink-900 hover:text-brand-600">
                      {d!.name}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-400">
                      <MapPin size={11} /> {d!.region}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-ink-500">
                      {d!.durationDays && (
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} /> {d!.durationDays}
                        </span>
                      )}
                      {(d!.costPerDayMin || d!.costPerDayMax) && (
                        <span className="inline-flex items-center gap-1">
                          <Wallet size={12} /> ${d!.costPerDayMin}–${d!.costPerDayMax}/day
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => toggle(d!.slug)}
                    aria-label="Remove"
                    className="grid h-8 w-8 shrink-0 place-items-center self-start rounded-full text-ink-400 hover:bg-ink-900/5 hover:text-red-500"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
              <Link
                to="/explore"
                className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-ink-900/15 py-4 text-sm font-semibold text-ink-500 hover:border-brand-400 hover:text-brand-600"
              >
                <Plus size={16} /> Add another destination
              </Link>
            </div>
          )}
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold text-ink-900">Trip summary</h2>
            <div className="mt-4 space-y-3">
              <div>
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink-600">
                  <Calendar size={13} /> When to go
                </span>
                <div className="rounded-xl border border-ink-900/10 bg-[#faf8f5] px-3 py-2.5 text-sm text-ink-600">
                  {items.length ? 'Your picks are clearest in ' : 'Nepal is clearest in '}
                  <span className="font-bold text-brand-600">{suggested}</span>
                  <span className="text-ink-400"> · {SEASON_MONTHS[suggested]}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {WHENS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWhen(w)}
                      className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition ${
                        when === w
                          ? 'border-transparent bg-brand-500 text-white'
                          : 'border-ink-900/10 bg-white text-ink-700 hover:border-brand-300'
                      }`}
                    >
                      {w === 'flexible' ? "I'm flexible" : w}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-ink-400">
                  No fixed date needed — pick a season, or stay flexible and we'll plan around the weather.
                </p>
              </div>
              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink-600">
                  <Users size={13} /> Travellers
                </span>
                <input
                  type="number"
                  min={1}
                  value={people}
                  onChange={(e) => setPeople(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-xl border border-ink-900/10 bg-[#faf8f5] px-3 py-2.5 text-sm focus:border-brand-400 focus:outline-none"
                />
              </label>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-ink-900/5 pt-5 text-sm">
              <Row label="Season" value={when === 'flexible' ? `Flexible · ${suggested}` : when} />
              <Row label="Destinations" value={`${items.length}`} />
              <Row
                label="Estimated days"
                value={items.length ? `${totals.minDays}–${totals.maxDays}` : '—'}
              />
              <Row
                label="Est. budget / person"
                value={totals.maxBudget ? `$${totals.minBudget}–$${totals.maxBudget}` : '—'}
              />
              <Row
                label={`Total (${people} ppl)`}
                value={totals.maxBudget ? `$${totals.minBudget * people}–$${totals.maxBudget * people}` : '—'}
                strong
              />
            </dl>

            {user && (
              <button
                disabled={items.length === 0 || savingTrip}
                onClick={saveAsTrip}
                className="btn-outline mt-5 w-full py-3 disabled:opacity-50"
              >
                {savingTrip ? <Loader2 size={16} className="animate-spin" /> : <Map size={16} />}
                Save as a trip
              </button>
            )}
            <button
              disabled={items.length === 0}
              onClick={() => setQuoting(true)}
              className={`btn-primary w-full py-3 disabled:opacity-50 ${user ? 'mt-3' : 'mt-5'}`}
            >
              Request quotes
            </button>
            <p className="mt-3 text-center text-xs text-ink-400">
              Land-cost estimate (permits, lodging, food, guide) — the same across seasons. A verified
              operator prices your chosen season when they reply. Excludes international flights & gear.
            </p>
          </div>
        </aside>
      </div>

      {quoting && (
        <BookingModal
          subject={{
            kind: 'tour',
            label: items.length
              ? `${tripLabel} · ${when === 'flexible' ? `Flexible (${suggested} suggested)` : when}`
              : tripLabel,
          }}
          onClose={() => setQuoting(false)}
        />
      )}
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-ink-500">{label}</dt>
      <dd className={strong ? 'font-display text-lg font-bold text-brand-600' : 'font-semibold text-ink-800'}>{value}</dd>
    </div>
  )
}
