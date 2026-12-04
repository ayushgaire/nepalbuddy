import {
  Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning, Thermometer,
} from 'lucide-react'
import type { LucideProps } from 'lucide-react'

/** WMO weather code → a lucide weather icon (Open-Meteo convention). */
export function weatherIconFor(code: number) {
  if (code === 0) return Sun
  if (code <= 2) return CloudSun
  if (code === 3) return Cloud
  if (code <= 48) return CloudFog
  if (code <= 57) return CloudDrizzle
  if (code <= 67) return CloudRain
  if (code <= 77) return CloudSnow
  if (code <= 82) return CloudRain
  if (code <= 86) return CloudSnow
  if (code >= 95) return CloudLightning
  return Thermometer
}

/** Renders the matching lucide weather icon for a WMO code. */
export default function WeatherIcon({ code, ...props }: { code: number } & LucideProps) {
  const Icon = weatherIconFor(code)
  return <Icon {...props} />
}
