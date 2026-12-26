import { Link } from 'react-router-dom'
import type { PermitLine, TripPermits } from '@/lib/tripPermits'
import { dateFrom, formatDay } from '@/lib/tripDays'
import { ExternalTextLink } from '@/components/destination/ui'
import { card, heading, textLink } from './styles'

function Line({ line }: { line: PermitLine }) {
  const checked = dateFrom(line.fee?.checked ?? null)
  return (
    <li className="border-t border-hub-line py-3 text-sm">
      <p className="font-bold text-hub-ink">{line.name}</p>
      <p className="text-hub-ink">{line.fee?.text ?? 'Price not listed'}</p>
      {line.fee && checked && (
        <p className="text-[13px] text-hub-muted">
          Fee checked {formatDay(checked)} with{' '}
          <a href={line.fee.source.url} target="_blank" rel="noopener noreferrer" className="underline">{line.fee.source.name}</a>
        </p>
      )}
      {line.places.length > 0 && <p className="text-[13px] text-hub-muted">Listed for {line.places.join(', ')}</p>}
      {line.issuedBy && <p className="text-[13px] text-hub-muted">Issued by {line.issuedBy}</p>}
      {line.notes.map((n) => <p key={n} className="text-[13px] text-hub-muted">{n}</p>)}
      {line.link ? (
        <ExternalTextLink href={line.link.url}>{line.link.label}</ExternalTextLink>
      ) : (
        <p className="mt-1 text-[13px] text-hub-muted">No official page on file. Ask a licensed agency or the issuing office.</p>
      )}
    </li>
  )
}

export default function PermitRollup({ permits }: { permits: TripPermits }) {
  const { lines, none, unknown, visa } = permits
  return (
    <section id="permits" aria-labelledby="permits-title" className={`${card} p-4 sm:p-5`}>
      <h2 id="permits-title" className={heading}>Permits and tickets</h2>
      <p className="mt-2 text-sm text-hub-muted">
        From our notes on each destination. A fee appears only when we have checked it. Fees and rules change, so verify them locally before you pay or set out.
      </p>
      {lines.length > 0 ? (
        <ul className="mt-3">{lines.map((l) => <Line key={l.name} line={l} />)}</ul>
      ) : (
        <p className="mt-3 border-t border-hub-line pt-3 text-sm text-hub-muted">
          None of this trip’s destinations has a permit listed.
        </p>
      )}
      {none.length > 0 && (
        <p className="mt-2 text-[13px] text-hub-muted">
          {none.map((n) => `${n.place}: ${n.says.toLowerCase()}`).join('. ')}.
        </p>
      )}
      {unknown.length > 0 && (
        <p className="mt-3 rounded-xl bg-hub-soft px-3 py-2.5 text-[13px] text-hub-ink">
          We have no permit information for {unknown.join(', ')}. That does not mean none is needed.
        </p>
      )}
      {visa && (
        <ul className="mt-4">
          <Line line={visa} />
        </ul>
      )}
      <Link to="/permits" className={textLink}>All permits we list</Link>
    </section>
  )
}
