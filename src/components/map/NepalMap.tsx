import { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Tooltip, ZoomControl, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Maximize2, Minimize2 } from 'lucide-react'
import type { Category, Destination } from '@/data/types'
import TileNotice from './TileNotice'
import { hasCoords, useTileStatus, whenSized } from './mapSafety'
import { ACCENT } from '@/lib/palette'


// A distinct, calm colour per category: slate, stone and umber, no neon.
export const CATEGORY_COLOR: Record<Category, string> = {
  Treks: '#2b3f57',
  'Day Hikes': '#6f8fae',
  'Religious Sites': '#8a6d55',
  'Heritage & Cities': '#5c4033',
  'Wildlife & Safari': '#7a6a52',
  Lakes: '#4a7396',
  Viewpoints: '#2f3a45',
  Waterfalls: '#8ea3b5',
  Caves: '#5B6472',
  Adventure: '#a8957d',
}

export function categoryColor(cat: Category): string {
  return CATEGORY_COLOR[cat] ?? ACCENT
}

const NEPAL_CENTER: [number, number] = [28.1, 84.0]

function pin(color: string, size: number, active = false, label?: string) {
  const ring = active
    ? `box-shadow:0 0 0 4px rgba(255,255,255,.9), 0 0 0 7px ${hexA(color, 0.35)}, 0 8px 18px rgba(0,0,0,.4);`
    : `box-shadow:0 2px 6px rgba(0,0,0,.35);`
  // Numbered label sits upright inside the rotated teardrop (counter-rotate +45°).
  const inner = label
    ? `<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
        transform:rotate(45deg);color:#fff;font-family:'Plus Jakarta Sans',sans-serif;
        font-weight:700;font-size:${Math.round(size * 0.42)}px;line-height:1;">${label}</span>`
    : ''
  return L.divIcon({
    className: 'nb-pin',
    html: `<span style="
      position:relative;display:block;width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);background:${color};border:2px solid #fff;${ring}
    ">${inner}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
  })
}

// hex + alpha → rgba() string.
function hexA(hex: string, a: number) {
  const n = parseInt(hex.replace('#', ''), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

/**
 * Masks everything outside Nepal, draws a bold country outline, the province
 * borders + labels, and locks the view + zoom to the country.
 */
function NepalLayers({ fitOnLoad }: { fitOnLoad: boolean }) {
  const map = useMap()
  const done = useRef(false)
  useEffect(() => {
    if (done.current) return
    done.current = true
    const layers: L.Layer[] = []

    // Country: mask outside + bold outline.
    fetch('/nepal.geojson')
      .then((r) => r.json())
      .then((gj) => {
        const ring: [number, number][] = (gj.geometry.coordinates[0] as number[][]).map(
          ([lng, lat]) => [lat, lng],
        )
        const world: [number, number][] = [
          [-85, -180],
          [-85, 180],
          [85, 180],
          [85, -180],
        ]
        // Dim the neighbours (India/China stay faintly visible, not hidden)…
        const veil = L.polygon([world, ring], {
          stroke: false,
          fillColor: '#f7f5f1',
          fillOpacity: 0.6,
          interactive: false,
        }).addTo(map)
        // …then make Nepal "pop": a white halo + a dark cut-out outline.
        const halo = L.polygon(ring, {
          color: '#ffffff',
          weight: 6,
          opacity: 0.85,
          fill: false,
          interactive: false,
        }).addTo(map)
        const outline = L.polygon(ring, {
          color: '#1b1f27',
          weight: 2,
          opacity: 0.95,
          fill: false,
          interactive: false,
        }).addTo(map)
        layers.push(veil, halo, outline)

        const inner = L.latLngBounds(ring)
        const b = inner.pad(0.3)
        // A hidden map has no size to fit to yet (mobile planner).
        whenSized(map, () => {
          map.setMaxBounds(b)
          map.setMinZoom(map.getBoundsZoom(b))
          if (fitOnLoad) map.fitBounds(inner.pad(0.08), { padding: [10, 10] })
        })
      })
      .catch(() => {})

    // Provinces: thin internal borders + name labels.
    fetch('/provinces.geojson')
      .then((r) => r.json())
      .then((gj) => {
        for (const f of gj.features as Array<{
          properties: { name: string }
          geometry: { coordinates: number[][][][] }
        }>) {
          let biggest: number[][] = []
          let sx = 0
          let sy = 0
          let n = 0
          for (const poly of f.geometry.coordinates) {
            for (const r of poly) {
              if (r.length > biggest.length) biggest = r
            }
          }
          const latlngs = f.geometry.coordinates.map((poly) =>
            poly.map((r) => r.map(([lng, lat]) => [lat, lng] as [number, number])),
          )
          const border = L.polygon(latlngs as L.LatLngExpression[][][], {
            color: '#9aa0ab',
            weight: 1,
            opacity: 0.7,
            fill: false,
            interactive: false,
          }).addTo(map)
          layers.push(border)

          for (const [lng, lat] of biggest) {
            sx += lng
            sy += lat
            n++
          }
          const label = L.marker([sy / n, sx / n], {
            interactive: false,
            keyboard: false,
            icon: L.divIcon({
              className: 'nb-prov',
              html: `<span style="
                font:600 12px/1 ui-sans-serif,system-ui,sans-serif;color:#5a6270;
                letter-spacing:.02em;white-space:nowrap;text-shadow:0 1px 2px #fff,0 0 2px #fff,0 0 6px #fff;
              ">${f.properties.name}</span>`,
              iconSize: [0, 0],
            }),
          }).addTo(map)
          layers.push(label)
        }
      })
      .catch(() => {})

    return () => {
      for (const l of layers) map.removeLayer(l)
    }
  }, [map, fitOnLoad])
  return null
}

