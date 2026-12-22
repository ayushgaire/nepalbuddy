import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  BadgeCheck, CalendarRange, CheckCircle2, Circle, Compass, MapPin,
  Mountain, RotateCcw, ShieldCheck, TriangleAlert,
} from 'lucide-react'
import Seo from '@/components/Seo'
import { PageHeader } from './HotelsPage'
import { destinations, getDestination } from '@/data/destinations'
import type { Category, Destination } from '@/data/types'
import {
  allItemIds, buildReadiness, MONTH_LABELS, summarize, type GuideLevel, type SeasonFit,
} from '@/lib/readiness'
import { cn } from '@/lib/utils'

const STORAGE_PREFIX = 'nb:ready:v1:'

/** Category order for the picker — the areas that need the most prep first. */
const CATEGORY_ORDER: Category[] = [
  'Treks', 'Day Hikes', 'Adventure', 'Wildlife & Safari', 'Viewpoints',
  'Lakes', 'Religious Sites', 'Heritage & Cities', 'Waterfalls', 'Caves',
]

function loadChecked(slug: string): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + slug)
    const parsed = raw ? JSON.parse(raw) : []
    return new Set(Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

function saveChecked(slug: string, checked: Set<string>) {
  try {
    localStorage.setItem(STORAGE_PREFIX + slug, JSON.stringify([...checked]))
  } catch {
    /* storage unavailable — progress just won't persist */
  }
}

export default function ReadinessPage() {
  const [params, setParams] = useSearchParams()
  const destSlug = params.get('dest') ?? ''
  const monthParam = Number(params.get('month'))
  const month = monthParam >= 1 && monthParam <= 12 ? monthParam : null
  const dest = destSlug ? getDestination(destSlug) : undefined

  const grouped = useMemo(() => {
    const byCat = new Map<Category, Destination[]>()
    for (const d of destinations) {
      const list = byCat.get(d.category) ?? []
      list.push(d)
      byCat.set(d.category, list)
    }
    return CATEGORY_ORDER
      .map((cat) => ({ cat, items: (byCat.get(cat) ?? []).sort((a, b) => a.name.localeCompare(b.name)) }))
      .filter((g) => g.items.length > 0)
  }, [])

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <div className="pt-16">
      <Seo
        title="Trip readiness checklist"
        description="Pick your trek or destination and get a tailored pre-departure checklist for Nepal — permits, the guide rule, altitude, insurance, best season, money and packing."
      />
      <PageHeader
        eyebrow="Before you fly"
        title="Trip readiness checklist"
        subtitle="Choose where you're headed and we'll build the exact pre-departure checklist for it — permits, the guide rule, altitude, insurance, timing, money and packing."
      />

      <div className="container-px py-8">
        {/* Picker */}
        <div className="grid gap-3 rounded-2xl border border-ink-900/[0.06] bg-white p-4 shadow-card sm:grid-cols-[2fr_1fr] sm:p-5">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-500">Where are you going?</span>
            <select
              value={destSlug}
              onChange={(e) => setParam('dest', e.target.value)}
              className="h-11 w-full rounded-xl border border-ink-900/10 bg-white px-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="">Select a trek or destination…</option>
              {grouped.map((g) => (
                <optgroup key={g.cat} label={g.cat}>
                  {g.items.map((d) => (
                    <option key={d.slug} value={d.slug}>{d.name}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-500">Travelling when?</span>
            <select
              value={month ?? ''}
              onChange={(e) => setParam('month', e.target.value)}
              className="h-11 w-full rounded-xl border border-ink-900/10 bg-white px-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="">Any month</option>
              {MONTH_LABELS.map((label, i) => (
                <option key={label} value={i + 1}>{label}</option>
              ))}
            </select>
          </label>
        </div>

        {dest ? (
          <Checklist key={dest.slug} dest={dest} month={month} />
        ) : (
          <EmptyState />
        )}

        <p className="mt-8 text-xs leading-relaxed text-ink-500">
          Permit fees and trekking rules change and vary by nationality and season — these are indicative.
          Confirm current requirements with the{' '}
          <a href="https://ntb.gov.np" target="_blank" rel="noreferrer" className="underline">Nepal Tourism Board</a>{' '}
          or a licensed agency before you travel.
        </p>
      </div>
    </div>
  )
}

function EmptyState() {
  const suggestions = ['everest-base-camp', 'annapurna-base-camp', 'upper-mustang', 'chitwan-national-park']
    .map(getDestination)
    .filter((d): d is Destination => Boolean(d))
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-ink-900/15 bg-[#f6f4ef] p-8 text-center">
      <Compass size={28} className="mx-auto text-brand-500" />
      <p className="mt-3 text-sm font-medium text-ink-700">Pick a destination above to build your checklist.</p>
      {suggestions.length > 0 && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {suggestions.map((d) => (
            <Link
              key={d.slug}
              to={`/readiness?dest=${d.slug}`}
              className="rounded-full border border-ink-900/10 bg-white px-3 py-1.5 text-sm font-medium text-ink-700 transition hover:border-brand-400 hover:text-brand-600"
            >
              {d.shortName ?? d.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

const GUIDE_STYLES: Record<GuideLevel, string> = {
  'mandatory-agency': 'bg-[#C85A2E]/10 text-[#9a3f1c]',
  mandatory: 'bg-[#C85A2E]/10 text-[#9a3f1c]',
  recommended: 'bg-amber-500/10 text-amber-700',
  optional: 'bg-emerald-500/10 text-emerald-700',
}

const FIT_STYLES: Record<SeasonFit, { label: string; className: string } | null> = {
  ideal: { label: 'Ideal season', className: 'bg-emerald-500/10 text-emerald-700' },
  shoulder: { label: 'Shoulder season', className: 'bg-amber-500/10 text-amber-700' },
  off: { label: 'Off season', className: 'bg-[#C85A2E]/10 text-[#9a3f1c]' },
  'year-round': { label: 'Year-round', className: 'bg-emerald-500/10 text-emerald-700' },
  unknown: null,
}

function Checklist({ dest, month }: { dest: Destination; month: number | null }) {
  const sections = useMemo(() => buildReadiness(dest, month), [dest, month])
  const summary = useMemo(() => summarize(dest, month), [dest, month])
  const ids = useMemo(() => allItemIds(sections), [sections])

  const [checked, setChecked] = useState<Set<string>>(() => loadChecked(dest.slug))
  useEffect(() => { saveChecked(dest.slug, checked) }, [dest.slug, checked])

  const doneCount = ids.filter((id) => checked.has(id)).length
  const total = ids.length
  const pct = total ? Math.round((doneCount / total) * 100) : 0

  const toggle = (id: string) => {
    setChecked((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const fit = FIT_STYLES[summary.fit]

  return (
    <div className="mt-6">
      {/* Summary + progress */}
      <div className="rounded-2xl border border-ink-900/[0.06] bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold text-ink-900">{dest.name}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-500">
              <span className="inline-flex items-center gap-1"><MapPin size={13} /> {dest.region}</span>
              {dest.difficulty && <span className="inline-flex items-center gap-1"><Mountain size={13} /> {dest.difficulty}</span>}
              {summary.altitudeM != null && <span>Max {summary.altitudeM.toLocaleString()}m</span>}
              {dest.durationDays && <span>{dest.durationDays}</span>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold', GUIDE_STYLES[summary.guide.level])}>
              <ShieldCheck size={12} /> {summary.guide.label}
            </span>
            {fit && (
              <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold', fit.className)}>
                <CalendarRange size={12} /> {fit.label}
              </span>
            )}
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-ink-700">
              {doneCount === total && total > 0 ? 'Ready to go' : `${doneCount} of ${total} done`}
            </span>
            <button
              type="button"
              onClick={() => setChecked(new Set())}
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-ink-900"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink-900/[0.08]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Checklist progress">
            <div
              className={cn('h-full rounded-full transition-[width] duration-300', doneCount === total && total > 0 ? 'bg-emerald-500' : 'bg-brand-500')}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Guide callout for restricted / mandatory areas */}
      {(summary.guide.level === 'mandatory' || summary.guide.level === 'mandatory-agency') && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#C85A2E]/20 bg-[#C85A2E]/[0.06] p-4">
          <TriangleAlert size={18} className="mt-0.5 shrink-0 text-[#C85A2E]" />
          <p className="text-sm leading-relaxed text-ink-700">
            {summary.guide.detail}{' '}
            <Link to="/agencies" className="font-semibold text-brand-600 underline underline-offset-2">Find a registered agency →</Link>
          </p>
        </div>
      )}

      {/* Sections */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {sections.map((section) => (
          <section key={section.id} className="rounded-2xl border border-ink-900/[0.06] bg-white p-5 shadow-card">
            <h3 className="mb-3 font-display text-lg font-bold text-ink-900">{section.title}</h3>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const isOn = checked.has(item.id)
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => toggle(item.id)}
                      aria-pressed={isOn}
                      className="flex w-full items-start gap-3 rounded-xl p-2 text-left transition hover:bg-ink-900/[0.03]"
                    >
                      {isOn
                        ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                        : <Circle size={18} className="mt-0.5 shrink-0 text-ink-300" />}
                      <span className="min-w-0">
                        <span className={cn('block text-sm font-medium', isOn ? 'text-ink-400 line-through' : 'text-ink-800')}>
                          {item.label}
                        </span>
                        {item.detail && <span className="mt-0.5 block text-xs leading-relaxed text-ink-500">{item.detail}</span>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      {/* Next steps */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link to={`/destinations/${dest.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700">
          <Compass size={15} /> View {dest.shortName ?? dest.name}
        </Link>
        <Link to={`/plan?add=${dest.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 bg-white px-4 py-2 text-sm font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-600">
          <BadgeCheck size={15} /> Add to a day-by-day plan
        </Link>
        <Link to="/permits" className="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 bg-white px-4 py-2 text-sm font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-600">
          <ShieldCheck size={15} /> Full permit reference
        </Link>
      </div>
    </div>
  )
}
