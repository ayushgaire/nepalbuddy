import { Link } from 'react-router-dom'
import { FileText } from 'lucide-react'
import { PRICE_CHECKED_ISO, admissionPrices, transportFares } from '@/data/travelPrices'
import { PERMIT_LINKS, hubFor, relatedPermits, visaPermit } from '@/lib/destinationHub'
import { formatVerified } from '@/lib/trust'
import type { Destination, Permit } from '@/data/types'
import TrekToolsLink from '@/components/planning/TrekToolsLink'
import { ExternalTextLink, HubSection, card, subheading, textLink } from './ui'

export default function PermitsCostsSection({ dest }: { dest: Destination }) {
  const own = dest.permits ?? []
  const related = relatedPermits(dest)
  const hub = hubFor(dest)
  const hasAdmission = admissionPrices.some((a) => a.slug === dest.slug)
  const prices = [
    ...transportFares.filter((f) => hub && f.between.includes(hub)),
    ...admissionPrices
      .filter((a) => a.slug === dest.slug)
      .map((a) => ({
        title: `${a.name} admission`,
        kind: 'Official fee · per person, per entry',
        rates: a.rates,
        sources: [{ name: 'Nepal Tourism Board', url: a.source }],
      })),
  ]

  return (
    <HubSection
      id="permits"
      eyebrow="Permits & costs"
      title="What you may need to pay for"
      intro="Fees change with season and nationality. Treat every figure as indicative and confirm it at the official source."
    >
      {own.length > 0 && (
        <ul className={`${card} divide-y divide-hub-line`}>
          {own.map((p) => (
            <li key={p.name} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 p-4">
              <div>
                <p className="flex items-center gap-2 font-semibold text-hub-ink">
                  <FileText size={15} className="shrink-0 text-brand-500" aria-hidden /> {p.name}
                </p>
                {p.note && <p className="mt-1 text-sm text-hub-muted">{p.note}</p>}
              </div>
              <span className="text-sm font-bold text-hub-ink">{p.cost}</span>
            </li>
          ))}
        </ul>
      )}
      {own.length === 0 && !hasAdmission && (
        <p className="text-hub-muted">
          We have no entry permit on file for {dest.name} itself. That is not a guarantee there is none: check locally.
        </p>
      )}

      {related && (
        <>
          <h3 className={`mt-8 ${subheading}`}>{related.heading}</h3>
          <ul className="mt-3 grid gap-4 md:grid-cols-2">
            {related.list.map((p) => (
              <PermitCard key={p.slug} permit={p} />
            ))}
          </ul>
        </>
      )}

      {prices.length > 0 && (
        <>
          <h3 className={`mt-8 ${subheading}`}>Published prices</h3>
          <ul className="mt-3 grid gap-4 md:grid-cols-2">
            {prices.map((entry) => (
              <li key={entry.title} className={`${card} p-5`}>
                <h4 className="font-bold text-hub-ink">{entry.title}</h4>
                <p className="text-[13px] text-hub-muted">{entry.kind}</p>
                <dl className="mt-3 divide-y divide-hub-line">
                  {entry.rates.map((rate) => (
                    <div key={rate.label} className="flex justify-between gap-3 py-2 text-sm text-hub-ink">
                      <dt>{rate.label}</dt>
                      <dd className="shrink-0 font-bold">{rate.amount === 0 ? 'Free' : `NPR ${rate.amount.toLocaleString('en-US')}`}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-2 text-xs text-hub-muted">Checked {formatVerified(PRICE_CHECKED_ISO)}</p>
                {entry.sources.map((s) => (
                  <ExternalTextLink key={s.url} href={s.url}>{s.name}</ExternalTextLink>
                ))}
              </li>
            ))}
          </ul>
        </>
      )}

      {visaPermit && (
        <>
          <h3 className={`mt-8 ${subheading}`}>Entering Nepal</h3>
          <p className="mt-1 text-sm text-hub-muted">Indian citizens are exempt and SAARC nationals get a free visa.</p>
          <ul className="mt-3 grid gap-4 md:grid-cols-2">
            <PermitCard permit={visaPermit} />
          </ul>
        </>
      )}

      <TrekToolsLink slug={dest.slug} only={['permits', 'budget']} className="mt-6" />

      <p className="mt-4 flex flex-wrap gap-x-6">
        <Link to="/permits" className={textLink}>All permits and fees</Link>
        <Link to="/prices" className={textLink}>Price guide</Link>
      </p>
    </HubSection>
  )
}

function PermitCard({ permit }: { permit: Permit }) {
  const source = PERMIT_LINKS[permit.slug]
  return (
    <li className={`${card} flex flex-col p-5`}>
      <h4 className="flex items-center gap-2 font-bold text-hub-ink">
        <FileText size={15} className="shrink-0 text-brand-500" aria-hidden /> {permit.name}
      </h4>
      <p className="mt-2 font-display text-lg text-hub-ink">{permit.cost}</p>
      <p className="mt-1 text-sm text-hub-muted">
        Needed for: {permit.requiredFor}. Issued by {permit.issuedBy}.{permit.notes && ` ${permit.notes}`}
      </p>
      {source && (
        <div className="mt-auto pt-2">
          <ExternalTextLink href={source.url}>{source.label}</ExternalTextLink>
        </div>
      )}
    </li>
  )
}
