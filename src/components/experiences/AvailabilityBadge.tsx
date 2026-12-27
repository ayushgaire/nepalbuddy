import { CalendarClock, CircleCheck, CircleSlash, Flame } from 'lucide-react'
import { type Availability, formatDate } from '@/lib/experiences'

/* One honest availability label, derived only from what the operator published.
   Never invents urgency: "Only N left" shows a real remaining-seat count. */

const LOW_SEATS = 3

export default function AvailabilityBadge({ a, className = '' }: { a: Availability; className?: string }) {
  if (a.state === 'request') {
    return (
      <Chip tone="slate" icon={CalendarClock} className={className}>
        Dates on request
      </Chip>
    )
  }
  if (a.state === 'soldout') {
    return (
      <Chip tone="muted" icon={CircleSlash} className={className}>
        Fully booked — new dates on request
      </Chip>
    )
  }
  const low = a.seatsLeftNext != null && a.seatsLeftNext <= LOW_SEATS
  return (
    <Chip tone={low ? 'amber' : 'emerald'} icon={low ? Flame : CircleCheck} className={className}>
      {low && a.seatsLeftNext != null
        ? `Only ${a.seatsLeftNext} left · ${a.nextDate ? formatDate(a.nextDate) : ''}`
        : `Available · next ${a.nextDate ? formatDate(a.nextDate) : ''}`}
    </Chip>
  )
}

const TONES: Record<string, string> = {
  emerald: 'bg-emerald-500/10 text-emerald-700',
  amber: 'bg-amber-500/10 text-amber-800',
  slate: 'bg-flagblue/10 text-flagblue',
  muted: 'bg-ink-900/5 text-ink-500',
}

function Chip({
  tone,
  icon: Icon,
  children,
  className = '',
}: {
  tone: keyof typeof TONES
  icon: typeof CircleCheck
  children: React.ReactNode
  className?: string
}) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[tone]} ${className}`}>
      <Icon size={13} aria-hidden /> {children}
    </span>
  )
}
