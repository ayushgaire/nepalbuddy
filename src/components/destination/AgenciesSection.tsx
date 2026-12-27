import { Link } from 'react-router-dom'
import { Globe, MapPin } from 'lucide-react'
import { agencies, AGENCY_DIRECTORIES } from '@/data/agencies'
import { agenciesFor } from '@/lib/journeys'
import type { Destination } from '@/data/types'
import TrekBooking from './TrekBooking'
import { ExternalTextLink, HubSection, card, textLink } from './ui'

const chip = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-hub-line px-4 text-xs font-bold text-hub-ink transition hover:border-hub-forest'

export default function AgenciesSection({ dest }: { dest: Destination }) {
  const matched = agenciesFor(dest)
  const list = matched.length ? matched : agencies
  return (
    <HubSection
      id="agencies"
      eyebrow="Agencies"
      title="Book through a licensed operator"
      intro={`${matched.length ? `Licensed operators that list ${dest.region.split(/[/(]/)[0].trim()} among their routes.` : 'Licensed Nepal trekking operators.'} This isn't an endorsement: read reviews on each firm's Google listing and confirm its current licence via TAAN before paying a deposit.`}
    >
      <div className="mb-6">
        <TrekBooking kind="destination" slug={dest.slug} label={dest.name} />
      </div>
      <ul className="grid gap-3 lg:grid-cols-2">
        {list.map((a) => (
          <li key={a.name} className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
            <p className="min-w-0 font-semibold text-hub-ink">{a.name}</p>
            <div className="flex flex-wrap gap-2">
              <a href={a.website} target="_blank" rel="noopener noreferrer" aria-label={`Official site: ${a.name}`} className={chip}>
                <Globe size={13} aria-hidden /> Official site
              </a>
              <a href={a.maps} target="_blank" rel="noopener noreferrer" aria-label={`Reviews: ${a.name}`} className={chip}>
                <MapPin size={13} aria-hidden /> Reviews
              </a>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex flex-wrap gap-x-6">
        {AGENCY_DIRECTORIES.map((d) => (
          <ExternalTextLink key={d.url} href={d.url}>
            {d.name.split(' —')[0]}
          </ExternalTextLink>
        ))}
        <Link to="/agencies" className={textLink}>
          All operators
        </Link>
      </p>
    </HubSection>
  )
}
