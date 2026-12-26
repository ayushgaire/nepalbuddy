import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { MENU_GROUPS, PRIMARY_NAV } from '@/lib/siteMap'
import { useAuth } from '@/context/AuthContext'

const item = 'flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-hub-ink transition hover:bg-hub-soft'

/* The one menu, at every width. On narrow screens it also carries the main
   bar's entries; on wide ones only what the bar leaves out, plus the account. */
export default function NavMenu({
  onNavigate,
  currentFor,
}: {
  onNavigate: (to: string) => void
  currentFor: (to: string) => boolean
}) {
  const { user, isAdmin, isBusiness } = useAuth()
  const link = (to: string, label: string, className?: string) => (
    <Link
      key={to}
      to={to}
      onClick={() => onNavigate(to)}
      aria-current={currentFor(to) ? 'page' : undefined}
      className={cn(item, 'aria-[current=page]:bg-hub-soft aria-[current=page]:text-hub-forest', className)}
    >
      {label}
    </Link>
  )

  return (
    <nav
      id="site-menu"
      aria-label="Menu"
      className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.625rem)] overflow-y-auto border-b border-hub-line bg-hub-surface px-4 py-3 shadow-desk lg:left-auto lg:right-[max(1rem,calc((100%-1200px)/2+2rem))] lg:mt-2 lg:w-[34rem] lg:rounded-2xl lg:border"
    >
      <div className="grid grid-cols-2 gap-x-2 border-b border-hub-line pb-2 lg:hidden">
        {PRIMARY_NAV.map((l) => link(l.to, l.label, 'text-[15px] font-bold'))}
      </div>
      <div className="grid grid-cols-2 gap-x-2">
        {MENU_GROUPS.map((g) => (
          <div key={g.label} className="pt-3">
            <p className="px-3 pb-1 text-[12px] font-semibold text-hub-muted">{g.label}</p>
            {g.links.map((l) => link(l.to, l.label))}
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-hub-line pt-3">
        {user ? link('/account', 'Account') : link('/auth/login', 'Sign in')}
        {user && isBusiness && link('/business', 'Business dashboard')}
        {user && isAdmin && link('/admin', 'Admin')}
      </div>
    </nav>
  )
}
