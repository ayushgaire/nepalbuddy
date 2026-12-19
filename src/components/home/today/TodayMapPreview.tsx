import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Map as MapIcon, Navigation, BedDouble } from 'lucide-react'
import NepalMap from '@/components/map/NepalMap'
import { destinations } from '@/data/destinations'
import { regionHasStays } from '@/lib/today'
import type { TodayActivity, TodayRegion } from '@/data/today'

function directionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
}

/** Compact map that frames the current picks with numbered pins matching the
 *  recommendation rows. Selection is owned by the parent so hovering a row and
 *  clicking a pin highlight the same place. "Nearby stays" shows only where the
 *  catalogue actually has stays; the map keeps its real provider and tiles. */
export default function TodayMapPreview({
  region,
  picks,
  selectedSlug,
  onSelect,
}: {
  region: TodayRegion
  picks: TodayActivity[]
  selectedSlug: string | null
  onSelect: (slug: string) => void
}) {
  const places = useMemo(
    () =>
      picks
        .map((p) => destinations.find((d) => d.slug === p.slug))
        .filter((d): d is NonNullable<typeof d> => !!d && d.lat != null && d.lng != null),
    [picks],
  )

  const selected = places.find((p) => p.slug === selectedSlug) ?? places[0] ?? null
  const showStays = regionHasStays(region)

  if (places.length === 0) return null

  return (
    <div className="overflow-hidden rounded-token-xl border border-line bg-surface">
      <NepalMap
        places={places}
        selectedSlug={selected?.slug ?? null}
        onSelect={onSelect}
        scrollZoom={false}
        showTooltip
        fullscreen={false}
        colorByCategory={false}
        numbered
        fitToPlaces
        className="h-[240px] w-full sm:h-[300px]"
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-3 text-[12.5px]">
        {selected && (
          <a
            href={directionsUrl(selected.lat!, selected.lng!)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-muted transition hover:text-ink"
          >
            <Navigation size={14} aria-hidden /> Directions
          </a>
        )}
        {showStays && (
          <Link
            to="/hotels"
            className="inline-flex items-center gap-1.5 font-semibold text-muted transition hover:text-ink"
          >
            <BedDouble size={14} aria-hidden /> Nearby stays
          </Link>
        )}
        <Link
          to="/explore"
          className="ml-auto inline-flex items-center gap-1.5 font-semibold text-brand-600 transition hover:text-brand-700"
        >
          <MapIcon size={14} aria-hidden /> Open map
        </Link>
      </div>
    </div>
  )
}