/** Fly to the selected place; or, when fitToPlaces is set, frame all the places
 *  at once (used by the compact homepage preview). Invalidate size on mount for
 *  flex/grid parents. */
function Controller({
  selected,
  places,
  count,
  fitToPlaces,
}: {
  selected?: Destination | null
  places: Destination[]
  count: number
  fitToPlaces: boolean
}) {
  const map = useMap()
  useEffect(
    () =>
      whenSized(map, () => {
        if (fitToPlaces) {
          const pts = places.filter(hasCoords).map((p) => [p.lat, p.lng] as [number, number])
          if (pts.length === 1) map.setView(pts[0], 12)
          else if (pts.length > 1) map.fitBounds(pts, { padding: [48, 48], maxZoom: 13 })
          return
        }
        if (selected && hasCoords(selected)) {
          map.flyTo([selected.lat, selected.lng], 10, { duration: 0.9 })
        }
      }),
    [selected, places, fitToPlaces, map],
  )
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 120)
    return () => clearTimeout(t)
  }, [map, count])
  return null
}

/** Hand the Leaflet map instance up to the wrapper (for fullscreen resize). */
function GrabMap({ onMap }: { onMap: (m: L.Map) => void }) {
  const map = useMap()
  useEffect(() => {
    onMap(map)
  }, [map, onMap])
  return null
}

export default function NepalMap({
  places,
  selectedSlug,
  onSelect,
  className = '',
  colorByCategory = true,
  scrollZoom = false,
  showTooltip = false,
  fullscreen = true,
  numbered = false,
  fitToPlaces = false,
}: {
  places: Destination[]
  selectedSlug: string | null
  onSelect: (slug: string) => void
  className?: string
  colorByCategory?: boolean
  scrollZoom?: boolean
  showTooltip?: boolean
  fullscreen?: boolean
  /** Render pins with their 1-based position number (opt-in). */
  numbered?: boolean
  /** Frame all places at once instead of flying to the selected one (opt-in). */
  fitToPlaces?: boolean
}) {
  const selected = places.find((p) => p.slug === selectedSlug) ?? null
  const wrapRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const [isFull, setIsFull] = useState(false)
  const tiles = useTileStatus()

  useEffect(() => {
    if (!wrapRef.current) return
    const observer = new ResizeObserver(() => mapRef.current?.invalidateSize())
    observer.observe(wrapRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onChange = () => {
      setIsFull(!!document.fullscreenElement)
      setTimeout(() => mapRef.current?.invalidateSize(), 150)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else wrapRef.current?.requestFullscreen?.()
  }

  const markers = useMemo(
    () =>
      places.filter(hasCoords).map((p, i) => {
        const active = p.slug === selectedSlug
        const color = colorByCategory ? categoryColor(p.category) : active ? '#1f2d3d' : ACCENT
        const base = numbered ? 30 : 24
        const label = numbered ? String(i + 1) : undefined
        return (
          <Marker
            key={p.slug}
            position={[p.lat, p.lng]}
            icon={pin(color, active ? base + 10 : base, active, label)}
            zIndexOffset={active ? 1000 : 0}
            eventHandlers={{ click: () => onSelect(p.slug) }}
          >
            {showTooltip && (
              <Tooltip direction="top" offset={[0, -12]} opacity={1}>
                <span style={{ fontWeight: 700 }}>{p.shortName ?? p.name}</span>
              </Tooltip>
            )}
          </Marker>
        )
      }),
    [places, selectedSlug, onSelect, colorByCategory, showTooltip, numbered],
  )

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <MapContainer
        center={NEPAL_CENTER}
        zoom={7}
        scrollWheelZoom={scrollZoom}
        zoomControl={false}
        style={{ height: '100%', width: '100%', background: '#ffffff' }}
        attributionControl={false}
      >
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/{z}/{y}/{x}"
          attribution="Terrain &copy; Esri · Border: nepal-geojson (MIT)"
          maxZoom={16}
          eventHandlers={tiles.handlers}
        />
        <ZoomControl position="bottomright" />
        <NepalLayers fitOnLoad={!selectedSlug && !fitToPlaces} />
        {markers}
        <Controller selected={selected} places={places} count={places.length} fitToPlaces={fitToPlaces} />
        <GrabMap onMap={(m) => (mapRef.current = m)} />
      </MapContainer>

      {tiles.failed && <TileNotice />}

      {fullscreen && (
        <button
          onClick={toggleFull}
          aria-label={isFull ? 'Exit full screen' : 'Full screen'}
          className="absolute right-3 top-3 z-[500] grid h-9 w-9 place-items-center rounded-lg bg-white/95 text-ink-700 shadow-lg ring-1 ring-black/5 backdrop-blur transition hover:bg-white"
        >
          {isFull ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      )}
    </div>
  )
}
