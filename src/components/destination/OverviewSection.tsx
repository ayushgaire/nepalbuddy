import { Check, Info } from 'lucide-react'
import type { Destination } from '@/data/types'
import { HubSection, card, subheading } from './ui'

export default function OverviewSection({ dest }: { dest: Destination }) {
  return (
    <HubSection id="overview" eyebrow="Overview" title={`About ${dest.name}`}>
      <p className="max-w-3xl text-lg leading-relaxed text-hub-ink">{dest.about ?? dest.summary}</p>
      {dest.highlights && dest.highlights.length > 0 && (
        <>
          <h3 className={`mt-8 ${subheading}`}>Highlights</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {dest.highlights.map((h) => (
              <li key={h} className={`${card} flex items-start gap-2.5 p-4 text-sm font-semibold text-hub-ink`}>
                <Check size={16} className="mt-0.5 shrink-0 text-brand-500" aria-hidden />
                {h}
              </li>
            ))}
          </ul>
        </>
      )}
      {dest.contentStatus === 'needs-detail' && (
        <p className={`${card} mt-6 flex max-w-3xl items-start gap-2 border-dashed p-4 text-sm text-hub-muted`}>
          <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
          This guide is still being expanded. A full narrative and operator-checked details are not written yet.
        </p>
      )}
    </HubSection>
  )
}
