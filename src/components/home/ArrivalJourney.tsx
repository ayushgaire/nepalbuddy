import { Link } from 'react-router-dom'
import { FileCheck2, PlaneLanding, Car, PlaneTakeoff, ArrowRight, type LucideIcon } from 'lucide-react'

/* Homepage entry for the flagship "Landing → Takeoff" arrival guide.
   A single editorial band — copy on one side, the four-phase journey on the
   other — that leads to the full sourced guide at /arrival. The real figures
   live on that page; this teaser stays conceptual so nothing drifts out of sync. */

const STEPS: { icon: LucideIcon; label: string; blurb: string }[] = [
  { icon: FileCheck2, label: 'Before you land', blurb: 'Visa on arrival, sorted in advance' },
  { icon: PlaneLanding, label: 'At the airport', blurb: 'SIM, cash and the taxi — in order' },
  { icon: Car, label: 'On the ground', blurb: 'Getting around, money, the small things' },
  { icon: PlaneTakeoff, label: 'Flying home', blurb: 'A calm last day, not a rushed one' },
]

export default function ArrivalJourney() {
  return (
    <section className="pb-14 sm:pb-16" aria-labelledby="arrival-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-token-xl border border-line bg-surface">
          <div className="grid lg:grid-cols-5">
            {/* Copy */}
            <div className="p-6 sm:p-8 lg:col-span-3">
              <p className="mb-2 inline-flex items-center gap-2 text-[13px] font-semibold text-brand-600">
                <PlaneLanding size={15} /> Flagship guide
              </p>
              <h2
                id="arrival-heading"
                className="max-w-lg text-[26px] font-bold leading-tight text-ink sm:text-[32px]"
                style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
              >
                From landing to takeoff — the whole trip, guided
              </h2>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
                Step off the plane at Kathmandu knowing exactly what to do: the visa, the SIM, the
                money, the airport taxi, getting between cities, and the small things nobody tells
                you. Real figures, every one sourced and dated.
              </p>
              <Link
                to="/arrival"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-5 py-2.5 text-[14px] font-bold text-white transition hover:bg-brand-600"
              >
                Open the arrival guide <ArrowRight size={16} />
              </Link>
            </div>

            {/* The four-phase journey */}
            <ol className="border-t border-line bg-paper p-6 sm:p-8 lg:col-span-2 lg:border-l lg:border-t-0">
              {STEPS.map((s, i) => (
                <li key={s.label} className="relative flex gap-3 pb-5 last:pb-0">
                  {i < STEPS.length - 1 && (
                    <span aria-hidden className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-line" />
                  )}
                  <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-brand-600">
                    <s.icon size={16} />
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-[13.5px] font-bold text-ink">{s.label}</p>
                    <p className="text-[12.5px] leading-snug text-faint">{s.blurb}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
