// Live data from official / authoritative public APIs — all fetched in the
// browser (CORS-verified). Nothing here is hard-coded: if a source is down the
// caller shows an error + a link to the source, never a fabricated number.

// ─────────────────────────── Weather (Open-Meteo) ───────────────────────────
export interface CityWeather {
  name: string
  tempC: number | null
  feelsC: number | null
  code: number
  wind: number | null
  humidity: number | null
}

const WEATHER_CITIES = [
  { name: 'Kathmandu', lat: 27.7172, lng: 85.324 },
  { name: 'Pokhara', lat: 28.2096, lng: 83.9856 },
  { name: 'Namche (Everest)', lat: 27.8069, lng: 86.714 },
  { name: 'Chitwan', lat: 27.5801, lng: 84.4977 },
]

export async function fetchWeather(): Promise<CityWeather[]> {
  const lat = WEATHER_CITIES.map((c) => c.lat).join(',')
  const lng = WEATHER_CITIES.map((c) => c.lng).join(',')
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&timezone=Asia%2FKathmandu`
  const res = await fetch(url)
  if (!res.ok) throw new Error('weather')
  const json = await res.json()
  const arr = Array.isArray(json) ? json : [json]
  return WEATHER_CITIES.map((c, i) => {
    const cur = arr[i]?.current ?? {}
    return {
      name: c.name,
      tempC: cur.temperature_2m ?? null,
      feelsC: cur.apparent_temperature ?? null,
      code: cur.weather_code ?? 0,
      wind: cur.wind_speed_10m ?? null,
      humidity: cur.relative_humidity_2m ?? null,
    }
  })
}

const WEATHER_TIMEOUT_MS = 8_000

/** Live current weather for a single point. */
export async function fetchPointWeather(lat: number, lng: number): Promise<CityWeather> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&timezone=Asia%2FKathmandu`
  // AbortController rather than AbortSignal.timeout, which older Safari lacks.
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), WEATHER_TIMEOUT_MS)
  let j
  try {
    const res = await fetch(url, { signal: abort.signal })
    if (!res.ok) throw new Error('weather')
    j = await res.json()
  } finally {
    clearTimeout(timer)
  }
  const cur = j.current
  // No reading means unavailable, not the default "Clear" of code 0.
  if (cur?.weather_code == null) throw new Error('weather-empty')
  return {
    name: '',
    tempC: cur.temperature_2m ?? null,
    feelsC: cur.apparent_temperature ?? null,
    code: cur.weather_code,
    wind: cur.wind_speed_10m ?? null,
    humidity: cur.relative_humidity_2m ?? null,
  }
}

// WMO weather codes → short label (Open-Meteo convention).
// The matching icon lives in components/WeatherIcon (weatherIconFor).
export function weatherLabel(code: number): { label: string } {
  if (code === 0) return { label: 'Clear' }
  if (code <= 2) return { label: 'Partly cloudy' }
  if (code === 3) return { label: 'Overcast' }
  if (code <= 48) return { label: 'Fog' }
  if (code <= 57) return { label: 'Drizzle' }
  if (code <= 67) return { label: 'Rain' }
  if (code <= 77) return { label: 'Snow' }
  if (code <= 82) return { label: 'Showers' }
  if (code <= 86) return { label: 'Snow showers' }
  if (code >= 95) return { label: 'Thunderstorm' }
  return { label: 'Unknown' }
}

// ─────────────────────────── Currency (Nepal Rastra Bank) ───────────────────────────
export interface Rate {
  iso3: string
  name: string
  unit: number
  buy: number
  sell: number
  /** NPR you get for one unit of the currency: the NRB buying rate, which is
   *  what applies when a traveller changes foreign money into rupees. */
  perOne: number
}
export interface Forex {
  date: string
  rates: Rate[]
}

const FOREX_WANT = ['USD', 'EUR', 'GBP', 'AUD', 'INR', 'CNY']

