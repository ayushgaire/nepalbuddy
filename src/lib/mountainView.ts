// Sunrise and forecast cloud at six classic Himalaya viewpoints, from
// Open-Meteo (one request for all points). Times are Nepal local. We only
// report the forecast numbers; the label is a plain reading of the percentage.

export interface Viewpoint {
  slug: string
  name: string
  area: string
  altitudeM: number
  lat: number
  lng: number
}

// Coordinates and heights follow our own destination entries.
export const VIEWPOINTS: Viewpoint[] = [
  { slug: 'nagarkot', name: 'Nagarkot', area: 'Kathmandu', altitudeM: 2195, lat: 27.715, lng: 85.52 },
  { slug: 'chandragiri-hills', name: 'Chandragiri', area: 'Kathmandu', altitudeM: 2551, lat: 27.67, lng: 85.21 },
  { slug: 'sarangkot', name: 'Sarangkot', area: 'Pokhara', altitudeM: 1600, lat: 28.244, lng: 83.949 },
  { slug: 'ghorepani-poon-hill', name: 'Poon Hill', area: 'Annapurna', altitudeM: 3210, lat: 28.4, lng: 83.686 },
  { slug: 'kalinchowk', name: 'Kalinchowk', area: 'Dolakha', altitudeM: 3842, lat: 27.78, lng: 86.05 },
  { slug: 'antu-danda', name: 'Antu Danda', area: 'Ilam', altitudeM: 2300, lat: 26.853, lng: 88.13 },
]

export interface SunriseView {
  slug: string
  /** "6:52 AM" Nepal time */
  sunrise: string
  /** Forecast total cloud cover (%) in the hour nearest sunrise. */
  cloud: number | null
}

export interface MountainForecast {
  days: [SunriseView[], SunriseView[]]
  /** YYYY-MM-DD for today and tomorrow, Nepal time */
  dates: [string, string]
  fetchedAt: Date
}

export type Sky = 'clear' | 'some' | 'cloudy'

export function skyOf(cloud: number | null): Sky | null {
  if (cloud == null) return null
  if (cloud <= 25) return 'clear'
  if (cloud <= 60) return 'some'
  return 'cloudy'
}

export const SKY_LABEL: Record<Sky, string> = { clear: 'Clear', some: 'Some cloud', cloudy: 'Cloudy' }

function clock(iso: string): string {
  const [h, m] = iso.slice(11, 16).split(':').map(Number)
  const ap = h >= 12 ? 'PM' : 'AM'
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ap}`
}

interface PointResponse {
  daily: { time: string[]; sunrise: string[] }
  hourly: { time: string[]; cloud_cover: (number | null)[] }
}

export async function fetchMountainForecast(signal?: AbortSignal): Promise<MountainForecast> {
  const q = new URLSearchParams({
    latitude: VIEWPOINTS.map((v) => v.lat).join(','),
    longitude: VIEWPOINTS.map((v) => v.lng).join(','),
    daily: 'sunrise',
    hourly: 'cloud_cover',
    timezone: 'Asia/Kathmandu',
    forecast_days: '2',
  })
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`, { signal })
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`)
  const body = (await res.json()) as PointResponse | PointResponse[]
  const points = Array.isArray(body) ? body : [body]
  if (points.length !== VIEWPOINTS.length) throw new Error('Unexpected forecast shape')

  const dates = [points[0].daily.time[0], points[0].daily.time[1]] as [string, string]
  const day = (d: 0 | 1): SunriseView[] =>
    points.map((p, i) => {
      const rise = p.daily.sunrise[d]
      // Nearest whole hour to sunrise.
      const h = Number(rise.slice(11, 13)) + (Number(rise.slice(14, 16)) >= 30 ? 1 : 0)
      const key = `${rise.slice(0, 10)}T${String(h).padStart(2, '0')}:00`
      const idx = p.hourly.time.indexOf(key)
      const c = idx >= 0 ? p.hourly.cloud_cover[idx] : null
      return { slug: VIEWPOINTS[i].slug, sunrise: clock(rise), cloud: c == null ? null : Math.round(c) }
    })
  return { days: [day(0), day(1)], dates, fetchedAt: new Date() }
}
