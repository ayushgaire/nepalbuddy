import { MapPin } from 'lucide-react'
import { activities } from '@/data/activities'
import { categoryGradient } from '@/lib/images'
import SmartImage from '@/components/SmartImage'
import Seo from '@/components/Seo'
import { PageHeader } from './HotelsPage'
import BookingActions from '@/components/listings/BookingActions'
import SectionCallout from '@/components/listings/SectionCallout'

export default function ActivitiesPage() {
  return (
    <div className="pt-16">
      <Seo
        title="Things to do in Nepal"
        description="Paragliding, rafting, jungle safaris, scenic flights, cooking classes and more — booked direct with each operator."
      />
      <PageHeader
        eyebrow="Things to do in Nepal"
        title="Activities & experiences"
        subtitle="Soar over Pokhara, raft the Trishuli, fly the Everest skyline or cook a Newar meal — each run by a named operator you book direct."
      />
      <div className="container-px py-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map((act) => (
            <div
              key={act.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative aspect-[16/10]">
                <SmartImage
                  src={act.image}
                  alt={act.name}
                  gradient={categoryGradient('Adventure')}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <h3 className="absolute bottom-3 left-4 right-4 text-lg font-bold leading-tight text-white">
                  {act.name}
                </h3>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-sm font-bold text-ink-900">{act.operator}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-ink-400">
                  <MapPin size={12} /> {act.location}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-500">{act.description}</p>
                <div className="mt-4 border-t border-ink-900/5 pt-4 [margin-top:auto]">
                  <BookingActions info={act} name={`${act.name} — ${act.operator}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-xs text-ink-400">
          Operator details are provider-published and were checked on 7 December 2026. Confirm prices, dates
          and safety arrangements directly with each operator — NepalBuddy takes no payment.
        </p>

        <SectionCallout
          title="List your activity on NepalBuddy"
          buttonLabel="Email us about your activity"
          href="mailto:team@codyza.com?subject=List%20my%20activity%20on%20NepalBuddy"
        >
          Offer a tour, class, safari, or adventure experience in Nepal? Email{' '}
          <a href="mailto:team@codyza.com" className="font-semibold text-brand-600 hover:underline">
            team@codyza.com
          </a>{' '}
          if you'd like your activity featured. Include the activity name, where it takes place, and how
          travellers can book.
        </SectionCallout>
      </div>
    </div>
  )
}
