import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, ZoomControl, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { JourneyStop } from '@/lib/journeys'
import TileNotice from '@/components/map/TileNotice'
import { hasCoords, useTileStatus, whenSized } from '@/components/map/mapSafety'

/* The route of one journey: numbered stops joined in order. Stops of the
   active day are lifted; tapping a pin calls onPick so the day list can follow. */

const TERRACOTTA = '#3b5572' // name kept; slate blue since Dec 2026
const BRASS = '#b08a4f'
const INK = '#16181c'

function numberedPin(n: number, active: boolean) {
  const size = active ? 34 : 28
  const bg = active ? TERRACOTTA : INK
  const ring = active ? `0 0 0 4px rgba(255,255,255,.95), 0 0 0 7px rgba(59,85,114,.35)` : '0 2px 6px rgba(0,0,0,.35)'
  return L.divIcon({
    className: 'nb-journey-pin',
    html: `<span style="display:grid;place-items:center;width:${size}px;height:${size}px;border-radius:999px;
      background:${bg};color:#fff;border:2px solid #fff;box-shadow:${ring};
      font:700 ${active ? 14 : 12}px 'Plus Jakarta Sans',sans-serif">${n}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

function FitTo({ points, focus }: { points: [number, number][]; focus: [number, number][] }) {
  const map = useMap()
  useEffect(() => {
    const target = focus.length ? focus : points
    if (!target.length) return
    return whenSized(map, () => {
      if (target.length === 1) {
        map.flyTo(target[0], Math.max(map.getZoom(), focus.length ? 11 : 9), { duration: 0.6 })
      } else {
        map.flyToBounds(L.latLngBounds(target), { padding: [48, 48], maxZoom: 12, duration: 0.6 })
      }
    })
  }, [map, points, focus])
  return null
}

export default function JourneyMap({
  stops,
  activeDay,
  onPick,
  className = '',
}: {
  stops: JourneyStop[]
  activeDay: number | null
  onPick?: (stop: JourneyStop) => void
  className?: string
}) {
  const mapped = useMemo(() => stops.filter(hasCoords), [stops])
  const line = useMemo(() => mapped.map((s) => [s.lat, s.lng] as [number, number]), [mapped])
  const focus = useMemo(
    () => (activeDay == null ? [] : mapped.filter((s) => s.day === activeDay).map((s) => [s.lat, s.lng] as [number, number])),
    [mapped, activeDay],
  )

  const tiles = useTileStatus()

  if (!mapped.length) {
    return (
      <div className={`grid place-items-center bg-canvas text-sm text-faint ${className}`}>
        This route has no mapped stops yet.
      </div>
    )
  }

  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      <MapContainer
        center={line[0]}
        zoom={8}
        minZoom={6}
        maxZoom={14}
        zoomControl={false}
        scrollWheelZoom={false}
        attributionControl
        className="h-full w-full"
      >
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
          attribution="Tiles &copy; Esri"
          eventHandlers={tiles.handlers}
        />
        <ZoomControl position="bottomright" />
        {line.length > 1 && (
          <>
            <Polyline positions={line} pathOptions={{ color: '#fff', weight: 7, opacity: 0.9 }} />
            <Polyline positions={line} pathOptions={{ color: BRASS, weight: 3.5, dashArray: '2 9', lineCap: 'round' }} />
          </>
        )}
        {mapped.map((s) => {
          const active = activeDay === s.day
          return (
            <Marker
              key={s.slug}
              position={[s.lat, s.lng]}
              icon={numberedPin(s.n, active)}
              zIndexOffset={active ? 500 : 0}
              eventHandlers={{ click: () => onPick?.(s) }}
              keyboard
              title={`${s.n}. ${s.dest.shortName ?? s.dest.name}, day ${s.day + 1}`}
            >
              <Tooltip direction="top" offset={[0, -14]} opacity={1}>
                <span className="text-xs font-bold">
                  {s.n}. {s.dest.shortName ?? s.dest.name}
                </span>
              </Tooltip>
            </Marker>
          )
        })}
        <FitTo points={line} focus={focus} />
      </MapContainer>
      {tiles.failed && <TileNotice />}
    </div>
  )
}
