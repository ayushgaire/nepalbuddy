// Vercel serverless function — the shared, CDN-cached source for the homepage
// "What to do today" forecast. The browser calls this one endpoint instead of
// hitting Open-Meteo directly, so Vercel's edge cache (see Cache-Control below)
// serves many visitors from a single upstream fetch per region per ~60s.
//
// The payload keeps three things distinct, as the data model requires:
//   • validTime — the forecast's own timestamp (from the provider)
//   • fetchedAt — when THIS server last fetched (for an honest freshness stamp)
//   • source    — who the data comes from
//
// Note: this file lives outside `src`, so it is built by Vercel's Node runtime,
// not the app's tsconfig. Region coordinates are duplicated from
// `src/data/today.ts` on purpose (the alias `@/` is not resolvable here); keep
// the keys in sync with TODAY_REGIONS.

const REGION_COORDS: Record<string, { lat: number; lng: number }> = {
  'kathmandu-valley': { lat: 27.7172, lng: 85.324 },
  'pokhara-lakes': { lat: 28.2096, lng: 83.9856 },
  'chitwan-terai': { lat: 27.5291, lng: 84.3542 },
}

const DEFAULT_REGION = 'kathmandu-valley'

// Accept both the canonical keys the app sends and short aliases, so a manual or
// third-party call never gets a mislabelled response (Kathmandu data tagged as
// another region). Anything unrecognised resolves to the default.
const REGION_ALIASES: Record<string, string> = {
  kathmandu: 'kathmandu-valley',
  'kathmandu-valley': 'kathmandu-valley',
  pokhara: 'pokhara-lakes',
  'pokhara-lakes': 'pokhara-lakes',
  chitwan: 'chitwan-terai',
  'chitwan-terai': 'chitwan-terai',
}

function resolveRegion(raw: unknown): string {
  const input = String(Array.isArray(raw) ? raw[0] : (raw ?? '')).toLowerCase().trim()
  return REGION_ALIASES[input] ?? DEFAULT_REGION
}

const SOURCE = { label: 'Open-Meteo', url: 'https://open-meteo.com/' }

export default async function handler(req: any, res: any): Promise<void> {
  const regionKey = resolveRegion(req?.query?.region)
  const region = REGION_COORDS[regionKey]

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${region.lat}&longitude=${region.lng}` +
    `&hourly=temperature_2m,weather_code,precipitation_probability` +
    `&current=temperature_2m,weather_code&forecast_days=2&timezone=Asia%2FKathmandu`

  try {
    const r = await fetch(url)
    if (!r.ok) throw new Error(`open-meteo ${r.status}`)
    const j: any = await r.json()
    const h = j.hourly ?? {}
    const times: string[] = h.time ?? []
    const temps: Array<number | null> = h.temperature_2m ?? []
    const codes: number[] = h.weather_code ?? []
    const precip: Array<number | null> = h.precipitation_probability ?? []

    const hours = times.map((time, i) => ({
      time, // local ISO without offset, e.g. "2026-12-19T14:00" (Asia/Kathmandu)
      tempC: temps[i] ?? null,
      code: codes[i] ?? 0,
      precipProb: precip[i] ?? null,
    }))

    const payload = {
      region: regionKey,
      source: SOURCE,
      validTime: j.current?.time ?? times[0] ?? null,
      fetchedAt: Date.now(),
      hours,
      advisory: {
        // No reliable machine feed from DHM, so we surface the official link and
        // leave the advisory status unverified — never a fabricated "all clear".
        status: 'unverified',
        label: 'Dept. of Hydrology & Meteorology',
        url: 'https://www.dhm.gov.np/',
      },
    }

    // Vercel edge cache: one upstream fetch serves everyone for ~60s, then
    // revalidates in the background for up to 2 more minutes.
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120')
    res.setHeader('Content-Type', 'application/json')
    res.status(200).json(payload)
  } catch {
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).json({ error: 'forecast_unavailable', source: SOURCE })
  }
}
