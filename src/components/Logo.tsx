import { cn } from '@/lib/utils'

/**
 * NepalBuddy mark — the official sun-and-mountain logo (orange sun disc behind a
 * white Himalayan range). Rendered from the brand PNG so it matches the official
 * artwork exactly and stays crisp on any background.
 */
export function LogoMark({
  size = 36,
  className,
}: {
  size?: number
  /** kept for API compatibility with older call sites; a no-op now */
  animated?: boolean
  className?: string
}) {
  return (
    <img
      src="/images/logo-mark.png"
      alt=""
      aria-hidden="true"
      className={cn('shrink-0 select-none object-contain', className)}
      style={{ height: size, width: 'auto' }}
    />
  )
}

export default function Logo({
  size = 36,
  dark = false,
  className,
}: {
  size?: number
  dark?: boolean
  className?: string
}) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <LogoMark size={size} />
      <span className="flex items-end text-[19px] font-extrabold tracking-tight leading-none">
        <span className={dark ? 'text-white' : 'text-ink-900'}>Nepal</span>
        <span className="text-brand-500">Buddy</span>
      </span>
    </span>
  )
}
