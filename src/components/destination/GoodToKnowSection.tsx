import { Link } from 'react-router-dom'
import { Bus, CalendarPlus, Info, Plane, Car, type LucideIcon } from 'lucide-react'
import { ARRIVAL_STAGES } from '@/data/arrival'
import { eventAnchor, eventSource } from '@/data/events'
import { CITY_TRANSPORT, TRANSPORT_CHECKED } from '@/data/transport'
import type { RouteMode } from '@/data/routes'
import { eventsFor, hubFor, hubName, isTrek, routesFor } from '@/lib/destinationHub'
import { downloadEvent } from '@/lib/eventCalendar'
import { formatDay, nepalToday } from '@/lib/travelDesk'
import type { Destination } from '@/data/types'
import { EmptyNote, ExternalTextLink, HubSection, card, subheading, textLink } from './ui'

const MODE: Record<RouteMode, { label: string; icon: LucideIcon }> = {
  flight: { label: 'Flight', icon: Plane },
  bus: { label: 'Bus', icon: Bus },
  drive: { label: 'Drive', icon: Car },
  jeep: { label: 'Jeep', icon: Car },
}

const TREK_TIPS = [
  'Carry enough Nepali rupees in cash: ATMs are scarce once you leave the trailhead towns.',
  'Travel insurance that covers high-altitude trekking and helicopter evacuation is strongly advised.',
  'Pack layers: Himalayan weather swings from warm sun to sub-zero within a single day.',
]

export default function GoodToKnowSection({ dest }: { dest: Destination }) {
  return (
    <HubSection id="good-to-know" eyebrow="Good to know" title="Before you go">
      <GettingThere dest={dest} />
      <Events dest={dest} />
      <Notes dest={dest} />
    </HubSection>
  )
}

function GettingThere({ dest }: { dest: Destination }) {
  const routes = routesFor(dest)
  const hub = hubFor(dest)
  const name = dest.shortName ?? dest.name
  const inTown = CITY_TRANSPORT.filter((o) => o.note.includes(name))
  const hasFlight = routes.some((r) => r.a === 'kathmandu' && r.b === hub && r.options.some((o) => o.mode === 'flight'))

  return (
    <div>
      <h3 className={subheading}>Getting there</h3>
      {routes.length === 0 ? (
        <div className="mt-3">
          <EmptyNote to="/getting-around" action="Getting around Nepal">
            We have no checked route note for {dest.name} yet.
            {dest.startPoint && ` Trips usually start from ${dest.startPoint}.`}
          </EmptyNote>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-hub-muted">Typical times, not timetables. Weather and roads change them.</p>
          <ul className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {routes.map((r) => (
              <li key={`${r.a}-${r.b}`} className={`${card} p-5`}>
                <h4 className="font-bold text-hub-ink">
                  {hubName(r.a)} to {hubName(r.b)}
                </h4>
                <ul className="mt-2 space-y-2">
                  {r.options.map((o) => {
                    const { label, icon: Icon } = MODE[o.mode]
                    return (
                      <li key={o.mode} className="flex items-start gap-2.5 text-sm">
                        <Icon size={16} className="mt-0.5 shrink-0 text-hub-forest" aria-hidden />
                        <span className="text-hub-ink">
                          <strong>{label}:</strong> {o.time}
                          {o.note && <span className="block text-hub-muted">{o.note}</span>}
                        </span>
                      </li>
                    )
                  })}
                </ul>
                {r.source.url ? (
                  <ExternalTextLink href={r.source.url}>{r.source.label}</ExternalTextLink>
                ) : (
                  <p className="mt-3 text-xs text-hub-muted">Source: {r.source.label}</p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {inTown.length > 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-x-4 text-sm text-hub-muted">
          In town (checked {TRANSPORT_CHECKED}):
          {inTown.map((o) => (
            <ExternalTextLink key={o.name} href={o.url}>{o.name}</ExternalTextLink>
          ))}
        </p>
      )}
      <p className="mt-1 flex flex-wrap gap-x-6">
        {hasFlight && (
          <Link to={`/?desk=flights&from=kathmandu&to=${hub}#travel-desk`} className={textLink}>
            Plan this flight
          </Link>
        )}
        {routes.length > 0 && <Link to="/getting-around" className={textLink}>Airlines and buses</Link>}
        <Link to="/arrival" className={textLink}>Just landed in Kathmandu?</Link>
      </p>
    </div>
  )
}

function Events({ dest }: { dest: Destination }) {
  const events = eventsFor(dest, nepalToday())
  return (
    <div className="mt-8">
      <h3 className={subheading}>Coming up</h3>
      {events.length === 0 ? (
        <div className="mt-3">
          <EmptyNote to="/events" action="Events calendar">No upcoming event is listed for {dest.name}.</EmptyNote>
        </div>
      ) : (
        <ul className="mt-3 grid gap-4 md:grid-cols-3">
          {events.map(({ event, local }) => {
            const source = eventSource(event)
            const tentative = 'tentative' in event && event.tentative
            return (
              <li key={eventAnchor(event)} className={`${card} flex flex-col p-5`}>
                <p className="text-[13px] font-bold text-hub-forest">
                  {formatDay(event.date)}
                  {tentative && ', to be confirmed'}
                </p>
                <h4 className="mt-1 font-display text-lg leading-snug text-hub-ink">
                  <Link to={`/events#${eventAnchor(event)}`} className="inline-block py-0.5 hover:underline">{event.name}</Link>
                </h4>
                <p className="text-sm text-hub-muted">{event.subtitle}</p>
                <p className="mt-2 text-sm text-hub-ink">{local ? event.where : 'Nationwide festival; local plans vary'}</p>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 pt-2">
                  <button type="button" onClick={() => downloadEvent(event)} className={textLink} aria-label={`Add ${event.name} to your calendar`}>
                    <CalendarPlus size={14} aria-hidden /> Add to calendar
                  </button>
                  <ExternalTextLink href={source.url}>{source.label}</ExternalTextLink>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function Notes({ dest }: { dest: Destination }) {
  const tips = dest.goodToKnow?.length ? dest.goodToKnow : isTrek(dest) ? TREK_TIPS : []
  const cash = ARRIVAL_STAGES.find((s) => s.title === 'Cash and ATMs')
  return (
    <div className="mt-8">
      <h3 className={subheading}>Practical notes</h3>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {tips.map((tip) => (
          <li key={tip} className={`${card} flex items-start gap-3 p-4 text-sm text-hub-ink`}>
            <Info size={16} className="mt-0.5 shrink-0 text-brand-500" aria-hidden />
            {tip}
          </li>
        ))}
        {cash && (
          <li className={`${card} flex items-start gap-3 p-4 text-sm text-hub-ink`}>
            <Info size={16} className="mt-0.5 shrink-0 text-brand-500" aria-hidden />
            <div>
              {cash.body}
              <ExternalTextLink href={cash.url}>{cash.source}</ExternalTextLink>
            </div>
          </li>
        )}
      </ul>
      <Link to="/permits#altitude" className={`mt-2 ${textLink}`}>
        Altitude sickness signs and emergency numbers
      </Link>
    </div>
  )
}
