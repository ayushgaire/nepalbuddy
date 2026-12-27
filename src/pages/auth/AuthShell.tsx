import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Seo from '@/components/Seo'
import { LogoMark } from '@/components/Logo'
import '@/components/home/horizon.css'
import './auth.css'

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  const split = title.lastIndexOf(' ')
  return (
    <div className="auth-summit">
      <Seo title={title} noindex />
      <div className="auth-landscape" aria-hidden="true">
        <div className="horizon-scene">
          <img src="/summit/sunrise.webp" width="1637" height="961" alt="" />
          <div className="horizon-sky"><span className="rise">Nepal</span></div>
        </div>
      </div>
      <header className="auth-top">
        <Link to="/" className="site-logo" aria-label="NepalBuddy home">
          <LogoMark size={34} /> NepalBuddy
        </Link>
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium">
          <ArrowLeft size={16} aria-hidden /> Home
        </Link>
      </header>
      <div className="auth-stage">
        <p className="auth-caption">Beyond the <em className="summit-italic">ordinary.</em></p>
        <div className="auth-paper">
          <h1 className="summit-title">
            {split < 0 ? title : <>{title.slice(0, split)} <em>{title.slice(split + 1)}</em></>}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}
