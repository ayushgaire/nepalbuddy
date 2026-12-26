import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import BookingActions from '@/components/listings/BookingActions'
import SmartImage from '@/components/SmartImage'
import { listingsNear } from '@/lib/journeys'
import { deskPlaceFor } from '@/lib/destinationHub'
import { CATALOG_VERIFIED_ISO, formatVerified } from '@/lib/trust'
import type { Destination } from '@/data/types'
import { EmptyNote, HubSection, card, subheading, textLink } from './ui'

const SHOWN = 3

export default function StayDoSection({ dest }: { dest: Destination }) {
  const { stays, things } = listingsNear(dest, Infinity)
  const place = deskPlaceFor(dest)
  const q = place ? `?q=${encodeURIComponent(place.q)}` : ''
  const deskLink = (tab: 'stays' | 'experiences') => `/?desk=${tab}&place=${place?.id}#travel-desk`

  return (
    <HubSection
      id="stay-do"
      eyebrow="Stay & do"
      title={`Stays and things to do around ${dest.shortName ?? dest.name}`}
      intro={`Listings whose address names this place or its area, checked ${formatVerified(CATALOG_VERIFIED_ISO)}. Prices and availability are not verified: ask the provider.`}
    >
      <ListingGroup
        title="Places to stay"
        count={stays.length}
        links={
          <>
            <Link to={`/hotels${q}`} className={textLink}>All stays</Link>
            {place && <Link to={deskLink('stays')} className={textLink}>Search stays by date</Link>}
          </>
        }
        empty={<EmptyNote to="/hotels" action="Browse all stays">We don&apos;t list a stay around {dest.name} yet.</EmptyNote>}
        items={stays.map((h) => (
          <Listing
            key={h.slug}
            image={h.image}
            imageNote={h.imageIsArea ? 'Area photo' : undefined}
            href={`/hotels#${h.slug}`}
            name={h.name}
            meta={`${h.category} · ${h.location}`}
          >
            <BookingActions info={h} name={h.name} kind="hotel" slug={h.slug} label={h.bookingKind === 'book' ? 'Check their site' : 'Request availability'} />
          </Listing>
        ))}
      />
      <div className="mt-10">
        <ListingGroup
          title="Things to do"
          count={things.length}
          links={
            <>
              <Link to={`/activities${q}`} className={textLink}>All experiences</Link>
              {place && <Link to={deskLink('experiences')} className={textLink}>Filter on the Travel desk</Link>}
            </>
          }
          empty={<EmptyNote to="/activities" action="Browse all experiences">We don&apos;t list an experience around {dest.name} yet.</EmptyNote>}
          items={things.map((a) => (
            <Listing key={a.slug} image={a.image} imageNote="Illustrative photo" href={`/activities#${a.slug}`} name={a.name} meta={`${a.operator} · ${a.location}`}>
              <BookingActions info={a} name={a.name} kind="activity" slug={a.slug} label="Request availability" />
            </Listing>
          ))}
        />
      </div>
    </HubSection>
  )
}

function ListingGroup({
  title,
  count,
  items,
  empty,
  links,
}: {
  title: string
  count: number
  items: ReactNode[]
  empty: ReactNode
  links: ReactNode
}) {
  const [all, setAll] = useState(false)
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h3 className={subheading}>{title}</h3>
        {count > 0 && <p className="flex flex-wrap gap-x-5">{links}</p>}
      </div>
      {count === 0 ? (
        <div className="mt-3">{empty}</div>
      ) : (
        <>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{all ? items : items.slice(0, SHOWN)}</ul>
          {count > SHOWN && (
            <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`mt-2 ${textLink}`}>
              {all ? 'Show fewer' : `Show all ${count}`}
            </button>
          )}
        </>
      )}
    </div>
  )
}

function Listing({
  image,
  imageNote,
  href,
  name,
  meta,
  children,
}: {
  image: string
  imageNote?: string
  href: string
  name: string
  meta: string
  children: ReactNode
}) {
  return (
    <li className={`${card} flex flex-col overflow-hidden`}>
      <div className="relative">
        <SmartImage src={image} alt="" sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 380px" className="aspect-[16/9] w-full" />
        {/* A placeholder tile is not a photo, so it takes no photo note. */}
        {imageNote && !image.startsWith('data:') && <span className="absolute bottom-2 right-2 rounded-md bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white">{imageNote}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <Link to={href} className="font-display text-lg leading-snug text-hub-ink hover:underline">
          {name}
        </Link>
        <p className="mt-1 text-[13px] text-hub-muted">{meta}</p>
        <span className="mt-2 self-start rounded-full bg-hub-soft px-2.5 py-0.5 text-xs font-bold text-hub-ink">Availability unconfirmed</span>
        <div className="mt-auto pt-4">{children}</div>
      </div>
    </li>
  )
}
