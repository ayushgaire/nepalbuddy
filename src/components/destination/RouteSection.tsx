import { Mountain } from 'lucide-react'
import ElevationProfile from '@/components/trek/ElevationProfile'
import WidgetBoundary from '@/components/WidgetBoundary'
import TrekToolsLink from '@/components/planning/TrekToolsLink'
import type { Destination } from '@/data/types'
import { HubSection, card, subheading } from './ui'

export default function RouteSection({ dest }: { dest: Destination }) {
  const route = dest.route ?? []
  return (
    <HubSection id="route" eyebrow="Route" title={route.length ? 'Day-by-day route' : 'Route and stops'}>
      <TrekToolsLink slug={dest.slug} only={['altitude']} className="mb-6" />
      {route.length === 0 ? (
        <p className={`${card} border-dashed p-5 text-hub-muted`}>
          A day-by-day itinerary for {dest.name} hasn&apos;t been published yet.
          {dest.durationDays && ` Typical duration is ${dest.durationDays}.`}
          {dest.startPoint && ` Trips start from ${dest.startPoint}.`}
        </p>
      ) : (
        <div className="space-y-8">
          {route.some((s) => s.altitude) && (
            <WidgetBoundary label="The elevation chart" className="rounded-2xl">
              <ElevationProfile route={route} name={dest.name} heading="h3" />
            </WidgetBoundary>
          )}
          <h3 className={subheading}>Stops</h3>
          <ol className="!mt-4">
            {route.map((stop, i) => (
              <li key={`${stop.day}-${stop.name}`} className="relative flex gap-4 pb-5 last:pb-0">
                <div className="flex flex-col items-center">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-500 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  {i < route.length - 1 && <span className="mt-1 w-px flex-1 bg-hub-line" />}
                </div>
                <div className="pb-1">
                  {stop.day && <p className="text-xs font-bold text-hub-forest">{stop.day}</p>}
                  <p className="font-semibold text-hub-ink">{stop.name}</p>
                  {stop.altitude && (
                    <p className="flex items-center gap-1 text-sm text-hub-muted">
                      <Mountain size={13} aria-hidden /> {stop.altitude}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </HubSection>
  )
}
