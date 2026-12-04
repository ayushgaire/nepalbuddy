import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Clock, ArrowRight, AlertTriangle } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { fetchWeather, fetchForex, fetchAlerts, weatherLabel, nepalNow } from '@/lib/live'
import WeatherIcon from '@/components/WeatherIcon'

/** Thin live bar under the hero — a taste of /conditions. Real data only. */
export default function LiveStrip() {
  const [t, setT] = useState(nepalNow())
  useEffect(() => {
    const id = setInterval(() => setT(nepalNow()), 1000)
    return () => clearInterval(id)
  }, [])

  const weather = useAsync(fetchWeather, 10 * 60_000)
  const forex = useAsync(fetchForex, 30 * 60_000)
  const alerts = useAsync(() => fetchAlerts(1), 10 * 60_000)

  const ktm = weather.data?.[0]
  const usd = forex.data?.rates.find((r) => r.iso3 === 'USD')
  const w = ktm ? weatherLabel(ktm.code) : null

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <Link
        to="/conditions"
        className="group flex items-center gap-4 overflow-x-auto rounded-2xl border border-[#e4e6ec] bg-white px-4 py-3 no-scrollbar"
      >
        <span className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-[#C85A2E]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C85A2E] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C85A2E]" />
          </span>
          Live
        </span>

        <Item>
          <Clock size={14} className="text-[#55607a]" />
          <b className="tabular-nums">{t.time}</b>
          <span className="text-[#9aa3b8]">Nepal time</span>
        </Item>

        {w && ktm && (
          <Item>
            <WeatherIcon code={ktm.code} size={15} className="text-[#55607a]" />
            <b className="tabular-nums">{ktm.tempC != null ? Math.round(ktm.tempC) : '—'}°</b>
            <span className="text-[#9aa3b8]">Kathmandu</span>
          </Item>
        )}

        {usd && (
          <Item>
            <b className="tabular-nums">1 USD = {usd.perOne.toFixed(0)} NPR</b>
          </Item>
        )}

        {alerts.data && (
          <Item>
            {alerts.data.length > 0 ? (
              <>
                <AlertTriangle size={14} className="text-[#C85A2E]" />
                <span className="max-w-[220px] truncate text-[#55607a]">{alerts.data[0].title}</span>
              </>
            ) : (
              <span className="text-[#55607a]">No active alerts</span>
            )}
          </Item>
        )}

        <span className="ml-auto hidden shrink-0 items-center gap-1 text-[13px] font-bold text-[#16213b] transition group-hover:text-[#C85A2E] sm:inline-flex">
          Nepal right now <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </div>
  )
}

function Item({ children }: { children: ReactNode }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap border-l border-[#e4e6ec] pl-4 text-[13px] text-[#16213b] first:border-l-0 first:pl-0">
      {children}
    </span>
  )
}
