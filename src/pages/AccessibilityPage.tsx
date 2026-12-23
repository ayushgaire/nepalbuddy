import Seo from '@/components/Seo'
import { PageHeader } from './HotelsPage'
import { Prose, ProseSection } from '@/components/InfoProse'

export default function AccessibilityPage() {
  return (
    <div className="pt-16">
      <Seo
        title="Accessibility"
        description="NepalBuddy's accessibility commitment — we aim to meet WCAG 2.2 AA so the guide works for everyone."
      />
      <PageHeader
        eyebrow="Legal"
        title="Accessibility"
        subtitle="We want NepalBuddy to be usable by everyone, on any device."
      />
      <Prose updated="22 December 2026">
        <ProseSection title="Our commitment">
          <p>
            We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. Accessibility
            is treated as part of building each feature, not an afterthought.
          </p>
        </ProseSection>
        <ProseSection title="What we do">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Semantic HTML and labelled, keyboard-operable controls.</li>
            <li>Visible focus states and a logical reading order.</li>
            <li>Colour contrast checked against WCAG AA, and meaning never carried by colour alone.</li>
            <li>Respect for the system "reduced motion" preference.</li>
            <li>Descriptive text alternatives for meaningful images.</li>
            <li>Layouts tested across mobile, tablet and desktop widths.</li>
          </ul>
        </ProseSection>
        <ProseSection title="Known limitations">
          <p>
            NepalBuddy is actively being built, and some newer areas may not yet fully meet our target.
            We fix accessibility issues as we find them and as they're reported.
          </p>
        </ProseSection>
        <ProseSection title="Tell us about a barrier">
          <p>
            If something is hard to use with a keyboard, screen reader or at a large text size, please
            email{' '}
            <a href="mailto:team@codyza.com" className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700">team@codyza.com</a>{' '}
            with the page and what happened. We'll do our best to help and to fix it.
          </p>
        </ProseSection>
      </Prose>
    </div>
  )
}
