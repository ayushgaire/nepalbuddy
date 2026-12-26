import { useState } from 'react'
import { Link } from 'react-router-dom'
import { hotels } from '@/data/hotels'
import BookingActions from '@/components/listings/BookingActions'
import SmartImage from '@/components/SmartImage'
import { CATALOG_VERIFIED_ISO, formatVerified } from '@/lib/trust'
import { deskPlace, formatDay, nightsBetween, type DeskValues } from '@/lib/travelDesk'
import { ResultPanel, resultCard, textLink, unconfirmed } from './fields'

const SHOWN = 3

export default function StayResults({ values }: { values: DeskValues['stays'] }) {
  const [all, setAll] = useState(false)
  const place = deskPlace(values.place)
  const matches = place ? hotels.filter((h) => place.match.test(h.location)) : hotels
  const where = place ? ` in ${place.label}` : ''
  const nights = nightsBetween(values.checkIn, values.checkOut)
  const stay = `${formatDay(values.checkIn)} to ${formatDay(values.checkOut)}, ${nights} ${nights === 1 ? 'night' : 'nights'}, ${values.guests} ${values.guests === '1' ? 'guest' : 'guests'}`

  return (
    <ResultPanel
      title={matches.length ? `${matches.length} ${matches.length === 1 ? 'property' : 'properties'}${where}` : `No properties listed${where} yet`}
      note={
        matches.length
          ? `${stay}. Availability and prices are unconfirmed: tell the property your dates. Listings checked ${formatVerified(CATALOG_VERIFIED_ISO)}.`
          : `${stay}. Try another destination, or browse the whole directory.`
      }
    >
      <ul className="grid gap-3 lg:grid-cols-3">
        {(all ? matches : matches.slice(0, SHOWN)).map((h) => (
          <li key={h.slug} className={`${resultCard} flex flex-col`}>
            <div className="flex gap-3">
              <figure className="w-20 shrink-0">
                <SmartImage src={h.image} alt="" sizes="80px" className="h-16 w-20 rounded-xl" />
                {h.imageIsArea && <figcaption className="mt-0.5 text-center text-[11px] text-hub-muted">Area photo</figcaption>}
              </figure>
              <div className="min-w-0">
                <Link to={`/hotels#${h.slug}`} className="font-display text-base leading-snug text-hub-ink hover:underline">
                  {h.name}
                </Link>
                <p className="text-[13px] text-hub-muted">{h.location}</p>
                <span className={`mt-1 ${unconfirmed}`}>Availability unconfirmed</span>
              </div>
            </div>
            <div className="mt-auto pt-3">
              <BookingActions
                info={h}
                name={h.name}
                kind="hotel"
                slug={h.slug}
                label={h.bookingKind === 'book' ? 'Check their site' : 'Request availability'}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {place?.guide && (
          <Link to={`/destinations/${place.guide}`} className={`inline-flex min-h-11 items-center ${textLink}`}>
            Open the {place.label} guide
          </Link>
        )}
        {matches.length > SHOWN && (
          <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`min-h-11 ${textLink}`}>
            {all ? 'Show fewer' : `Show all ${matches.length}`}
          </button>
        )}
        <Link to={place ? `/hotels?q=${encodeURIComponent(place.q)}` : '/hotels'} className={`inline-flex min-h-11 items-center ${textLink}`}>
          Open the stays directory
        </Link>
      </p>
    </ResultPanel>
  )
}
