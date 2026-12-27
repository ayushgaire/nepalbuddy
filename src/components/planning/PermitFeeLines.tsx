import { ExternalLink } from 'lucide-react'
import { readOn, type FeeText } from '@/lib/permitText'

/** A permit's fee with where it came from. Used wherever the site shows one. */
export default function PermitFeeLines({ fees, className = '' }: { fees: FeeText[]; className?: string }) {
  return (
    <ul className={`space-y-2 ${className}`}>
      {fees.map((f) => (
        <li key={f.name}>
          <p className="text-sm font-bold text-ink-900">
            {fees.length > 1 && <span className="font-semibold text-ink-600">{f.name}: </span>}
            {f.text}
          </p>
          {f.source && (
            <a
              href={f.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-start gap-1 py-0.5 text-xs text-ink-600 underline underline-offset-2 hover:text-brand-600"
            >
              <span>{f.source.name}, {readOn(f.source)}</span>
              <ExternalLink size={11} className="mt-0.5 shrink-0" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          {f.conflict && <p className="text-xs text-ink-700">{f.conflict}</p>}
        </li>
      ))}
    </ul>
  )
}
