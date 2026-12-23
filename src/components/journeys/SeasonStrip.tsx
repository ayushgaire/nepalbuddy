import { goodMonths, MONTH_SHORT, nepalMonth } from '@/lib/journeys'
import { cn } from '@/lib/utils'

/* Twelve months at a glance: the route's good months filled in, this month
   ringed. Read straight from the route's own best-season note. */
export default function SeasonStrip({ bestSeason, tone = 'light' }: { bestSeason?: string; tone?: 'light' | 'dark' }) {
  const good = goodMonths(bestSeason)
  if (!good) return null
  const now = nepalMonth()
  return (
    <div>
      <ol className="grid grid-cols-12 gap-1" aria-label="Best months to go">
        {MONTH_SHORT.map((m, i) => (
          <li
            key={m}
            className={cn(
              'grid h-8 place-items-center rounded-md text-[10px] font-bold sm:text-[11px]',
              good.has(i)
                ? 'bg-emerald-600 text-white'
                : tone === 'dark' ? 'bg-white/10 text-white/60' : 'bg-canvas text-faint ring-1 ring-line',
              i === now && 'ring-2 ring-brass-300 ring-offset-1 ring-offset-transparent',
            )}
          >
            <span>{m[0]}</span>
            <span className="sr-only">
              {m}: {good.has(i) ? 'good' : 'not ideal'}
              {i === now ? ' (this month)' : ''}
            </span>
          </li>
        ))}
      </ol>
      <p className={cn('mt-1.5 text-[12px] font-semibold', tone === 'dark' ? 'text-white/80' : 'text-muted')}>
        {good.has(now) ? `${MONTH_SHORT[now]} is a good month for this route.` : `${MONTH_SHORT[now]} is outside this route’s best months.`}
      </p>
    </div>
  )
}
