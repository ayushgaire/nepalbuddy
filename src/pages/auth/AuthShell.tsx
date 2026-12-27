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
    <div className="grid min-h-screen lg:grid-cols-2">
      <Seo title={title} noindex />
      {/* Visual side */}
      <div className="relative hidden lg:block">
        <img src="/summit/sunrise.webp" alt="" className="absolute inset-0 h-full w-full select-none object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/25 to-ink-950/10" />
        <div className="absolute inset-0 flex flex-col justify-end p-12 text-white">
          <h2 className="max-w-lg text-6xl font-normal leading-none tracking-[-0.06em]">
            Nepal <em className="summit-italic">Without Limits.</em>
          </h2>
          <p className="mt-4 max-w-sm text-white/80">
            Save places and plan each day of your trip.
          </p>
        </div>
      </div>

      {/* Form side */}
      <div className="relative flex min-w-0 items-center justify-center bg-white px-6 py-16">
        <div className="w-full min-w-0 max-w-sm break-words">
          <Link to="/" className="mb-9 inline-flex" aria-label="NepalBuddy home"><Logo size={32} /></Link>
          <h1 className="font-display text-4xl font-medium text-ink-900">{title}</h1>
          <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <style>{`.nb-auth{width:100%;border-radius:1rem;border:1px solid rgba(27,28,32,0.12);background:#fff;padding:0.7rem 0.9rem;font-size:1rem;outline:none}.nb-auth:focus{border-color:${ACCENT};box-shadow:0 0 0 3px ${accentAlpha(0.18)}}`}</style>
      </div>
    </div>
  )
}
