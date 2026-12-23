import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { forexOnce } from '@/lib/live'
import { cn } from '@/lib/utils'

const NRB = 'https://www.nrb.org.np/forex'

/* Money in, rupees out, at today's Nepal Rastra Bank buying rate.
   Tap the arrows to go the other way. Shows nothing invented when NRB is down. */
export default function RupeeConverter({ tone = 'light', className = '' }: { tone?: 'light' | 'dark'; className?: string }) {
  const { data, error } = useAsync(forexOnce)
  const [iso, setIso] = useState('USD')
  const [amount, setAmount] = useState('100')
  const [toNpr, setToNpr] = useState(true)
  const rate = data?.rates.find((r) => r.iso3 === iso)
  const n = Number(amount.replace(/,/g, ''))
  const out = rate && Number.isFinite(n) ? (toNpr ? n * rate.perOne : n / rate.perOne) : null
  const dark = tone === 'dark'
  const field = cn(
    'min-h-10 rounded-lg border px-2.5 text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
    dark ? 'border-white/15 bg-white/10 text-white' : 'border-line bg-paper text-ink-900',
  )

  if (error && !data) {
    return (
      <p className={cn('text-[13px]', dark ? 'text-white/70' : 'text-muted', className)}>
        Rates are unavailable right now. <a href={NRB} target="_blank" rel="noreferrer" className="font-semibold underline">See Nepal Rastra Bank</a>
      </p>
    )
  }

  const currency = (
    <select aria-label="Currency" value={iso} onChange={(e) => setIso(e.target.value)} className={cn(field, 'cursor-pointer')}>
      {(data?.rates ?? [{ iso3: 'USD' }]).map((r) => <option key={r.iso3} value={r.iso3} className="text-ink-900">{r.iso3}</option>)}
    </select>
  )
  const npr = <span className={cn(field, 'inline-flex items-center')}>NPR</span>

  return (
    <div className={className}>
      <div className="flex items-center gap-1.5">
        <input
          inputMode="decimal"
          aria-label="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))}
          className={cn(field, 'w-20 min-w-0 flex-1 tabular-nums')}
        />
        {toNpr ? currency : npr}
        <button
          type="button"
          onClick={() => setToNpr(!toNpr)}
          aria-label="Swap direction"
          className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-full transition', dark ? 'hover:bg-white/10' : 'hover:bg-canvas')}
        >
          <ArrowLeftRight size={15} aria-hidden />
        </button>
        {toNpr ? npr : currency}
      </div>
      <p className={cn('mt-2 text-[22px] font-bold tabular-nums leading-none', dark ? 'text-white' : 'text-ink-900')} aria-live="polite">
        {out == null ? '…' : `${toNpr ? 'Rs ' : `${iso} `}${out.toLocaleString('en-US', { maximumFractionDigits: toNpr ? 0 : 2 })}`}
      </p>
      {data && (
        <p className={cn('mt-1 text-[11px]', dark ? 'text-white/55' : 'text-faint')}>
          <a href={NRB} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">Nepal Rastra Bank</a> buying rate, {data.date}
        </p>
      )}
    </div>
  )
}
