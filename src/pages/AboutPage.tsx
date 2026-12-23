import { useEffect, type ReactNode } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { Compass, Heart, Leaf, Mail, MessageSquareWarning, Store } from 'lucide-react'
import Seo from '@/components/Seo'
import { PageHeader } from './HotelsPage'

const LISTING_MAILTO =
  'mailto:team@codyza.com' +
  '?subject=NepalBuddy%20business%20listing%20enquiry' +
  '&body=' +
  encodeURIComponent(
    'Business name:\n' +
      'Business type (hotel, lodge, homestay, trek agency, experience):\n' +
      'Town or district:\n' +
      'Website, map, or booking link:\n' +
      'Contact name (optional):\n',
  )

const REPORT_MAILTO =
  'mailto:team@codyza.com' +
  '?subject=NepalBuddy%20correction%20%E2%80%94%20incorrect%20information' +
  '&body=' +
  encodeURIComponent(
    'Page or listing (paste the link):\n' +
      'What is wrong:\n' +
      'What it should say (with a source if you have one):\n',
  )

/** Scroll to an in-page anchor on load and on hash change — Layout doesn't. */
function useScrollToHash() {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash])
}

export default function AboutPage() {
  useScrollToHash()
  return (
    <div className="pt-16">
      <Seo
        title="About NepalBuddy"
        description="NepalBuddy is an independent travel guide for Nepal — helping travellers discover, prepare for and experience the country. Not a booking platform: no commissions, no paid rankings."
      />
      <PageHeader
        eyebrow="Our story"
        title="About NepalBuddy"
        subtitle="An independent travel companion for Nepal — built to help you discover, prepare for and experience the country, from landing to leaving."
      />

      <div className="container-px grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14 lg:py-14">
        <div className="max-w-2xl space-y-12">
          {/* Who we are */}
          <section aria-labelledby="who-we-are">
            <SectionTitle id="who-we-are" icon={Compass}>Who we are</SectionTitle>
            <div className="mt-3 space-y-4 text-[15px] leading-relaxed text-ink-600">
              <p>
                NepalBuddy is an independent digital travel guide for Nepal. We bring destinations,
                treks, stays, food, experiences, events and practical travel information together in
                one place, so planning a trip — and finding your feet once you arrive — is simpler.
              </p>
              <p>
                We are not a booking platform, a travel agency or a review marketplace. We take no
                booking commissions and sell no paid rankings. When you want to book, you deal
                directly with the hotel, lodge, guide or operator — NepalBuddy never sits in the
                middle of your payment.
              </p>
            </div>
          </section>

          {/* Mission */}
          <section aria-labelledby="mission" id="mission" className="scroll-mt-24">
            <SectionTitle id="mission-title" icon={Heart}>Our mission</SectionTitle>
            <div className="mt-3 space-y-4 text-[15px] leading-relaxed text-ink-600">
              <p>
                To make Nepal easier to discover and more rewarding to travel — for visitors, and for
                the local communities and small businesses who make a trip here memorable.
              </p>
              <ul className="space-y-2">
                {[
                  'Less reading, more discovering — clear, visual, honest guidance.',
                  'Real destinations, real local businesses, real practical information.',
                  'No intrusive ads, no booking commissions, no paid placement.',
                  'Help travellers before, during and after their visit.',
                ].map((point) => (
                  <li key={point} className="flex gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Responsible tourism */}
          <section aria-labelledby="responsible" id="responsible" className="scroll-mt-24">
            <SectionTitle id="responsible-title" icon={Leaf}>Responsible tourism</SectionTitle>
            <div className="mt-3 space-y-4 text-[15px] leading-relaxed text-ink-600">
              <p>
                Tourism supports millions of livelihoods across Nepal, and the way we travel matters.
                We try to point travellers toward locally owned stays and guides, to flag permits and
                rules that protect fragile regions, and to present mountain and cultural etiquette
                plainly.
              </p>
              <p>
                We prioritise authentic local businesses — including those without a polished website —
                and we never invent listings, reviews or figures to fill a page. Prices shown are
                indicative estimates, not quotes, and we say so.
              </p>
            </div>
          </section>

          {/* Contact */}
          <section aria-labelledby="contact" id="contact" className="scroll-mt-24">
            <SectionTitle id="contact-title" icon={Mail}>Contact</SectionTitle>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
              Questions, ideas or partnership enquiries? Reach the team at{' '}
              <a href="mailto:team@codyza.com" className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700">
                team@codyza.com
              </a>
              .
            </p>
          </section>
        </div>

        {/* Sidebar: actions */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div id="list-business" className="scroll-mt-24 rounded-token-xl border border-line bg-surface p-5 shadow-card">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-900">
              <Store size={18} className="text-brand-500" /> List your business
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Run a hotel, homestay, trek agency or local experience in Nepal? Send us your details and
              a link where we can learn more. Our team reviews submissions before they go live.
            </p>
            <a href={LISTING_MAILTO} className="btn-primary mt-4 w-full justify-center">
              <Mail size={16} /> Email the listings team
            </a>
            <a href="mailto:team@codyza.com" className="mt-2 block select-all text-center text-[13px] font-semibold text-brand-600 hover:text-brand-700">
              team@codyza.com
            </a>
          </div>

          <div id="report" className="scroll-mt-24 rounded-token-xl border border-line bg-surface p-5 shadow-card">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-900">
              <MessageSquareWarning size={18} className="text-brand-500" /> Report incorrect info
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Spotted a wrong price, a closed venue or an out-of-date detail? Tell us and we'll check
              it against the source.
            </p>
            <a href={REPORT_MAILTO} className="btn-outline mt-4 w-full justify-center">
              <MessageSquareWarning size={16} /> Report a correction
            </a>
          </div>

          <p className="px-1 text-xs leading-relaxed text-faint">
            How we source and date our information:{' '}
            <Link to="/data-sources" className="font-semibold text-brand-600 underline underline-offset-2">
              Data &amp; sources
            </Link>
            .
          </p>
        </aside>
      </div>
    </div>
  )
}

function SectionTitle({ id, icon: Icon, children }: { id: string; icon: typeof Compass; children: ReactNode }) {
  return (
    <h2 id={id} className="flex items-center gap-2.5 font-display text-2xl font-bold text-ink-900">
      <Icon size={20} className="text-brand-500" /> {children}
    </h2>
  )
}
