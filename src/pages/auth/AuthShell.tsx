import Seo from '@/components/Seo'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Logo from '@/components/Logo'
import { ACCENT, accentAlpha } from '@/lib/palette'

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="grid min-h-[100svh] grid-rows-[clamp(100px,17svh,190px)_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <Seo title={title} noindex />
      {/* Visual side */}
      <div className="relative overflow-hidden">
        <img src="/summit/sunrise.webp" alt="" className="absolute inset-0 h-full w-full select-none object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent max-lg:hidden" />
        <div className="absolute inset-0 hidden flex-col justify-end lg:flex p-12 text-white">
          <h2 className="max-w-lg text-6xl font-normal leading-none tracking-[-0.06em]">
            Beyond <em className="summit-italic">the ordinary.</em>
          </h2>
          <p className="mt-4 max-w-sm text-white/80">
            Save places and plan each day of your trip.
          </p>
        </div>
      </div>

      {/* Form side */}
      <div className="relative flex min-w-0 items-center justify-center bg-white px-6 py-8 lg:py-16">
        <div className="w-full min-w-0 max-w-sm break-words">
          <Link to="/" className="mb-6 inline-flex" aria-label="NepalBuddy home"><Logo size={32} /></Link>
          <h1 className="summit-title summit-compact">{title}</h1>
          <p className="mt-3 leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <style>{`.nb-auth{width:100%;border-radius:1rem;border:1px solid rgba(27,28,32,0.12);background:#fff;padding:0.7rem 0.9rem;font-size:1rem;outline:none}.nb-auth:focus{border-color:${ACCENT};box-shadow:0 0 0 3px ${accentAlpha(0.18)}}`}</style>
      </div>
    </div>
  )
}
