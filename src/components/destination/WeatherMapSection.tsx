import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Calendar, MapPin } from 'lucide-react'
import NepalMap from '@/components/map/NepalMap'
import { hasCoords } from '@/components/map/mapSafety'
import SmartImage from '@/components/SmartImage'
import WidgetBoundary from '@/components/WidgetBoundary'
import { nearby } from '@/data/destinations'
import { categoryGradient, smallPhoto } from '@/lib/images'
import type { Destination } from '@/data/types'
import LiveWeatherCard from './LiveWeatherCard'
import { HubSection, card, subheading, textLink } from './ui'

export default function WeatherMapSection({ dest }: { dest: Destination }) {
  const navigate = useNavigate()
  const near = useMemo(() => nearby(dest.slug, 6), [dest.slug])
  // Stable, so a section-nav click doesn't move a map the visitor has panned.
  const places = useMemo(() => [dest, ...near], [dest, near])

  return (
    <HubSection id="weather" eyebrow="Weather & map" title={`${dest.name} on the map`}>
      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <WidgetBoundary label="Live weather" link={{ href: 'https://www.dhm.gov.np/', text: 'Nepal weather office' }} className="rounded-2xl">
            <LiveWeatherCard dest={dest} />
          </WidgetBoundary>
          <div className={`${card} flex items-start gap-3 p-5`}>
            <Calendar size={20} className="mt-0.5 shrink-0 text-hub-forest" aria-hidden />
            <div>
              <h3 className="text-base font-bold text-hub-ink">Best time to go</h3>
              <p className="text-sm text-hub-muted">{dest.bestSeason ?? 'No season note on file yet.'}</p>
              <Link to="/when-to-go" className={textLink}>
                Nepal by season
              </Link>
            </div>
          </div>
        </div>

        {hasCoords(dest) ? (
          <div className="isolate overflow-hidden rounded-2xl border border-hub-line">
            <WidgetBoundary
              label="The map"
              link={{ href: `https://www.google.com/maps/search/?api=1&query=${dest.lat},${dest.lng}`, text: 'Open in Google Maps' }}
              className="h-80 lg:h-full"
            >
              <NepalMap
                places={places}
                selectedSlug={dest.slug}
                onSelect={(s) => s !== dest.slug && navigate(`/destinations/${s}`)}
                showTooltip
                className="h-80 w-full lg:h-full lg:min-h-[24rem]"
              />
            </WidgetBoundary>
          </div>
        ) : (
          <div className={`${card} grid min-h-56 place-items-center border-dashed p-6 text-center`}>
            <div>
              <p className="text-hub-muted">{dest.name} isn&apos;t plotted on our map yet.</p>
              <Link to="/explore?view=map" className={textLink}>
                <MapPin size={14} aria-hidden /> Open the Nepal map
              </Link>
            </div>
          </div>
        )}
      </div>

      {near.length > 0 && (
        <>
          <h3 className={`mt-8 ${subheading}`}>Nearby</h3>
          <p className="mt-1 text-sm text-hub-muted">Distances are in a straight line, not by road.</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {near.map((n) => (
              <li key={n.slug}>
                <Link to={`/destinations/${n.slug}`} className={`${card} flex items-center gap-3 p-3 transition hover:border-hub-forest`}>
                  <SmartImage
                    src={smallPhoto(n.slug)}
                    alt=""
                    gradient={categoryGradient(n.category)}
                    className="h-14 w-20 shrink-0 rounded-xl"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug text-hub-ink">{n.shortName ?? n.name}</span>
                    <span className="block text-[13px] text-hub-muted">
                      {n.km < 10 ? n.km.toFixed(1) : Math.round(n.km)} km · {n.category}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </HubSection>
  )
}
