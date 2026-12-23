import Seo from '@/components/Seo'
import { PageHeader } from './HotelsPage'
import { Prose, ProseSection } from '@/components/InfoProse'

export default function TermsPage() {
  return (
    <div className="pt-16">
      <Seo
        title="Terms of Use"
        description="The terms for using NepalBuddy — an independent travel guide for Nepal. Discovery and guidance only; not a booking platform."
      />
      <PageHeader
        eyebrow="Legal"
        title="Terms of Use"
        subtitle="The basics of using NepalBuddy. Plain language, no surprises."
      />
      <Prose updated="22 December 2026">
        <ProseSection title="What NepalBuddy is">
          <p>
            NepalBuddy is an independent travel guide for Nepal. We help you discover destinations,
            stays, food, experiences and practical travel information. We are not a booking platform,
            travel agency or payment processor. Bookings and payments happen directly between you and
            the hotel, guide or operator you choose.
          </p>
        </ProseSection>
        <ProseSection title="Accuracy of information">
          <p>
            We work to keep information correct and to cite sources, but details change — prices,
            opening hours, permits, road conditions and availability especially. Prices shown are
            indicative estimates, not quotes. Always confirm the current details with the official
            source or the business before you travel or spend money. We cannot guarantee accuracy and
            accept no liability for decisions made on the basis of information here.
          </p>
        </ProseSection>
        <ProseSection title="External links">
          <p>
            We link to government bodies, operators and other third parties for your convenience. We
            do not control those sites and are not responsible for their content, availability or
            practices. Review their own terms and privacy policies.
          </p>
        </ProseSection>
        <ProseSection title="Content and intellectual property">
          <p>
            Text, design and curated content on NepalBuddy are ours or used with permission. Photos
            are licensed or credited to their sources. Please don't copy or republish our content
            without permission.
          </p>
        </ProseSection>
        <ProseSection title="Acceptable use">
          <p>
            Use NepalBuddy for personal travel planning. Don't attempt to disrupt the service, scrape
            it at scale, or misrepresent it. Business listings are subject to review before they go
            live.
          </p>
        </ProseSection>
        <ProseSection title="Changes">
          <p>
            We may update these terms as the platform grows. Material changes will be reflected by the
            date below. Continued use means you accept the current terms.
          </p>
        </ProseSection>
        <ProseSection title="Contact">
          <p>
            Questions about these terms? Email{' '}
            <a href="mailto:team@codyza.com" className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700">team@codyza.com</a>.
          </p>
        </ProseSection>
      </Prose>
    </div>
  )
}
