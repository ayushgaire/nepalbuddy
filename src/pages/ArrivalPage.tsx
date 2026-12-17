import { Link } from 'react-router-dom'
import {
  FileCheck2, PlaneLanding, Smartphone, Banknote, Car, Bus, Info, PlaneTakeoff,
  ArrowRight, ExternalLink, BadgeCheck, type LucideIcon,
} from 'lucide-react'
import Seo from '@/components/Seo'
import {
  ARRIVAL_STAGES, PHASE_LABEL, ARRIVAL_CHECKED_ISO,
  type ArrivalPhase, type ArrivalStage,
} from '@/data/arrival'

/* Landing → Takeoff: the flagship arrival guide.
   A single honest walkthrough from the airport to the flight home — grouped by
   phase, every figure sourced and dated (no fake live freshness). See
   data/arrival.ts for the sourcing rules. */

const ICONS: Record<ArrivalStage['icon'], LucideIcon> = {
  FileCheck2, PlaneLanding, Smartphone, Banknote, Car, Bus, Info, PlaneTakeoff,
}

const PHASE_ORDER: ArrivalPhase[] = ['before', 'airport', 'ground', 'depart']

function fmtDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ArrivalPage() {
  const byPhase = PHASE_ORDER.map((phase) => ({
    phase,
    stages: ARRIVAL_STAGES.filter((s) => s.phase === phase),
  })).filter((g) => g.stages.length > 0)

  return (
    <div className="bg-paper text-ink">
      <Seo
        path="/arrival"
        title="Landing → Takeoff — your Nepal arrival guide"
        description="From the Kathmandu airport taxi to the flight home: visa, SIM, money, transport and the small things — real, sourced and dated."
        type="article"
      />

      {/* Hero */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="mb-2 inline-flex items-center gap-2 text-[13px] font-semibold text-brand-600">
            <PlaneLanding size={15} /> The flagship guide
          </p>
          <h1
            className="text-[34px] font-bold leading-[1.05] text-ink sm:text-[48px]"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            Landing → Takeoff
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted sm:text-[17px]">
            Your whole trip, guided — from the moment you step off the plane at Tribhuvan to the
            day you fly home. The taxi, the SIM, the money, the visa, the small things nobody
            tells you. Every figure is real and sourced, so you arrive knowing what to expect.
          </p>
          <p className="mt-5 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-faint">
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-500/10 px-2.5 py-1 font-semibold text-brand-700">
              <BadgeCheck size={13} /> Checked {fmtDate(ARRIVAL_CHECKED_ISO)}
            </span>
            <span>Fees and prices drift — each step links its source so you can confirm.</span>
          </p>
        </div>
      </section>

      {/* The journey */}
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {byPhase.map((group, gi) => (
          <section key={group.phase} className={gi > 0 ? 'mt-12' : ''} aria-label={PHASE_LABEL[group.phase]}>
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[12px] font-bold tabular-nums text-paper">
                {gi + 1}
              </span>
              <h2
                className="text-[20px] font-bold text-ink sm:text-[22px]"
                style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
              >
                {PHASE_LABEL[group.phase]}
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {group.stages.map((stage) => (
                <StageCard key={stage.id} stage={stage} />
              ))}
            </div>
          </section>
        ))}

        {/* Footer: honest, dated, CTA back to planning */}
        <div className="mt-12 rounded-token-xl border border-line bg-surface p-5 sm:p-6">
          <p className="text-[12.5px] leading-relaxed text-faint">
            Everything here was checked on {fmtDate(ARRIVAL_CHECKED_ISO)}. Visa rules, fees and
            fares change, and some figures are traveller-reported ranges rather than official
            rates — treat them as a guide and confirm with each step’s source before you rely on
            it. We’d rather show an honest range than a fake-precise number.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/permits"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-brand-600"
            >
              Permits & costs <ArrowRight size={15} />
            </Link>
            <Link
              to="/plan"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-[13px] font-bold text-ink transition hover:border-brand-500/40 hover:text-brand-600"
            >
              Build your trip <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function StageCard({ stage }: { stage: ArrivalStage }) {
  const Icon = ICONS[stage.icon]
  return (
    <article className="flex h-full flex-col rounded-token-xl border border-line bg-surface p-5">
      <div className="mb-3 flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-token-lg bg-brand-500/10 text-brand-600">
          <Icon size={20} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[16px] font-bold leading-tight text-ink">{stage.title}</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">{stage.tagline}</p>
        </div>
      </div>

      {/* Facts */}
      <dl className="mt-1 grid grid-cols-2 gap-2">
        {stage.facts.map((f) => (
          <div key={f.label} className="rounded-token-lg border border-line bg-paper px-3 py-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-faint">{f.label}</dt>
            <dd className="mt-0.5 text-[14px] font-bold tabular-nums text-ink">{f.value}</dd>
            {f.note && <dd className="mt-0.5 text-[11px] leading-snug text-faint">{f.note}</dd>}
          </div>
        ))}
      </dl>

      {/* Tips */}
      {stage.tips && stage.tips.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {stage.tips.map((tip, i) => (
            <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed text-muted">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand-500" aria-hidden />
              {tip}
            </li>
          ))}
        </ul>
      )}

      {/* Sources */}
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3.5 text-[11.5px] text-faint">
        <span className="font-semibold">Source:</span>
        {stage.sources.map((s) => (
          <a
            key={s.url}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-brand-600 underline-offset-2 hover:underline"
          >
            {s.label} <ExternalLink size={11} />
          </a>
        ))}
      </div>
    </article>
  )
}
