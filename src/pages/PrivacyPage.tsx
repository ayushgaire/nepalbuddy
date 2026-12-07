import { Link } from 'react-router-dom'
import Seo from '@/components/Seo'
import { PageHeader } from './HotelsPage'

export default function PrivacyPage() {
  return (
    <div className="pt-16">
      <Seo
        title="Privacy & booking terms"
        description="How NepalBuddy handles your data and how booking enquiries work."
      />
      <PageHeader
        eyebrow="Privacy & booking terms"
        title="Your data and how booking works"
        subtitle="Plain-language terms: what we collect, how enquiries work, and what NepalBuddy is (and isn't)."
      />
      <div className="container-px py-10">
        <div className="mx-auto max-w-2xl space-y-8 text-[15px] leading-relaxed text-ink-600">
          <p className="text-ink-500">Last updated: December 2026.</p>

          <Section title="What NepalBuddy is">
            <p>
              NepalBuddy is a trip-planning and enquiry tool for travel in Nepal. It is <strong>not</strong> a
              travel agency or tour operator, and it does not take payments. We help you shortlist places, plan a
              rough trip and send an enquiry to a verified local operator — the booking itself is arranged
              directly between you and that operator.
            </p>
          </Section>

          <Section title="What we collect">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>As a guest:</strong> your saved destinations are stored only in your own browser. No
                account and no personal details are needed to browse or shortlist.
              </li>
              <li>
                <strong>With an account:</strong> your email and name (for sign-in), the destinations and trip
                plans you save, and any booking enquiries you send.
              </li>
            </ul>
          </Section>

          <Section title="Booking enquiries & your consent">
            <p>
              When you send a booking enquiry we ask you to tick a consent box. Only then do we share your name
              and contact details with a verified local operator so they can respond. We do not share your
              details without that consent, and we never sell your data. Each enquiry gets a reference number so
              you can follow it up.
            </p>
          </Section>

          <Section title="Payments">
            <p>
              No payment is taken on NepalBuddy. An enquiry is a request for information or a quote — it is{' '}
              <strong>not a confirmed booking</strong>. Any payment happens directly with the operator, on their
              own terms, after you have confirmed details with them.
            </p>
          </Section>

          <Section title="Your control">
            <p>
              You can edit your name, change your password, or permanently delete your account and its data at any
              time from{' '}
              <Link to="/account" className="font-semibold text-brand-600 hover:text-brand-700">
                Your account
              </Link>
              . Deleting your account removes your profile, saved items and trip plans; past enquiries are kept by
              the operator you contacted but are de-linked from your account.
            </p>
          </Section>

          <Section title="Where your data lives">
            <p>
              Accounts and saved data are stored in a Supabase (PostgreSQL) database with row-level security, so
              each person can only read and change their own records.
            </p>
          </Section>

          <Section title="Booking disclaimer">
            <p>
              Prices, availability, seasons and permit details shown on NepalBuddy are indicative and change
              often. Always confirm the current details directly with the operator and with official sources
              — the{' '}
              <a href="https://ntb.gov.np" target="_blank" rel="noreferrer" className="text-brand-600 underline">
                Nepal Tourism Board
              </a>{' '}
              and{' '}
              <a href="https://www.taan.org.np" target="_blank" rel="noreferrer" className="text-brand-600 underline">
                TAAN
              </a>{' '}
              — before you travel or pay. Where an operator is listed, we record the source of their details;
              please confirm their current licensing yourself before booking.
            </p>
          </Section>

          <Section title="Questions">
            <p>
              For any privacy question or a data-deletion request, use the account page above, or send us an
              enquiry from any destination.
            </p>
          </Section>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display mb-2 text-lg font-bold text-ink-900">{title}</h2>
      {children}
    </section>
  )
}