export async function fetchForex(): Promise<Forex> {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kathmandu' })
  const url = `https://www.nrb.org.np/api/forex/v1/rates?page=1&per_page=1&from=${today}&to=${today}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('forex')
  const json = await res.json()
  const day = json?.data?.payload?.[0]
  if (!day) throw new Error('forex-empty')
  const rates: Rate[] = (day.rates ?? [])
    .filter((r: any) => FOREX_WANT.includes(r.currency?.iso3))
    .map((r: any) => {
      const unit = r.currency.unit || 1
      const buy = parseFloat(r.buy)
      return {
        iso3: r.currency.iso3,
        name: r.currency.name,
        unit,
        buy,
        sell: parseFloat(r.sell),
        perOne: buy / unit,
      }
    })
    // keep the order we asked for
    .sort((a: Rate, b: Rate) => FOREX_WANT.indexOf(a.iso3) - FOREX_WANT.indexOf(b.iso3))
  return { date: day.date, rates }
}

// ─────────────────────────── Earthquakes (USGS) ───────────────────────────
export interface Quake {
  mag: number
  place: string
  time: number
  url: string
}

export async function fetchQuakes(days = 30, minMag = 2.5): Promise<Quake[]> {
  const end = new Date().toISOString().slice(0, 10)
  const start = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10)
  // Bounding box clipped to Nepal's own borders (≈ 80.0–88.2°E, 26.3–30.6°N) so
  // epicentres just across the Indian/Tibetan frontier are excluded.
  const url =
    `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson` +
    `&starttime=${start}&endtime=${end}` +
    `&minlatitude=26.3&maxlatitude=30.6&minlongitude=80.0&maxlongitude=88.2&minmagnitude=${minMag}&orderby=time`
  const res = await fetch(url)
  if (!res.ok) throw new Error('quakes')
  const json = await res.json()
  // USGS labels each quake by its nearest town, which can sit across the border.
  // Show only quakes it attributes to Nepal (drop ones named for a neighbour).
  const foreign = /india|china|tibet|bhutan|bangladesh|pakistan|sikkim/i
  return (json.features ?? [])
    .map((f: any) => ({
      mag: f.properties.mag,
      place: f.properties.place,
      time: f.properties.time,
      url: f.properties.url,
    }))
    .filter((q: Quake) => q.place && !foreign.test(q.place))
}

// ─────────────────────────── Disaster alerts (BIPAD / NDRRMA) ───────────────────────────
export interface Alert {
  id: number
  title: string
  startedOn: string
}

export async function fetchAlerts(limit = 5): Promise<Alert[]> {
  // ordering=-id reliably returns the newest alerts first.
  const url = `https://bipadportal.gov.np/api/v1/alert/?ordering=-id&limit=${limit}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('alerts')
  const json = await res.json()
  return (json.results ?? []).map((a: any) => ({
    id: a.id,
    title: a.title ?? 'Alert',
    startedOn: a.startedOn ?? a.createdOn,
  }))
}

// ─────────────────────────── Nepal time (UTC+5:45) ───────────────────────────
export function nepalNow() {
  const now = new Date()
  const time = now.toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
  })
  const date = now.toLocaleDateString('en-GB', {
    timeZone: 'Asia/Kathmandu',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
  // Hours Nepal is ahead of the viewer's own timezone.
  const nepal = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kathmandu' }))
  const local = new Date(now.toLocaleString('en-US'))
  const diffH = Math.round(((nepal.getTime() - local.getTime()) / 3600000) * 100) / 100
  return { time, date, diffH }
}

/** "5h 45m ahead of you" / "behind you" / "same as you". */
export function offsetLabel(diffH: number): string {
  if (Math.abs(diffH) < 0.01) return 'same time as you'
  const ahead = diffH > 0
  const abs = Math.abs(diffH)
  const h = Math.floor(abs)
  const m = Math.round((abs - h) * 60)
  const parts = [h ? `${h}h` : '', m ? `${m}m` : ''].filter(Boolean).join(' ')
  return `${parts} ${ahead ? 'ahead of' : 'behind'} you`
}

// One shared request per page view for widgets that only need today's rates.
let forexOnceP: Promise<Forex> | null = null
export function forexOnce(): Promise<Forex> {
  forexOnceP ??= fetchForex().catch((e) => {
    forexOnceP = null
    throw e
  })
  return forexOnceP
}
