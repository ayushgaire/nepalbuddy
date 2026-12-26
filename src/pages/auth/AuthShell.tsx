import Seo from '@/components/Seo'
import type { ReactNode } from 'react'
import authHero from '@/assets/illustrations/auth-hero.webp'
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
        <img src={authHero} alt="" className="absolute inset-0 h-full w-full select-none object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/25 to-ink-950/10" />
        <div className="absolute inset-0 flex flex-col justify-end p-12 text-white">
          <h2 className="font-display max-w-sm text-4xl font-bold leading-tight">
            Your Nepal trip, guided from landing to leaving.
          </h2>
          <p className="mt-4 max-w-sm text-white/80">
            Route intel, permits, budgets and safety — all in one place.
          </p>
        </div>
      </div>

      {/* Form side */}
      <div className="relative flex min-w-0 items-center justify-center bg-canvas px-6 py-16">
        <div className="w-full min-w-0 max-w-sm break-words">
          <h1 className="font-display text-2xl font-bold text-ink-900">{title}</h1>
          <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <style>{`.nb-auth{width:100%;border-radius:0.75rem;border:1px solid rgba(27,28,32,0.12);background:#fff;padding:0.7rem 0.9rem;font-size:1rem;outline:none}.nb-auth:focus{border-color:${ACCENT};box-shadow:0 0 0 3px ${accentAlpha(0.18)}}`}</style>
      </div>
    </div>
  )
}
