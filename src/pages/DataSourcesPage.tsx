import Seo from '@/components/Seo'
import { Link } from 'react-router-dom'
import { PageHeader } from './HotelsPage'
import { Prose, ProseSection } from '@/components/InfoProse'

const SOURCES: { label: string; url: string }[] = [
  { label: 'Nepal Tourism Board', url: 'https://ntb.gov.np/' },
  { label: 'Department of Immigration', url: 'https://www.immigration.gov.np/' },
  { label: 'Department of Hydrology and Meteorology', url: 'https://www.dhm.gov.np/' },
  { label: 'Dept. of National Parks & Wildlife Conservation', url: 'https://dnpwc.gov.np/' },
  { label: 'UNESCO World Heritage Centre', url: 'https://whc.unesco.org/' },
  { label: 'OpenStreetMap', url: 'https://www.openstreetmap.org/' },
]

export default function DataSourcesPage() {
  return (
    <div className="pt-16">
      <Seo
        title="Data & source information"
        description="How NepalBuddy sources, verifies and dates its information — official sources where possible, indicative prices, and clear labelling of what is live versus checked on a date."
      />
      <PageHeader
        eyebrow="Legal"
        title="Data & source information"
        subtitle="Where our information comes from, how we check it, and how we label it honestly."
      />
      <Prose updated="22 December 2026">
        <ProseSection title="Where our information comes from">
          <p>
            We build on official and authoritative sources wherever possible — government bodies,
            heritage authorities, operator-published details and open mapping data — and we link out so
            you can check the original.
          </p>
          <ul className="mt-1 grid gap-1.5 sm:grid-cols-2">
            {SOURCES.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </ProseSection>
        <ProseSection title="Prices are indicative">
          <p>
            Any price on NepalBuddy is an indicative estimate to help you budget — never a quote and
            never a guarantee. Fees, permits and rates change and often vary by nationality and season.
            Confirm the current figure with the official source or the business before you commit.
          </p>
        </ProseSection>
        <ProseSection title="Live vs. checked-on-a-date">
          <p>
            Some information is genuinely live — for example weather and exchange rates are fetched from
            their providers when you open the page, and we name the provider. Everything else is
            information we entered and checked on a date; we show that date rather than implying it's
            live. We never label cached or hand-entered information as live.
          </p>
        </ProseSection>
        <ProseSection title="What we won't do">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Invent listings, reviews, photos, events, routes or opening hours.</li>
            <li>Fabricate "verified" or "updated" timestamps.</li>
            <li>Scrape sites against their terms or bypass access restrictions.</li>
            <li>Present a business as open, safe or available without a real source.</li>
          </ul>
        </ProseSection>
        <ProseSection title="Found something wrong?">
          <p>
            Please tell us — a wrong price, a closed venue, an out-of-date detail. Use the{' '}
            <Link to="/about#report" className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700">
              report a correction
            </Link>{' '}
            form or email{' '}
            <a href="mailto:team@codyza.com" className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700">team@codyza.com</a>.
          </p>
        </ProseSection>
      </Prose>
    </div>
  )
}
