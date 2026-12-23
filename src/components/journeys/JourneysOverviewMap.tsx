import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, CircleMarker, Tooltip, ZoomControl, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useNavigate } from 'react-router-dom'
import type { Journey, JourneyTheme } from '@/lib/journeys'

export const THEME_COLOR: Record<JourneyTheme, string> = {
  mountains: '#c85a2e',
  wildlife: '#1f7a53',
  heritage: '#003893',
  lakes: '#1c86c4',
}

function Fit({ points }: { points: [number, number][] }) {
  const map = useMap()
  useEffect(() => {
    if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [28, 28], maxZoom: 9 })
    else if (points.length === 1) map.setView(points[0], 9)
  }, [map, points])
  return null
}

/* Every journey as one dot where it starts. Tap a dot to open that journey. */
export default function JourneysOverviewMap({ journeys, className = '' }: { journeys: Journey[]; className?: string }) {
  const navigate = useNavigate()
  const dots = useMemo(
    () =>
      journeys
        .map((j) => ({ j, at: j.mapped[0] }))
        .filter((x): x is { j: Journey; at: NonNullable<Journey['mapped'][number]> } => Boolean(x.at)),
    [journeys],
  )
  const points = useMemo(() => dots.map((d) => [d.at.lat!, d.at.lng!] as [number, number]), [dots])
  return (
    <div className={`isolate overflow-hidden ${className}`}>
      <MapContainer center={[28.2, 84.1]} zoom={7} minZoom={6} maxZoom={12} zoomControl={false} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}" attribution="Tiles &copy; Esri" />
        <ZoomControl position="bottomright" />
        {dots.map(({ j, at }) => (
          <CircleMarker
            key={j.trip.id}
            center={[at.lat!, at.lng!]}
            radius={8}
            pathOptions={{ color: '#fff', weight: 2, fillColor: THEME_COLOR[j.theme], fillOpacity: 0.95 }}
            eventHandlers={{ click: () => navigate(`/journeys/${j.trip.id}`) }}
          >
            <Tooltip direction="top" offset={[0, -6]}>
              <span className="text-xs font-bold">{j.trip.title}</span>
              <span className="block text-[11px]">{j.days} days</span>
            </Tooltip>
          </CircleMarker>
        ))}
        <Fit points={points} />
      </MapContainer>
    </div>
  )
}
